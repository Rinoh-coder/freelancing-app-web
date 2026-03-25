import { pool } from '../config/db.js';
import { badRequest, forbidden, notFound } from '../utils/errors.js';
import { realtimeService } from './realtime.service.js';

async function missionDto(missionId) {
  const [rows] = await pool.query(
    `SELECT m.id, m.titre, m.description, m.budget_min, m.budget_max, m.ville, m.code_postal, m.pays, m.statut, m.auteur_id,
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
    domaine: mission.domaines || '',
    ville: mission.ville,
    code_postal: mission.code_postal,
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
    const [conversationRows] = await pool.query('SELECT id FROM conversations WHERE id = ?', [conversationId]);
    if (conversationRows.length === 0) throw notFound('Conversation not found');
    return { isAdmin: true };
  }

  const [rows] = await pool.query(
    `SELECT id FROM conversation_participants WHERE conversation_id = ? AND utilisateur_id = ?`,
    [conversationId, userId]
  );

  if (rows.length === 0) throw forbidden('You are not a participant in this conversation');
  return { isAdmin: false };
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

async function buildConversationSummary(userId, conversationId) {
  const [rows] = await pool.query(
    `SELECT c.id, c.type_conversation, c.titre, c.mission_id,
            lm.contenu AS last_content,
            lm.created_at AS last_created_at,
            COALESCE(SUM(
              CASE
                WHEN m.id > COALESCE(cp.last_read_message_id, 0) AND m.expediteur_id <> ?
                THEN 1
                ELSE 0
              END
            ), 0) AS unreadCount
     FROM conversation_participants cp
     INNER JOIN conversations c ON c.id = cp.conversation_id
     LEFT JOIN messages lm ON lm.id = (
       SELECT id
       FROM messages
       WHERE conversation_id = c.id
       ORDER BY id DESC
       LIMIT 1
     )
     LEFT JOIN messages m ON m.conversation_id = c.id
     WHERE cp.utilisateur_id = ? AND c.id = ?
     GROUP BY c.id, c.type_conversation, c.titre, c.mission_id, lm.contenu, lm.created_at`,
    [userId, userId, conversationId]
  );

  if (rows.length === 0) {
    return null;
  }

  const row = rows[0];

  return {
    id: row.id,
    type_conversation: row.type_conversation,
    titre: row.titre,
    mission_id: row.mission_id,
    lastMessage: row.last_content ? { contenu: row.last_content, created_at: row.last_created_at } : null,
    unreadCount: Number(row.unreadCount || 0),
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
            u.id AS author_id, u.nom AS author_nom, u.prenom AS author_prenom
     FROM messages m
     INNER JOIN users u ON u.id = m.expediteur_id
     WHERE m.id = ?`,
    [messageId]
  );

  if (rows.length === 0) throw notFound('Message not found');

  const row = rows[0];
  const reactions = await buildReactionSummary(messageId, viewerUserId);
  const seenState = await buildMessageSeenState(messageId);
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
    seenByOthers: seenState.seenByOthers,
    seenCount: seenState.seenCount,
    recipientCount: seenState.recipientCount,
    author: {
      id: row.author_id,
      nom: row.author_nom,
      prenom: row.author_prenom,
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
  async list(filters) {
    const where = ['1=1'];
    const params = [];

    if (filters.query) {
      where.push('(m.titre LIKE ? OR m.description LIKE ?)');
      params.push(`%${filters.query}%`, `%${filters.query}%`);
    }

    if (filters.city) {
      where.push('m.ville = ?');
      params.push(filters.city);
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

    const [rows] = await pool.query(
      `SELECT DISTINCT m.id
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
    const [result] = await pool.query(
      `INSERT INTO missions (auteur_id, titre, description, budget_min, budget_max, ville, code_postal, pays, delai_estime, date_debut_prevue, date_fin_prevue, statut)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ouverte')`,
      [
        userId,
        payload.titre,
        payload.description,
        Number(payload.budget || 0),
        Number(payload.budget || 0),
        payload.ville || null,
        payload.code_postal || null,
        payload.pays || 'Madagascar',
        payload.delai_estime || null,
        payload.date_debut_prevue || null,
        payload.date_fin_prevue || null,
      ]
    );

    if (payload.domaine) {
      const slug = String(payload.domaine).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await pool.query('INSERT INTO domaines (nom, slug) VALUES (?, ?) ON DUPLICATE KEY UPDATE nom = VALUES(nom)', [payload.domaine, slug]);
      const [domainRows] = await pool.query('SELECT id FROM domaines WHERE slug = ?', [slug]);
      await pool.query('INSERT IGNORE INTO mission_domaines (mission_id, domaine_id) VALUES (?, ?)', [result.insertId, domainRows[0].id]);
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
           ville = COALESCE(?, ville),
           code_postal = COALESCE(?, code_postal),
           pays = COALESCE(?, pays),
           delai_estime = COALESCE(?, delai_estime),
           date_debut_prevue = COALESCE(?, date_debut_prevue),
           date_fin_prevue = COALESCE(?, date_fin_prevue)
       WHERE id = ?`,
      [payload.titre ?? null, payload.description ?? null, payload.ville ?? null, payload.code_postal ?? null, payload.pays ?? null, payload.delai_estime ?? null, payload.date_debut_prevue ?? null, payload.date_fin_prevue ?? null, missionId]
    );

    return missionDto(missionId);
  },

  async remove(userId, missionId) {
    const [ownerRows] = await pool.query('SELECT auteur_id FROM missions WHERE id = ?', [missionId]);
    if (ownerRows.length === 0) throw notFound('Mission not found');
    if (ownerRows[0].auteur_id !== userId) throw forbidden('Only the mission owner can delete this mission');
    await pool.query(`UPDATE missions SET statut = 'annulee' WHERE id = ?`, [missionId]);
    return missionDto(missionId);
  },

  async addFiles(_userId, missionId, fileNames) {
    return { missionId: Number(missionId), fileNames };
  },

  async listApplications(missionId) {
    const [rows] = await pool.query(
      `SELECT c.id, c.message, c.montant_propose, c.statut, u.id AS freelance_id, u.nom, u.prenom
       FROM candidatures c
       INNER JOIN users u ON u.id = c.freelance_id
       WHERE c.mission_id = ?
       ORDER BY c.created_at DESC`,
      [missionId]
    );
    return { missionId: Number(missionId), items: rows };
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
        `SELECT c.id, c.type_conversation, c.titre, c.mission_id,
                m.contenu AS last_content,
                m.created_at AS last_created_at
         FROM conversations c
         LEFT JOIN messages m ON m.id = (
           SELECT id FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1
         )
         ORDER BY c.updated_at DESC, c.id DESC`
      );

      return {
        items: rows.map((row) => ({
          id: row.id,
          type_conversation: row.type_conversation,
          titre: row.titre,
          mission_id: row.mission_id,
          lastMessage: row.last_content ? { contenu: row.last_content, created_at: row.last_created_at } : null,
          unreadCount: 0,
        })),
      };
    }

    const [rows] = await pool.query(
      `SELECT c.id, c.type_conversation, c.titre, c.mission_id,
              m.contenu AS last_content,
              m.created_at AS last_created_at,
              COALESCE(SUM(
                CASE
                  WHEN all_messages.id > COALESCE(cp.last_read_message_id, 0) AND all_messages.expediteur_id <> ?
                  THEN 1
                  ELSE 0
                END
              ), 0) AS unreadCount
       FROM conversation_participants cp
       INNER JOIN conversations c ON c.id = cp.conversation_id
       LEFT JOIN messages m ON m.id = (
         SELECT id FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1
       )
       LEFT JOIN messages all_messages ON all_messages.conversation_id = c.id
       WHERE cp.utilisateur_id = ?
       GROUP BY c.id, c.type_conversation, c.titre, c.mission_id, m.contenu, m.created_at
       ORDER BY c.updated_at DESC, c.id DESC`,
      [userId, userId]
    );

    return {
      items: rows.map((row) => ({
        id: row.id,
        type_conversation: row.type_conversation,
        titre: row.titre,
        mission_id: row.mission_id,
        lastMessage: row.last_content ? { contenu: row.last_content, created_at: row.last_created_at } : null,
        unreadCount: Number(row.unreadCount || 0),
      })),
    };
  },

  async create(userId, payload) {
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
    const [rows] = await pool.query('SELECT id, type_conversation, titre, mission_id FROM conversations WHERE id = ?', [conversationId]);
    if (rows.length === 0) throw notFound('Conversation not found');
    return rows[0];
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
    const [result] = await pool.query(
      `INSERT INTO messages (conversation_id, expediteur_id, contenu)
       VALUES (?, ?, ?)`,
      [payload.conversation_id, userId, payload.contenu]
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

  async attachFiles(_userId, messageId, files) {
    return { messageId: Number(messageId), files };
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

    await publishMessageUpdate(Number(messageId));
    return buildMessageDto(Number(messageId), userId);
  },
};
