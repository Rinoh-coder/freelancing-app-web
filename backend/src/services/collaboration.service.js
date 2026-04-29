//collaboration.service
import { pool } from '../config/db.js';
import { badRequest, forbidden, notFound } from '../utils/errors.js';
import { realtimeService } from './realtime.service.js';
import {
  attachFilesToMessage,
  removeAttachmentsForMessage,
  listAttachmentsForMessage,
} from './message-files.service.js';

async function missionDto(missionId) {
  const [rows] = await pool.query(
    `SELECT m.id, m.titre, m.description, m.visible_dans_actualites, m.budget_min, m.budget_max, m.pays, m.statut, m.auteur_id,
            m.date_publication, m.date_debut_prevue, m.date_fin_prevue, m.delai_estime,
            u.nom AS owner_nom, u.prenom AS owner_prenom,
            GROUP_CONCAT(DISTINCT d.nom ORDER BY d.nom SEPARATOR ', ') AS domaines
     FROM missions m
     INNER JOIN users u ON u.id = m.auteur_id
     LEFT JOIN mission_domaines md ON md.mission_id = m.id
     LEFT JOIN domaines d ON d.id = md.domaine_id
     WHERE m.id = ?
     GROUP BY m.id`,
    [missionId]
  );

  if (rows.length === 0) throw notFound('Mission not found');

  const mission = rows[0];
  const [participantRows] = await pool.query(
    `SELECT u.id, u.nom, u.prenom
     FROM mission_participants mp
     INNER JOIN users u ON u.id = mp.utilisateur_id
     WHERE mp.mission_id = ? AND mp.statut_participation = 'actif'`,
    [missionId]
  );

  return {
    id: mission.id,
    titre: mission.titre,
    description: mission.description,
    visible_dans_actualites: Boolean(mission.visible_dans_actualites),
    domaine: mission.domaines || '',
    pays: mission.pays,
    budget: Number(mission.budget_max || mission.budget_min || 0),
    statut: mission.statut,
    date_publication: mission.date_publication,
    date_debut_prevue: mission.date_debut_prevue,
    date_fin_prevue: mission.date_fin_prevue,
    delai_estime: mission.delai_estime,
    owner: { id: mission.auteur_id, nom: mission.owner_nom, prenom: mission.owner_prenom },
    participants: participantRows,
  };
}

async function ensureConversationAccess(conversationId, userId) {
  const [adminRoleRows] = await pool.query(
    `SELECT 1
     FROM user_roles ur
     INNER JOIN roles r ON r.id = ur.role_id
     WHERE ur.utilisateur_id = ? AND r.code = 'admin'
     LIMIT 1`,
    [userId]
  );

  if (adminRoleRows.length > 0) {
    const [conversationRows] = await pool.query(
      `SELECT id
       FROM conversations
       WHERE id = ?
         AND (deleted_at IS NULL OR deleted_at >= (NOW() - INTERVAL 24 HOUR))`,
      [conversationId]
    );
    if (conversationRows.length === 0) throw notFound('Conversation not found');
    return { isAdmin: true };
  }

  const [rows] = await pool.query(
      `SELECT cp.id
       FROM conversation_participants cp
       INNER JOIN conversations c ON c.id = cp.conversation_id
       WHERE cp.conversation_id = ?
         AND cp.utilisateur_id = ?
         AND cp.deleted_at IS NULL
         AND c.deleted_at IS NULL
         AND c.hidden_at IS NULL`,
      [conversationId, userId]
    );

  if (rows.length === 0) throw forbidden('You are not a participant in this conversation');
  return { isAdmin: false };
}

async function isAdminUser(userId) {
  const [rows] = await pool.query(
    `SELECT 1
     FROM user_roles ur
     INNER JOIN roles r ON r.id = ur.role_id
     WHERE ur.utilisateur_id = ? AND r.code = 'admin'
     LIMIT 1`,
    [userId]
  );
  return rows.length > 0;
}

async function isRole(userId, roleCode) {
  const [rows] = await pool.query(
    `SELECT 1
     FROM user_roles ur
     INNER JOIN roles r ON r.id = ur.role_id
     WHERE ur.utilisateur_id = ? AND r.code = ?
     LIMIT 1`,
    [Number(userId), String(roleCode)]
  );
  return rows.length > 0;
}

async function ensureMissionStakeholder(userId, missionId) {
  const normalizedUserId = Number(userId);
  const normalizedMissionId = Number(missionId);

  if (!Number.isFinite(normalizedMissionId)) throw badRequest('Mission id must be a number');

  if (await isAdminUser(normalizedUserId)) {
    return { isAdmin: true, isOwner: false };
  }

  const [rows] = await pool.query(
    `SELECT m.auteur_id
     FROM missions m
     LEFT JOIN mission_participants mp
       ON mp.mission_id = m.id
      AND mp.utilisateur_id = ?
      AND mp.statut_participation = 'actif'
     WHERE m.id = ?
       AND (m.auteur_id = ? OR mp.id IS NOT NULL)
     LIMIT 1`,
    [normalizedUserId, normalizedMissionId, normalizedUserId]
  );

  if (rows.length === 0) throw forbidden('Only mission stakeholders can access the mission conversation');
  return { isAdmin: false, isOwner: Number(rows[0].auteur_id) === normalizedUserId };
}

async function getConversationParticipantIds(conversationId) {
  const [rows] = await pool.query(
    `SELECT utilisateur_id
     FROM conversation_participants
     WHERE conversation_id = ?`,
    [conversationId]
  );

  return rows.map((row) => Number(row.utilisateur_id));
}

function formatAdminConversationTitle(row) {
  if (row.type_conversation !== 'directe') {
    return row.titre || `Conversation ${row.type_conversation}`;
  }

  const names = String(row.non_admin_names || row.participant_names || row.titre || '')
    .split(' / ')
    .map((value) => value.trim())
    .filter(Boolean);

  if (names.length === 0) {
    return row.titre || 'Conversation privée';
  }

  return names.join(' - ');
}

async function buildConversationSummary(userId, conversationId) {
  const adminViewer = await isAdminUser(userId);
  const [rows] = await pool.query(
    `SELECT c.id, c.type_conversation, c.titre, c.mission_id, c.updated_at, c.blocked_at, c.hidden_at,
            CASE
              WHEN c.type_conversation = 'directe' THEN COALESCE(
                (
                  SELECT CONCAT_WS(' ', u2.prenom, u2.nom)
                  FROM conversation_participants cp2
                  INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                  WHERE cp2.conversation_id = c.id
                    AND cp2.utilisateur_id <> ?
                    AND cp2.deleted_at IS NULL
                  ORDER BY cp2.id ASC
                  LIMIT 1
                ),
                c.titre,
                'Conversation privée'
              )
              ELSE c.titre
            END AS display_titre,
            CASE
              WHEN c.type_conversation = 'directe' THEN (
                SELECT u2.photo_profil_url
                FROM conversation_participants cp2
                INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                WHERE cp2.conversation_id = c.id
                  AND cp2.utilisateur_id <> ?
                  AND cp2.deleted_at IS NULL
                ORDER BY cp2.id ASC
                LIMIT 1
              )
              ELSE NULL
            END AS display_avatar_url,
            CASE
              WHEN c.type_conversation = 'directe' THEN (
                SELECT u2.id
                FROM conversation_participants cp2
                INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                WHERE cp2.conversation_id = c.id
                  AND cp2.utilisateur_id <> ?
                  AND cp2.deleted_at IS NULL
                ORDER BY cp2.id ASC
                LIMIT 1
              )
              ELSE NULL
            END AS other_user_id,
            CASE
              WHEN c.type_conversation = 'directe' THEN (
                SELECT r.code
                FROM conversation_participants cp2
                INNER JOIN user_roles ur2 ON ur2.utilisateur_id = cp2.utilisateur_id
                INNER JOIN roles r ON r.id = ur2.role_id
                WHERE cp2.conversation_id = c.id
                  AND cp2.utilisateur_id <> ?
                  AND cp2.deleted_at IS NULL
                ORDER BY cp2.id ASC
                LIMIT 1
              )
              ELSE NULL
            END AS other_role_code,
            CASE
              WHEN c.type_conversation = 'directe' THEN (
                SELECT GROUP_CONCAT(DISTINCT CONCAT_WS(' ', u2.prenom, u2.nom) ORDER BY cp2.id SEPARATOR ' / ')
                FROM conversation_participants cp2
                INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                WHERE cp2.conversation_id = c.id
                  AND cp2.deleted_at IS NULL
              )
              ELSE NULL
            END AS participant_names,
            CASE
              WHEN c.type_conversation = 'directe' THEN (
                SELECT GROUP_CONCAT(DISTINCT
                  CASE WHEN r2.code = 'admin' THEN NULL ELSE CONCAT_WS(' ', u2.prenom, u2.nom) END
                  ORDER BY cp2.id SEPARATOR ' / '
                )
                FROM conversation_participants cp2
                INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                LEFT JOIN user_roles ur2 ON ur2.utilisateur_id = u2.id
                LEFT JOIN roles r2 ON r2.id = ur2.role_id
                WHERE cp2.conversation_id = c.id
                  AND cp2.deleted_at IS NULL
              )
              ELSE NULL
            END AS non_admin_names,
            c.mission_id,
            c.updated_at AS updated_at,
            lm.contenu AS last_content,
            lm.created_at AS last_created_at,
            COALESCE(MAX(CASE WHEN c.type_conversation = 'directe' AND cp_other.deleted_at IS NOT NULL THEN 1 ELSE 0 END), 0) AS blocked,
            COALESCE(SUM(
              CASE
                WHEN m.id > COALESCE(cp.last_read_message_id, 0) AND m.expediteur_id <> ?
                THEN 1
                ELSE 0
              END
            ), 0) AS unreadCount
     FROM conversation_participants cp
     INNER JOIN conversations c ON c.id = cp.conversation_id
     LEFT JOIN conversation_participants cp_other
       ON cp_other.conversation_id = c.id
      AND cp_other.utilisateur_id <> cp.utilisateur_id
     LEFT JOIN messages lm ON lm.id = (
       SELECT id
       FROM messages
       WHERE conversation_id = c.id
       ORDER BY id DESC
       LIMIT 1
     )
     LEFT JOIN messages m ON m.conversation_id = c.id
     WHERE cp.utilisateur_id = ?
       AND cp.deleted_at IS NULL
       AND c.id = ?
       AND c.deleted_at IS NULL
     GROUP BY c.id, c.type_conversation, c.titre, c.mission_id, c.updated_at, c.blocked_at, c.hidden_at, lm.contenu, lm.created_at`,
    [userId, userId, userId, userId, userId, userId, conversationId]
  );

  if (rows.length === 0) {
    return null;
  }

  const row = rows[0];
  const title = adminViewer ? formatAdminConversationTitle(row) : (row.display_titre || row.titre);

    return {
      id: row.id,
      type_conversation: row.type_conversation,
      titre: title,
      avatar_url: row.display_avatar_url || null,
      mission_id: row.mission_id,
      updated_at: row.updated_at,
      other_user_id: row.other_user_id ? Number(row.other_user_id) : null,
      other_role_code: row.other_role_code || null,
      other_online: row.other_user_id ? realtimeService.isUserOnline(Number(row.other_user_id)) : false,
      lastMessage: row.last_content ? { contenu: row.last_content, created_at: row.last_created_at } : null,
      unreadCount: Number(row.unreadCount || 0),
      blocked: Boolean(row.blocked || row.blocked_at),
      hidden: Boolean(row.hidden_at),
    };
}

async function buildReactionSummary(messageId, viewerUserId) {
  const [rows] = await pool.query(
    `SELECT emoji,
            COUNT(*) AS total,
            MAX(CASE WHEN utilisateur_id = ? THEN 1 ELSE 0 END) AS by_current_user
     FROM message_reactions
     WHERE message_id = ?
     GROUP BY emoji
     ORDER BY total DESC, emoji ASC`,
    [viewerUserId, messageId]
  );

  return rows.map((row) => ({
    emoji: row.emoji,
    count: Number(row.total || 0),
    byCurrentUser: Boolean(row.by_current_user),
  }));
}

async function buildMessageSeenState(messageId) {
  const [rows] = await pool.query(
    `SELECT
        SUM(CASE WHEN cp.utilisateur_id <> m.expediteur_id THEN 1 ELSE 0 END) AS recipient_count,
        SUM(CASE WHEN cp.utilisateur_id <> m.expediteur_id AND cp.last_read_message_id >= m.id THEN 1 ELSE 0 END) AS seen_count
     FROM messages m
     INNER JOIN conversation_participants cp ON cp.conversation_id = m.conversation_id
     WHERE m.id = ?
     GROUP BY m.id`,
    [messageId]
  );

  if (rows.length === 0) {
    return { seenByOthers: false, seenCount: 0, recipientCount: 0 };
  }

  const recipientCount = Number(rows[0].recipient_count || 0);
  const seenCount = Number(rows[0].seen_count || 0);

  return {
    seenByOthers: recipientCount > 0 && seenCount >= recipientCount,
    seenCount,
    recipientCount,
  };
}

async function buildMessageDto(messageId, viewerUserId) {
  const [rows] = await pool.query(
    `SELECT m.id, m.conversation_id, m.contenu, m.created_at, m.updated_at, m.deleted_at,
            u.id AS author_id, u.nom AS author_nom, u.prenom AS author_prenom, u.photo_profil_url AS author_photo_profil_url
     FROM messages m
     INNER JOIN users u ON u.id = m.expediteur_id
     WHERE m.id = ?`,
    [messageId]
  );

  if (rows.length === 0) throw notFound('Message not found');

  const row = rows[0];
  const reactions = await buildReactionSummary(messageId, viewerUserId);
  const seenState = await buildMessageSeenState(messageId);
  const attachments = await listAttachmentsForMessage(messageId, viewerUserId);
  const deleted = Boolean(row.deleted_at);

  return {
    id: row.id,
    conversation_id: Number(row.conversation_id),
    contenu: row.contenu,
    createdAt: row.created_at,
    edited: !deleted && String(row.updated_at) !== String(row.created_at),
    deleted,
    deletedAt: row.deleted_at,
    reactions,
    attachments,
    hasAttachments: attachments.length > 0,
    seenByOthers: seenState.seenByOthers,
    seenCount: seenState.seenCount,
    recipientCount: seenState.recipientCount,
    author: {
      id: row.author_id,
      nom: row.author_nom,
      prenom: row.author_prenom,
      photo_profil_url: row.author_photo_profil_url || null,
    },
  };
}

async function getMessageContext(messageId) {
  const [rows] = await pool.query(
    `SELECT id, conversation_id, expediteur_id, deleted_at
     FROM messages
     WHERE id = ?`,
    [messageId]
  );

  if (rows.length === 0) throw notFound('Message not found');
  return rows[0];
}

async function publishMessageUpdate(messageId, eventName = 'message_updated') {
  const context = await getMessageContext(messageId);
  const participantIds = await getConversationParticipantIds(Number(context.conversation_id));

  for (const participantId of participantIds) {
    const message = await buildMessageDto(Number(messageId), participantId);
    realtimeService.publishToUser(participantId, eventName, message);
  }
}

async function publishConversationRead(conversationId, readerId, lastReadMessageId) {
  const participantIds = await getConversationParticipantIds(conversationId);

  for (const participantId of participantIds) {
    realtimeService.publishToUser(participantId, 'conversation_read', {
      conversationId,
      readerId,
      lastReadMessageId,
    });
  }
}

async function markConversationReadInternal(userId, conversationId) {
  await ensureConversationAccess(conversationId, userId);

  const [rows] = await pool.query(
    `SELECT MAX(id) AS last_message_id
     FROM messages
     WHERE conversation_id = ?`,
    [conversationId]
  );

  const lastMessageId = rows[0].last_message_id ? Number(rows[0].last_message_id) : null;

  await pool.query(
    `UPDATE conversation_participants
     SET last_read_message_id = ?
     WHERE conversation_id = ? AND utilisateur_id = ?`,
    [lastMessageId, conversationId, userId]
  );

  return {
    summary: await buildConversationSummary(userId, conversationId),
    lastReadMessageId: lastMessageId,
  };
}

async function publishConversationUpdate(conversationId) {
  const participantIds = await getConversationParticipantIds(conversationId);
  for (const participantId of participantIds) {
    const summary = await buildConversationSummary(participantId, conversationId);
    if (summary) {
      realtimeService.publishToUser(participantId, 'conversation_snapshot', summary);
    }
  }
}

function publishConversationDeleted(participantIds, conversationId, deletedBy) {
  for (const participantId of participantIds) {
    realtimeService.publishToUser(participantId, 'conversation_deleted', {
      conversationId,
      deletedBy,
    });
  }
}

export const missionService = {
  async list(userId, filters) {
    const normalizedUserId = Number(userId);
    const adminViewer = await isAdminUser(normalizedUserId);
    const where = ['1=1'];
    const params = [];

    if (!adminViewer) {
      where.push(
        `(m.visible_dans_actualites = TRUE
          OR m.auteur_id = ?
          OR EXISTS (
            SELECT 1
            FROM mission_participants mpv
            WHERE mpv.mission_id = m.id
              AND mpv.utilisateur_id = ?
              AND mpv.statut_participation = 'actif'
          ))`
      );
      params.push(normalizedUserId, normalizedUserId);
    }

    if (filters.query) {
      where.push('(m.titre LIKE ? OR m.description LIKE ?)');
      params.push(`%${filters.query}%`, `%${filters.query}%`);
    }



    if (filters.country) {
      where.push('m.pays = ?');
      params.push(filters.country);
    }

    if (filters.status) {
      where.push('m.statut = ?');
      params.push(filters.status);
    }

    if (filters.dateFrom) {
      where.push('DATE(m.date_publication) >= ?');
      params.push(filters.dateFrom);
    }

    // CORRECTION : Ajouter created_at dans le SELECT pour pouvoir l'utiliser dans ORDER BY
    const [rows] = await pool.query(
      `SELECT DISTINCT m.id, m.created_at
      FROM missions m
      LEFT JOIN mission_domaines md ON md.mission_id = m.id
      LEFT JOIN domaines d ON d.id = md.domaine_id
      WHERE ${where.join(' AND ')}
      ORDER BY m.created_at DESC`,
      params
    );

    const items = [];
    for (const row of rows) {
      const mission = await missionDto(row.id);
      if (filters.domain && !String(mission.domaine || '').toLowerCase().includes(String(filters.domain).toLowerCase())) continue;
      items.push(mission);
    }

    return { items, meta: { page: 1, limit: items.length || 10, total: items.length, totalPages: 1 } };
  },

  getById: (missionId) => missionDto(Number(missionId)),

  async create(userId, payload) {
    const missionType = payload.mission_type === 'directe' ? 'directe' : 'publication';
    const isDirectMission = missionType === 'directe';
    const missionStatus = isDirectMission ? 'en_cours' : 'ouverte';
    const visibleInNews = isDirectMission ? false : (payload.visible_dans_actualites ?? false);

    const [result] = await pool.query(
      `INSERT INTO missions (auteur_id, titre, description, visible_dans_actualites, budget_min, budget_max, pays, delai_estime, date_debut_prevue, date_fin_prevue, statut)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        payload.titre,
        payload.description,
        visibleInNews,
        Number(payload.budget || 0),
        Number(payload.budget || 0),
        payload.pays || 'Madagascar',
        payload.delai_estime || null,
        payload.date_debut_prevue || null,
        payload.date_fin_prevue || null,
        missionStatus,
      ]
    );

    if (payload.domaine) {
      const slug = String(payload.domaine).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await pool.query('INSERT INTO domaines (nom, slug) VALUES (?, ?) ON DUPLICATE KEY UPDATE nom = VALUES(nom)', [payload.domaine, slug]);
      const [domainRows] = await pool.query('SELECT id FROM domaines WHERE slug = ?', [slug]);
      await pool.query('INSERT IGNORE INTO mission_domaines (mission_id, domaine_id) VALUES (?, ?)', [result.insertId, domainRows[0].id]);
    }

    if (isDirectMission && Number.isFinite(Number(payload.freelance_id))) {
      await pool.query(
        `INSERT IGNORE INTO mission_participants (mission_id, utilisateur_id, role_dans_mission, statut_participation)
         VALUES (?, ?, 'freelance', 'actif')`,
        [result.insertId, Number(payload.freelance_id)]
      );
      await pool.query(
        `INSERT INTO candidatures (mission_id, freelance_id, statut, montant_propose)
         VALUES (?, ?, 'retenue', ?)
         ON DUPLICATE KEY UPDATE
           statut = 'retenue',
           montant_propose = VALUES(montant_propose)`,
        [result.insertId, Number(payload.freelance_id), Number(payload.budget || 0)]
      );
    }

    return missionDto(result.insertId);
  },

  async update(userId, missionId, payload) {
    const [ownerRows] = await pool.query('SELECT auteur_id FROM missions WHERE id = ?', [missionId]);
    if (ownerRows.length === 0) throw notFound('Mission not found');
    if (ownerRows[0].auteur_id !== userId) throw forbidden('Only the mission owner can update this mission');

    await pool.query(
      `UPDATE missions
       SET titre = COALESCE(?, titre),
           description = COALESCE(?, description),
           visible_dans_actualites = COALESCE(?, visible_dans_actualites),
           budget_min = COALESCE(?, budget_min),
           budget_max = COALESCE(?, budget_max),
           pays = COALESCE(?, pays),
           delai_estime = COALESCE(?, delai_estime),
           date_debut_prevue = COALESCE(?, date_debut_prevue),
           date_fin_prevue = COALESCE(?, date_fin_prevue)
       WHERE id = ?`,
      [
        payload.titre ?? null,
        payload.description ?? null,
        payload.visible_dans_actualites ?? null,
        payload.budget ?? null,
        payload.budget ?? null,
        payload.pays ?? null,
        payload.delai_estime ?? null,
        payload.date_debut_prevue ?? null,
        payload.date_fin_prevue ?? null,
        missionId,
      ]
    );

    if (payload.domaine !== undefined && payload.domaine !== null && String(payload.domaine).trim() !== '') {
      const domainName = String(payload.domaine).trim();
      const slug = domainName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

      await pool.query(
        'INSERT INTO domaines (nom, slug) VALUES (?, ?) ON DUPLICATE KEY UPDATE nom = VALUES(nom)',
        [domainName, slug]
      );
      const [domainRows] = await pool.query('SELECT id FROM domaines WHERE slug = ?', [slug]);

      await pool.query('DELETE FROM mission_domaines WHERE mission_id = ?', [missionId]);
      if (domainRows.length > 0) {
        await pool.query('INSERT IGNORE INTO mission_domaines (mission_id, domaine_id) VALUES (?, ?)', [missionId, domainRows[0].id]);
      }
    }

    return missionDto(missionId);
  },

  async remove(userId, missionId) {
    const [ownerRows] = await pool.query('SELECT auteur_id FROM missions WHERE id = ?', [missionId]);
    if (ownerRows.length === 0) throw notFound('Mission not found');
    if (ownerRows[0].auteur_id !== userId) throw forbidden('Only the mission owner can delete this mission');
    await pool.query('DELETE FROM missions WHERE id = ?', [missionId]);
    return { id: Number(missionId), deleted: true };
  },

  async addFiles(_userId, missionId, fileNames) {
    return { missionId: Number(missionId), fileNames };
  },

  async listApplications(userId, missionId) {
    const normalizedMissionId = Number(missionId);
    const normalizedUserId = Number(userId);

    if (await isAdminUser(normalizedUserId)) {
      // ok
    } else {
      const [ownerRows] = await pool.query('SELECT auteur_id FROM missions WHERE id = ?', [normalizedMissionId]);
      if (ownerRows.length === 0) throw notFound('Mission not found');
      if (Number(ownerRows[0].auteur_id) !== normalizedUserId) throw forbidden('Only the mission owner can view applications');
    }

    const [rows] = await pool.query(
      `SELECT c.id, c.message, c.montant_propose, c.statut, u.id AS freelance_id, u.nom, u.prenom
       FROM candidatures c
       INNER JOIN users u ON u.id = c.freelance_id
       WHERE c.mission_id = ?
       ORDER BY c.created_at DESC`,
      [normalizedMissionId]
    );
    return { missionId: normalizedMissionId, items: rows };
  },

  async listParticipants(missionId) {
    const [rows] = await pool.query(
      `SELECT u.id, u.nom, u.prenom
       FROM mission_participants mp
       INNER JOIN users u ON u.id = mp.utilisateur_id
       WHERE mp.mission_id = ? AND mp.statut_participation = 'actif'`,
      [missionId]
    );
    return { missionId: Number(missionId), items: rows };
  },

  async addParticipants(userId, missionId, participantIds) {
    const [ownerRows] = await pool.query('SELECT auteur_id FROM missions WHERE id = ?', [missionId]);
    if (ownerRows.length === 0) throw notFound('Mission not found');
    if (ownerRows[0].auteur_id !== userId) throw forbidden('Only the mission owner can add participants');

    for (const participantId of participantIds) {
      await pool.query(
        `INSERT IGNORE INTO mission_participants (mission_id, utilisateur_id, role_dans_mission)
         VALUES (?, ?, 'freelance')`,
        [missionId, Number(participantId)]
      );
    }

    return missionDto(missionId);
  },

  async updateStatus(userId, missionId, statut) {
    const [stakeRows] = await pool.query(
      `SELECT 1 AS allowed FROM missions WHERE id = ? AND auteur_id = ?
       UNION
       SELECT 1 AS allowed FROM mission_participants WHERE mission_id = ? AND utilisateur_id = ? AND statut_participation = 'actif'`,
      [missionId, userId, missionId, userId]
    );

    if (stakeRows.length === 0) throw forbidden('Only mission stakeholders can update mission status');
    await pool.query('UPDATE missions SET statut = ? WHERE id = ?', [statut, missionId]);
    return missionDto(missionId);
  },
};

export const conversationService = {
  async list(userId) {
    const [adminRoleRows] = await pool.query(
      `SELECT 1
       FROM user_roles ur
       INNER JOIN roles r ON r.id = ur.role_id
       WHERE ur.utilisateur_id = ? AND r.code = 'admin'
       LIMIT 1`,
      [userId]
    );

    if (adminRoleRows.length > 0) {
      const [rows] = await pool.query(
        `SELECT c.id, c.type_conversation, c.titre, c.mission_id, c.updated_at, c.blocked_at, c.hidden_at,
                CASE
                  WHEN c.type_conversation = 'directe' THEN COALESCE(
                    (
                      SELECT CONCAT_WS(' ', u2.prenom, u2.nom)
                      FROM conversation_participants cp2
                      INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                      WHERE cp2.conversation_id = c.id
                        AND cp2.deleted_at IS NULL
                      ORDER BY cp2.id ASC
                      LIMIT 1
                    ),
                    c.titre,
                    'Conversation privée'
                  )
                  ELSE c.titre
                END AS display_titre,
                CASE
                  WHEN c.type_conversation = 'directe' THEN (
                    SELECT u2.photo_profil_url
                    FROM conversation_participants cp2
                    INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                    WHERE cp2.conversation_id = c.id
                      AND cp2.deleted_at IS NULL
                    ORDER BY cp2.id ASC
                    LIMIT 1
                  )
                  ELSE NULL
                END AS display_avatar_url,
                CASE
                  WHEN c.type_conversation = 'directe' THEN (
                    SELECT u2.id
                    FROM conversation_participants cp2
                    INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                    WHERE cp2.conversation_id = c.id
                      AND cp2.deleted_at IS NULL
                    ORDER BY cp2.id ASC
                    LIMIT 1
                  )
                  ELSE NULL
                END AS other_user_id,
                CASE
                  WHEN c.type_conversation = 'directe' THEN (
                    SELECT r.code
                    FROM conversation_participants cp2
                    INNER JOIN user_roles ur2 ON ur2.utilisateur_id = cp2.utilisateur_id
                    INNER JOIN roles r ON r.id = ur2.role_id
                    WHERE cp2.conversation_id = c.id
                      AND cp2.deleted_at IS NULL
                    ORDER BY cp2.id ASC
                    LIMIT 1
                  )
                  ELSE NULL
                END AS other_role_code,
                CASE
                  WHEN c.type_conversation = 'directe' THEN (
                    SELECT GROUP_CONCAT(DISTINCT CONCAT_WS(' ', u2.prenom, u2.nom) ORDER BY cp2.id SEPARATOR ' / ')
                    FROM conversation_participants cp2
                    INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                    WHERE cp2.conversation_id = c.id
                      AND cp2.deleted_at IS NULL
                  )
                  ELSE NULL
                END AS participant_names,
                CASE
                  WHEN c.type_conversation = 'directe' THEN (
                    SELECT GROUP_CONCAT(DISTINCT CASE WHEN r2.code = 'admin' THEN NULL ELSE CONCAT_WS(' ', u2.prenom, u2.nom) END ORDER BY cp2.id SEPARATOR ' / ')
                    FROM conversation_participants cp2
                    INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                    LEFT JOIN user_roles ur2 ON ur2.utilisateur_id = u2.id
                    LEFT JOIN roles r2 ON r2.id = ur2.role_id
                    WHERE cp2.conversation_id = c.id
                      AND cp2.deleted_at IS NULL
                  )
                  ELSE NULL
                END AS non_admin_names,
                COUNT(DISTINCT cp.id) AS participants,
                m.contenu AS last_content,
                m.created_at AS last_created_at
         FROM conversations c
         LEFT JOIN conversation_participants cp ON cp.conversation_id = c.id AND cp.deleted_at IS NULL
         LEFT JOIN messages m ON m.id = (
           SELECT id FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1
         )
        WHERE c.deleted_at IS NULL OR c.deleted_at >= (NOW() - INTERVAL 24 HOUR)
        GROUP BY c.id, c.type_conversation, c.titre, c.mission_id, c.updated_at, c.blocked_at, c.hidden_at, m.contenu, m.created_at
        ORDER BY c.updated_at DESC, c.id DESC`
      );

      return {
        items: rows.map((row) => ({
          id: row.id,
          type_conversation: row.type_conversation,
          titre: formatAdminConversationTitle(row),
          avatar_url: row.display_avatar_url || null,
          other_user_id: row.other_user_id ? Number(row.other_user_id) : null,
          other_role_code: row.other_role_code || null,
          other_online: row.other_user_id ? realtimeService.isUserOnline(Number(row.other_user_id)) : false,
          mission_id: row.mission_id,
          updated_at: row.updated_at,
          lastMessage: row.last_content ? { contenu: row.last_content, created_at: row.last_created_at } : null,
          participants: Number(row.participants || 0),
          unreadCount: 0,
          blocked: Boolean(row.blocked_at),
          hidden: Boolean(row.hidden_at),
          participant_labels: row.participant_names || '',
        })),
      };
    }

    const [rows] = await pool.query(
      `SELECT c.id, c.type_conversation, c.titre, c.blocked_at, c.hidden_at,
              CASE
                WHEN c.type_conversation = 'directe' THEN COALESCE(
                  (
                    SELECT CONCAT_WS(' ', u2.prenom, u2.nom)
                    FROM conversation_participants cp2
                    INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                    WHERE cp2.conversation_id = c.id
                      AND cp2.utilisateur_id <> ?
                      AND cp2.deleted_at IS NULL
                    ORDER BY cp2.id ASC
                    LIMIT 1
                  ),
                  c.titre,
                  'Conversation privee'
                )
                ELSE c.titre
              END AS display_titre,
              CASE
                WHEN c.type_conversation = 'directe' THEN (
                  SELECT u2.photo_profil_url
                  FROM conversation_participants cp2
                  INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                  WHERE cp2.conversation_id = c.id
                    AND cp2.utilisateur_id <> ?
                    AND cp2.deleted_at IS NULL
                  ORDER BY cp2.id ASC
                  LIMIT 1
                )
                ELSE NULL
              END AS display_avatar_url,
              CASE
                WHEN c.type_conversation = 'directe' THEN (
                  SELECT u2.id
                  FROM conversation_participants cp2
                  INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                  WHERE cp2.conversation_id = c.id
                    AND cp2.utilisateur_id <> ?
                    AND cp2.deleted_at IS NULL
                  ORDER BY cp2.id ASC
                  LIMIT 1
                )
                ELSE NULL
              END AS other_user_id,
              c.mission_id,
              c.updated_at AS updated_at,
              m.contenu AS last_content,
              m.created_at AS last_created_at,
              MAX(CASE WHEN c.type_conversation = 'directe' AND cp_other.deleted_at IS NOT NULL THEN 1 ELSE 0 END) AS blocked,
              COALESCE(SUM(
                CASE
                  WHEN all_messages.id > COALESCE(cp.last_read_message_id, 0) AND all_messages.expediteur_id <> ?
                  THEN 1
                  ELSE 0
                END
              ), 0) AS unreadCount
       FROM conversation_participants cp
       INNER JOIN conversations c ON c.id = cp.conversation_id
       LEFT JOIN conversation_participants cp_other
         ON cp_other.conversation_id = c.id
        AND cp_other.utilisateur_id <> cp.utilisateur_id
       LEFT JOIN messages m ON m.id = (
         SELECT id FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1
       )
       LEFT JOIN messages all_messages ON all_messages.conversation_id = c.id
       WHERE cp.utilisateur_id = ?
         AND cp.deleted_at IS NULL
         AND c.deleted_at IS NULL
       GROUP BY c.id, c.type_conversation, c.titre, c.mission_id, c.updated_at, m.contenu, m.created_at
       ORDER BY c.updated_at DESC, c.id DESC`,
      [userId, userId, userId, userId, userId, userId]
    );

    return {
      items: rows.map((row) => ({
        id: row.id,
        type_conversation: row.type_conversation,
        titre: row.display_titre || row.titre,
        avatar_url: row.display_avatar_url || null,
        other_user_id: row.other_user_id ? Number(row.other_user_id) : null,
        other_online: row.other_user_id ? realtimeService.isUserOnline(Number(row.other_user_id)) : false,
        mission_id: row.mission_id,
        updated_at: row.updated_at,
        lastMessage: row.last_content ? { contenu: row.last_content, created_at: row.last_created_at } : null,
        unreadCount: Number(row.unreadCount || 0),
        blocked: Boolean(row.blocked || row.blocked_at),
        hidden: Boolean(row.hidden_at),
      })),
    };
  },

  async create(userId, payload) {
    if (payload.type_conversation === 'mission') {
      const missionId = Number(payload.mission_id);
      const stake = await ensureMissionStakeholder(userId, missionId);

      const [existingRows] = await pool.query(
        `SELECT id
         FROM conversations
         WHERE type_conversation = 'mission' AND mission_id = ?
         LIMIT 1`,
        [missionId]
      );

      const [ownerRows] = await pool.query('SELECT auteur_id FROM missions WHERE id = ?', [missionId]);
      if (ownerRows.length === 0) throw notFound('Mission not found');
      const ownerId = Number(ownerRows[0].auteur_id);
      const [participantRows] = await pool.query(
        `SELECT utilisateur_id
         FROM mission_participants
         WHERE mission_id = ? AND statut_participation = 'actif'`,
        [missionId]
      );
      const stakeholderIds = new Set([ownerId, ...participantRows.map((row) => Number(row.utilisateur_id)), Number(userId)]);

      if (existingRows.length > 0) {
        const conversationId = Number(existingRows[0].id);

        // Ensure requester is included. Also allow owner to re-sync stakeholders.
        for (const participantId of stakeholderIds) {
          if (!stake.isOwner && participantId !== Number(userId)) continue;
          await pool.query(
            `INSERT IGNORE INTO conversation_participants (conversation_id, utilisateur_id, invited_by, last_read_message_id)
             VALUES (?, ?, ?, NULL)`,
            [conversationId, participantId, userId]
          );
        }

        await publishConversationUpdate(conversationId);
        return buildConversationSummary(userId, conversationId);
      }

      const [result] = await pool.query(
        `INSERT INTO conversations (type_conversation, mission_id, creee_par, titre)
         VALUES ('mission', ?, ?, ?)`,
        [missionId, userId, payload.titre || null]
      );

      for (const participantId of stakeholderIds) {
        await pool.query(
          `INSERT IGNORE INTO conversation_participants (conversation_id, utilisateur_id, invited_by, last_read_message_id)
           VALUES (?, ?, ?, NULL)`,
          [result.insertId, participantId, userId]
        );
      }

      await publishConversationUpdate(Number(result.insertId));
      return buildConversationSummary(userId, Number(result.insertId));
    }

    if (payload.type_conversation === 'directe') {
      const participants = Array.isArray(payload.participants) ? payload.participants : [];
      if (participants.length !== 1) throw badRequest('Direct conversations require exactly one participant');
      const otherUserId = Number(participants[0]);
      if (!Number.isFinite(otherUserId)) throw badRequest('Participant id must be a number');
      if (otherUserId === Number(userId)) throw badRequest('You cannot create a direct conversation with yourself');

      const [existingRows] = await pool.query(
        `SELECT c.id
         FROM conversations c
         WHERE c.type_conversation = 'directe'
           AND (SELECT COUNT(*) FROM conversation_participants cp WHERE cp.conversation_id = c.id) = 2
           AND EXISTS (
             SELECT 1 FROM conversation_participants cp1
             WHERE cp1.conversation_id = c.id AND cp1.utilisateur_id = ?
           )
           AND EXISTS (
             SELECT 1 FROM conversation_participants cp2
             WHERE cp2.conversation_id = c.id AND cp2.utilisateur_id = ?
           )
         LIMIT 1`,
        [userId, otherUserId]
      );

      if (existingRows.length > 0) {
        // Reuse the existing private chat to avoid duplicates.
        return buildConversationSummary(userId, Number(existingRows[0].id));
      }
    }

    const [result] = await pool.query(
      `INSERT INTO conversations (type_conversation, mission_id, creee_par, titre)
       VALUES (?, ?, ?, ?)`,
      [payload.type_conversation, payload.mission_id || null, userId, payload.titre || null]
    );

    await pool.query(
      'INSERT INTO conversation_participants (conversation_id, utilisateur_id, last_read_message_id) VALUES (?, ?, NULL)',
      [result.insertId, userId]
    );
    for (const participantId of payload.participants || []) {
      await pool.query(
        `INSERT IGNORE INTO conversation_participants (conversation_id, utilisateur_id, invited_by, last_read_message_id)
         VALUES (?, ?, ?, NULL)`,
        [result.insertId, Number(participantId), userId]
      );
    }

    await publishConversationUpdate(Number(result.insertId));
    return buildConversationSummary(userId, Number(result.insertId));
  },

  async getById(userId, conversationId) {
    await ensureConversationAccess(conversationId, userId);
    const [rows] = await pool.query(
      `SELECT c.id, c.type_conversation, c.titre,
              CASE
                WHEN c.type_conversation = 'directe' THEN COALESCE(
                  (
                    SELECT CONCAT_WS(' ', u2.prenom, u2.nom)
                    FROM conversation_participants cp2
                    INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                    WHERE cp2.conversation_id = c.id
                      AND cp2.utilisateur_id <> ?
                      AND cp2.deleted_at IS NULL
                    ORDER BY cp2.id ASC
                    LIMIT 1
                  ),
                  c.titre,
                  'Conversation privee'
                  )
                ELSE c.titre
              END AS display_titre,
              CASE
                WHEN c.type_conversation = 'directe' THEN (
                  SELECT u2.photo_profil_url
                  FROM conversation_participants cp2
                  INNER JOIN users u2 ON u2.id = cp2.utilisateur_id
                  WHERE cp2.conversation_id = c.id
                    AND cp2.utilisateur_id <> ?
                    AND cp2.deleted_at IS NULL
                  ORDER BY cp2.id ASC
                  LIMIT 1
                )
                ELSE NULL
              END AS display_avatar_url,
              CASE
                WHEN c.type_conversation = 'directe' THEN (
                  SELECT r.code
                  FROM conversation_participants cp2
                  INNER JOIN user_roles ur2 ON ur2.utilisateur_id = cp2.utilisateur_id
                  INNER JOIN roles r ON r.id = ur2.role_id
                  WHERE cp2.conversation_id = c.id
                    AND cp2.utilisateur_id <> ?
                    AND cp2.deleted_at IS NULL
                  ORDER BY cp2.id ASC
                  LIMIT 1
                )
                ELSE NULL
              END AS other_role_code,
              c.mission_id
       FROM conversations c
       WHERE c.id = ?`,
      [userId, userId, userId, conversationId]
    );
    if (rows.length === 0) throw notFound('Conversation not found');
    const row = rows[0];
    const [participantRows] = await pool.query(
      `SELECT u.id
       FROM conversation_participants cp
       INNER JOIN users u ON u.id = cp.utilisateur_id
       WHERE cp.conversation_id = ?
         AND cp.utilisateur_id <> ?
         AND cp.deleted_at IS NULL
       ORDER BY cp.id ASC
       LIMIT 1`,
      [conversationId, userId]
    );
    const otherUserId = participantRows[0]?.id ? Number(participantRows[0].id) : null;
    return {
      ...row,
      titre: row.display_titre || row.titre,
      avatar_url: row.display_avatar_url || null,
      other_user_id: otherUserId,
      other_role_code: row.other_role_code || null,
      other_online: otherUserId ? realtimeService.isUserOnline(otherUserId) : false,
    };
  },

  async deleteConversation(userId, conversationId) {
    const normalizedConversationId = Number(conversationId);
    await ensureConversationAccess(normalizedConversationId, userId);

    const participantIds = await getConversationParticipantIds(normalizedConversationId);
    await pool.query('DELETE FROM conversations WHERE id = ?', [normalizedConversationId]);
    publishConversationDeleted(participantIds, normalizedConversationId, Number(userId));

    return {
      id: normalizedConversationId,
      deleted: true,
    };
  },

  async reportConversation(userId, conversationId, description) {
    const normalizedConversationId = Number(conversationId);
    await ensureConversationAccess(normalizedConversationId, userId);

    const reason = 'Signalement de discussion';
    const cleanedDescription = String(description || '').trim();
    if (cleanedDescription.length < 10) {
      throw badRequest('Report reason must be at least 10 characters');
    }

    const [result] = await pool.query(
      `INSERT INTO signalements (auteur_id, cible_type, cible_id, raison, description, statut)
       VALUES (?, 'conversation', ?, ?, ?, 'ouvert')`,
      [userId, normalizedConversationId, reason, cleanedDescription]
    );

    const [adminRows] = await pool.query(
      `SELECT ur.utilisateur_id AS admin_id
       FROM user_roles ur
       INNER JOIN roles r ON r.id = ur.role_id
       WHERE r.code = 'admin'`
    );

    const payload = {
      id: Number(result.insertId),
      cible_type: 'conversation',
      cible_id: normalizedConversationId,
      raison: reason,
      description: cleanedDescription,
      auteur_id: Number(userId),
      statut: 'ouvert',
    };

    for (const row of adminRows) {
      realtimeService.publishToUser(Number(row.admin_id), 'report_created', payload);
    }

    return payload;
  },

  async addParticipant(userId, conversationId, participantId) {
    await ensureConversationAccess(conversationId, userId);
    await pool.query(
      `INSERT IGNORE INTO conversation_participants (conversation_id, utilisateur_id, invited_by, last_read_message_id)
       VALUES (?, ?, ?, NULL)`,
      [conversationId, participantId, userId]
    );
    await publishConversationUpdate(Number(conversationId));
    return this.getById(userId, conversationId);
  },

  async removeParticipant(userId, conversationId, participantId) {
    await ensureConversationAccess(conversationId, userId);
    await pool.query('DELETE FROM conversation_participants WHERE conversation_id = ? AND utilisateur_id = ?', [conversationId, participantId]);
    await publishConversationUpdate(Number(conversationId));
    return this.getById(userId, conversationId);
  },

  async setBlocked(userId, conversationId, blocked) {
    if (!(await isAdminUser(userId))) throw forbidden('Only admins can moderate conversations');
    await pool.query(
      `UPDATE conversations
       SET blocked_at = ?, updated_at = NOW()
       WHERE id = ?`,
      [blocked ? new Date() : null, conversationId]
    );
    await publishConversationUpdate(Number(conversationId));
    return this.getById(userId, conversationId);
  },

  async setHidden(userId, conversationId, hidden) {
    if (!(await isAdminUser(userId))) throw forbidden('Only admins can moderate conversations');
    await pool.query(
      `UPDATE conversations
       SET hidden_at = ?, updated_at = NOW()
       WHERE id = ?`,
      [hidden ? new Date() : null, conversationId]
    );
    await publishConversationUpdate(Number(conversationId));
    return this.getById(userId, conversationId);
  },

  async listMessages(userId, conversationId) {
    await ensureConversationAccess(conversationId, userId);
    const [rows] = await pool.query(
      `SELECT m.id
       FROM messages m
       WHERE m.conversation_id = ?
       ORDER BY m.created_at ASC, m.id ASC`,
      [conversationId]
    );

    return {
      conversationId: Number(conversationId),
      items: await Promise.all(rows.map((row) => buildMessageDto(row.id, userId))),
    };
  },

  async createMessage(userId, payload) {
    await ensureConversationAccess(payload.conversation_id, userId);
    const [conversationRows] = await pool.query(
      `SELECT blocked_at
       FROM conversations
       WHERE id = ?`,
      [payload.conversation_id]
    );
    if (conversationRows.length > 0 && conversationRows[0].blocked_at && !(await isAdminUser(userId))) {
      throw forbidden('This conversation is blocked');
    }
    const [result] = await pool.query(
      `INSERT INTO messages (conversation_id, expediteur_id, contenu)
       VALUES (?, ?, ?)`,
      [payload.conversation_id, userId, payload.contenu || '']
    );
    await pool.query('UPDATE conversations SET updated_at = NOW() WHERE id = ?', [payload.conversation_id]);
    await pool.query(
      `UPDATE conversation_participants
       SET last_read_message_id = ?
       WHERE conversation_id = ? AND utilisateur_id = ?`,
      [Number(result.insertId), payload.conversation_id, userId]
    );

    const message = await buildMessageDto(Number(result.insertId), userId);
    const participantIds = await getConversationParticipantIds(Number(payload.conversation_id));

    for (const participantId of participantIds) {
      const participantMessage =
        participantId === userId ? message : await buildMessageDto(Number(result.insertId), participantId);
      realtimeService.publishToUser(participantId, 'message_created', participantMessage);
    }

    await publishConversationUpdate(Number(payload.conversation_id));

    return message;
  },

  async attachFiles(userId, messageId, files) {
    const attachments = await attachFilesToMessage(Number(messageId), Number(userId), files);
    await publishMessageUpdate(Number(messageId));
    const context = await getMessageContext(Number(messageId));
    await publishConversationUpdate(Number(context.conversation_id));
    return {
      messageId: Number(messageId),
      attachments,
    };
  },

  async markAsRead(userId, conversationId) {
    const { summary, lastReadMessageId } = await markConversationReadInternal(userId, Number(conversationId));
    if (summary) {
      realtimeService.publishToUser(userId, 'conversation_snapshot', summary);
    }

    await publishConversationRead(Number(conversationId), Number(userId), lastReadMessageId);
    return summary;
  },

  async updateMessage(userId, messageId, contenu) {
    const context = await getMessageContext(Number(messageId));
    await ensureConversationAccess(Number(context.conversation_id), userId);
    if (Number(context.expediteur_id) !== Number(userId)) throw forbidden('You can only edit your own message');
    if (context.deleted_at) throw badRequest('Deleted messages cannot be edited');

    await pool.query(
      `UPDATE messages
       SET contenu = ?
       WHERE id = ?`,
      [contenu, messageId]
    );

    await publishMessageUpdate(Number(messageId));
    await publishConversationUpdate(Number(context.conversation_id));

    return buildMessageDto(Number(messageId), userId);
  },

  async deleteMessage(userId, messageId) {
    const context = await getMessageContext(Number(messageId));
    await ensureConversationAccess(Number(context.conversation_id), userId);
    if (Number(context.expediteur_id) !== Number(userId)) throw forbidden('You can only delete your own message');
    if (context.deleted_at) throw badRequest('Message already deleted');

    await pool.query(
      `UPDATE messages
       SET contenu = 'Message supprime',
           deleted_at = NOW(),
           type_message = 'systeme'
       WHERE id = ?`,
      [messageId]
    );
    await pool.query('DELETE FROM message_reactions WHERE message_id = ?', [messageId]);
    await removeAttachmentsForMessage(Number(messageId));

    await publishMessageUpdate(Number(messageId));
    await publishConversationUpdate(Number(context.conversation_id));

    return buildMessageDto(Number(messageId), userId);
  },

  async toggleReaction(userId, messageId, emoji) {
    const context = await getMessageContext(Number(messageId));
    await ensureConversationAccess(Number(context.conversation_id), userId);
    if (Number(context.expediteur_id) === Number(userId)) throw forbidden('You cannot react to your own message');
    if (context.deleted_at) throw badRequest('Deleted messages cannot receive reactions');

    const [rows] = await pool.query(
      `SELECT id, emoji
       FROM message_reactions
       WHERE message_id = ? AND utilisateur_id = ?`,
      [messageId, userId]
    );

    if (rows.length === 0) {
      await pool.query(
        `INSERT INTO message_reactions (message_id, utilisateur_id, emoji)
         VALUES (?, ?, ?)`,
        [messageId, userId, emoji]
      );
    } else if (rows[0].emoji === emoji) {
      await pool.query('DELETE FROM message_reactions WHERE id = ?', [rows[0].id]);
    } else {
      await pool.query(
        `UPDATE message_reactions
         SET emoji = ?
         WHERE id = ?`,
        [emoji, rows[0].id]
      );
    }

    // A reaction is considered activity: bump the conversation so it can move up in the list.
    await pool.query('UPDATE conversations SET updated_at = NOW() WHERE id = ?', [Number(context.conversation_id)]);

    await publishMessageUpdate(Number(messageId));
    await publishConversationUpdate(Number(context.conversation_id));
    return buildMessageDto(Number(messageId), userId);
  },

  async listMissionProposals(userId, conversationId) {
    await ensureConversationAccess(Number(conversationId), userId);
    const [rows] = await pool.query(
      `SELECT id, conversation_id, client_id, freelance_id, titre, description, budget, pays, date_debut_prevue, date_fin_prevue, statut, mission_id, created_at
       FROM mission_proposals
       WHERE conversation_id = ?
       ORDER BY id DESC`,
      [Number(conversationId)]
    );
    return {
      conversationId: Number(conversationId),
      items: rows.map((row) => ({ ...row, budget: Number(row.budget || 0) })),
    };
  },

  async createMissionProposal(userId, conversationId, payload) {
    await ensureConversationAccess(Number(conversationId), userId);

    const [conversationRows] = await pool.query(
      `SELECT id, type_conversation
       FROM conversations
       WHERE id = ?
       LIMIT 1`,
      [Number(conversationId)]
    );
    if (conversationRows.length === 0) throw notFound('Conversation not found');
    if (conversationRows[0].type_conversation !== 'directe') throw badRequest('Mission proposal requires a direct conversation');
    if (!(await isRole(userId, 'client'))) throw forbidden('Only clients can propose a mission');

    const [otherRows] = await pool.query(
      `SELECT cp.utilisateur_id
       FROM conversation_participants cp
       WHERE cp.conversation_id = ? AND cp.utilisateur_id <> ? AND cp.deleted_at IS NULL
       LIMIT 1`,
      [Number(conversationId), Number(userId)]
    );
    if (otherRows.length === 0) throw badRequest('No freelance participant found');
    const freelanceId = Number(otherRows[0].utilisateur_id);
    if (!(await isRole(freelanceId, 'freelance'))) throw badRequest('Target participant must be a freelance');

    const [result] = await pool.query(
      `INSERT INTO mission_proposals
        (conversation_id, client_id, freelance_id, titre, description, budget, pays, date_debut_prevue, date_fin_prevue, statut)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'en_attente')`,
      [
        Number(conversationId),
        Number(userId),
        freelanceId,
        payload.titre,
        payload.description,
        Number(payload.budget || 0),
        payload.pays || 'Madagascar',
        payload.date_debut_prevue || null,
        payload.date_fin_prevue || null,
      ]
    );

    await publishConversationUpdate(Number(conversationId));
    const [rows] = await pool.query('SELECT * FROM mission_proposals WHERE id = ?', [Number(result.insertId)]);
    return { ...rows[0], budget: Number(rows[0].budget || 0) };
  },

  async acceptMissionProposal(userId, proposalId) {
    const [proposalRows] = await pool.query(
      `SELECT id, conversation_id, client_id, freelance_id, titre, description, budget, pays, date_debut_prevue, date_fin_prevue, statut
       FROM mission_proposals
       WHERE id = ?
       LIMIT 1`,
      [Number(proposalId)]
    );
    if (proposalRows.length === 0) throw notFound('Mission proposal not found');

    const proposal = proposalRows[0];
    if (Number(proposal.freelance_id) !== Number(userId)) throw forbidden('Only the freelance can accept proposal');
    if (proposal.statut !== 'en_attente') throw badRequest('Proposal already processed');

    const mission = await missionService.create(Number(proposal.client_id), {
      titre: proposal.titre,
      description: proposal.description,
      mission_type: 'directe',
      freelance_id: Number(proposal.freelance_id),
      budget: Number(proposal.budget || 0),
      pays: proposal.pays || 'Madagascar',
      date_debut_prevue: proposal.date_debut_prevue || null,
      date_fin_prevue: proposal.date_fin_prevue || null,
      visible_dans_actualites: false,
    });

    await pool.query(
      `UPDATE mission_proposals
       SET statut = 'acceptee', mission_id = ?
       WHERE id = ?`,
      [Number(mission.id), Number(proposalId)]
    );

    const [clientRows] = await pool.query(
      `SELECT prenom, nom
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [Number(proposal.client_id)]
    );
    const clientName = `${clientRows[0]?.prenom || ''} ${clientRows[0]?.nom || ''}`.trim() || 'Le client';
    const systemMessage =
      `Mission démarrée: "${mission.titre}". ${clientName} a confirmé le lancement de la mission avec un budget de ${Number(proposal.budget || 0).toFixed(2)} Ar.`;

    const [messageResult] = await pool.query(
      `INSERT INTO messages (conversation_id, expediteur_id, contenu, type_message)
       VALUES (?, ?, ?, 'systeme')`,
      [Number(proposal.conversation_id), Number(proposal.client_id), systemMessage]
    );
    await pool.query('UPDATE conversations SET updated_at = NOW() WHERE id = ?', [Number(proposal.conversation_id)]);

    await publishMessageUpdate(Number(messageResult.insertId), 'message_created');
    await publishConversationUpdate(Number(proposal.conversation_id));
    const [rows] = await pool.query('SELECT * FROM mission_proposals WHERE id = ?', [Number(proposalId)]);
    return { ...rows[0], budget: Number(rows[0].budget || 0), mission };
  },
};
