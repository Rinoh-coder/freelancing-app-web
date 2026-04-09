import { sendCreated, sendSuccess } from '../utils/responses.js';
import { pool } from '../config/db.js';
import { conversationService } from '../services/collaboration.service.js';
import { getUserById } from '../services/sql-helpers.js';
import { realtimeService } from '../services/realtime.service.js';

export const adminListUsers = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT u.id, u.email, u.nom, u.prenom, u.statut_compte, u.created_at,
            GROUP_CONCAT(r.code ORDER BY r.code) AS roles
     FROM users u
     LEFT JOIN user_roles ur ON ur.utilisateur_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id
     GROUP BY u.id
     ORDER BY u.id DESC`
  );

  return sendSuccess(res, {
    message: 'Admin users retrieved successfully',
    data: { items: rows },
  });
};

export const adminGetUserById = async (req, res) => {
  const user = await getUserById(Number(req.params.id), req.auth.userId);
  return sendSuccess(res, {
    message: 'Admin user retrieved successfully',
    data: user,
  });
};

export const adminUpdateUserStatus = async (req, res) => {
  const userId = Number(req.params.id);
  const statut = req.body.statut_compte;
  const extraColumns = statut === 'archive'
    ? ', archived_at = NOW()'
    : ', archived_at = NULL';
  await pool.query(`UPDATE users SET statut_compte = ? ${extraColumns} WHERE id = ?`, [statut, userId]);

  return sendSuccess(res, {
    message: 'User status updated successfully',
    data: { id: userId, statut_compte: statut },
  });
};

export const adminDeleteUser = async (req, res) => {
  const userId = Number(req.params.id);
  await pool.query('UPDATE users SET statut_compte = ?, archived_at = NOW() WHERE id = ?', ['archive', userId]);
  return sendSuccess(res, {
    message: 'User deleted successfully',
    data: { id: userId, statut_compte: 'archive' },
  });
};

export const adminSendMessage = async (req, res) => {
  // Ensure a direct conversation exists between admin and target user, then send message.
  const targetId = Number(req.body.utilisateur_id);
  const adminId = Number(req.auth.userId);
  const createdConversation = await conversationService.create(adminId, {
    type_conversation: 'directe',
    participants: [targetId],
    titre: 'Administration',
  });

  const message = await conversationService.createMessage(adminId, {
    conversation_id: createdConversation.id,
    contenu: req.body.contenu,
  });

  return sendCreated(res, {
    message: 'Admin message sent successfully',
    data: { conversation: createdConversation, message },
  });
};

export const adminListReports = async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT s.id, s.auteur_id, s.cible_type, s.cible_id, s.raison, s.description, s.statut, s.created_at, s.updated_at,
            s.traite_par_admin_id,
            u.nom AS auteur_nom, u.prenom AS auteur_prenom,
            admin.nom AS admin_nom, admin.prenom AS admin_prenom,
            c.titre AS conversation_titre
     FROM signalements s
     INNER JOIN users u ON u.id = s.auteur_id
     LEFT JOIN users admin ON admin.id = s.traite_par_admin_id
     LEFT JOIN conversations c ON s.cible_type = 'conversation' AND c.id = s.cible_id
     ORDER BY s.updated_at DESC, s.id DESC`
  );

  return sendSuccess(res, {
    message: 'Reports retrieved successfully',
    data: {
      items: rows.map((row) => ({
        ...row,
        auteur_display_name: [row.auteur_prenom, row.auteur_nom].filter(Boolean).join(' ').trim() || 'Utilisateur',
        admin_display_name: [row.admin_prenom, row.admin_nom].filter(Boolean).join(' ').trim() || '',
      })),
    },
  });
};

export const adminUpdateReport = async (req, res) => {
  await pool.query(
    `UPDATE signalements
     SET statut = ?, traite_par_admin_id = ?
     WHERE id = ?`,
    [req.body.statut, req.auth.userId, req.params.id]
  );

  return sendSuccess(res, {
    message: 'Report updated successfully',
    data: {
      id: Number(req.params.id),
      ...req.body,
    },
  });
};

export const adminDeleteMission = async (req, res) => {
  await pool.query('DELETE FROM missions WHERE id = ?', [Number(req.params.id)]);
  return sendSuccess(res, {
    message: 'Mission deleted by admin successfully',
    data: { id: Number(req.params.id) },
  });
};

export const adminListLogs = async (req, res) => {
  return sendSuccess(res, {
    message: 'Activity logs retrieved successfully',
    data: { items: [], filters: req.query },
  });
};

export const adminListFreelancers = async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT u.id, u.email, u.nom, u.prenom, u.photo_profil_url, u.statut_compte, ul.ville, ul.pays,
            fp.titre_professionnel, fp.note_moyenne, fp.total_avis, fp.disponibilite, fp.tarif_type,
            (SELECT GROUP_CONCAT(DISTINCT r2.code ORDER BY r2.code SEPARATOR ', ')
             FROM user_roles ur2
             INNER JOIN roles r2 ON r2.id = ur2.role_id
             WHERE ur2.utilisateur_id = u.id) AS roles,
            (SELECT COUNT(*) FROM user_roles ur2 WHERE ur2.utilisateur_id = u.id) AS role_count
     FROM users u
     INNER JOIN user_roles ur ON ur.utilisateur_id = u.id
     INNER JOIN roles r ON r.id = ur.role_id AND r.code = 'freelance'
     INNER JOIN freelance_profiles fp ON fp.utilisateur_id = u.id
     LEFT JOIN user_locations ul ON ul.utilisateur_id = u.id
     GROUP BY u.id
     ORDER BY fp.note_moyenne DESC, u.id DESC`
  );

  return sendSuccess(res, { message: 'Freelancers retrieved successfully', data: { items: rows } });
};

export const adminGetFreelancerById = async (req, res) => {
  const user = await getUserById(Number(req.params.id), req.auth.userId);
  return sendSuccess(res, { message: 'Freelancer retrieved successfully', data: user });
};

export const adminListClients = async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT u.id, u.email, u.nom, u.prenom, u.photo_profil_url, u.statut_compte, ul.ville, ul.pays,
            cp.nom_affichage, cp.entreprise, cp.visible_dans_actualites,
            (SELECT GROUP_CONCAT(DISTINCT r2.code ORDER BY r2.code SEPARATOR ', ')
             FROM user_roles ur2
             INNER JOIN roles r2 ON r2.id = ur2.role_id
             WHERE ur2.utilisateur_id = u.id) AS roles,
            (SELECT COUNT(*) FROM user_roles ur2 WHERE ur2.utilisateur_id = u.id) AS role_count
     FROM users u
     INNER JOIN user_roles ur ON ur.utilisateur_id = u.id
     INNER JOIN roles r ON r.id = ur.role_id AND r.code = 'client'
     INNER JOIN client_profiles cp ON cp.utilisateur_id = u.id
     LEFT JOIN user_locations ul ON ul.utilisateur_id = u.id
     GROUP BY u.id
     ORDER BY u.id DESC`
  );

  return sendSuccess(res, { message: 'Clients retrieved successfully', data: { items: rows } });
};

export const adminGetClientById = async (req, res) => {
  const user = await getUserById(Number(req.params.id), req.auth.userId);
  return sendSuccess(res, { message: 'Client retrieved successfully', data: user });
};

export const adminListMissions = async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT m.id, m.titre, m.description, m.visible_dans_actualites, m.statut, m.pays, m.ville, m.code_postal,
            m.budget_min, m.budget_max, m.date_publication, m.date_debut_prevue, m.date_fin_prevue, m.delai_estime,
            COUNT(DISTINCT mp.utilisateur_id) AS participants_count,
            GROUP_CONCAT(DISTINCT d.nom ORDER BY d.nom SEPARATOR ', ') AS domaines,
            u.nom AS owner_nom, u.prenom AS owner_prenom
     FROM missions m
     INNER JOIN users u ON u.id = m.auteur_id
     LEFT JOIN mission_participants mp ON mp.mission_id = m.id AND mp.statut_participation = 'actif'
     LEFT JOIN mission_domaines md ON md.mission_id = m.id
     LEFT JOIN domaines d ON d.id = md.domaine_id
     GROUP BY m.id
     ORDER BY m.updated_at DESC, m.id DESC`
  );
  const items = rows.map((row) => ({
    ...row,
    owner_name: [row.owner_prenom, row.owner_nom].filter(Boolean).join(' ').trim(),
    budget: Number(row.budget_max || row.budget_min || 0),
    participants_count: Number(row.participants_count || 0),
  }));
  return sendSuccess(res, { message: 'Missions retrieved successfully', data: { items } });
};

export const adminGetMissionById = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT m.id, m.titre, m.description, m.visible_dans_actualites, m.budget_min, m.budget_max, m.ville, m.code_postal, m.pays, m.statut, m.auteur_id,
            m.date_publication, m.date_debut_prevue, m.date_fin_prevue, m.delai_estime,
            u.nom AS owner_nom, u.prenom AS owner_prenom,
            GROUP_CONCAT(DISTINCT d.nom ORDER BY d.nom SEPARATOR ', ') AS domaines
     FROM missions m
     INNER JOIN users u ON u.id = m.auteur_id
     LEFT JOIN mission_domaines md ON md.mission_id = m.id
     LEFT JOIN domaines d ON d.id = md.domaine_id
     WHERE m.id = ?
     GROUP BY m.id`,
    [req.params.id]
  );

  if (rows.length === 0) {
    return sendSuccess(res, { message: 'Mission retrieved successfully', data: null });
  }

  const [participantRows] = await pool.query(
    `SELECT u.id, u.nom, u.prenom, GROUP_CONCAT(r.code ORDER BY r.code) AS roles
     FROM mission_participants mp
     INNER JOIN users u ON u.id = mp.utilisateur_id
     LEFT JOIN user_roles ur ON ur.utilisateur_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id
     WHERE mp.mission_id = ? AND mp.statut_participation = 'actif'
     GROUP BY u.id`,
    [req.params.id]
  );

  const mission = rows[0];
  return sendSuccess(res, {
    message: 'Mission retrieved successfully',
    data: {
      id: mission.id,
      titre: mission.titre,
      description: mission.description,
      visible_dans_actualites: Boolean(mission.visible_dans_actualites),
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
    },
  });
};

export const adminListConversations = async (req, res) => {
  const conversations = await conversationService.list(req.auth.userId);
  return sendSuccess(res, { message: 'Conversations retrieved successfully', data: conversations });
};

export const adminGetConversationById = async (req, res) => {
  const conversation = await conversationService.getById(req.auth.userId, req.params.id);
  const messages = await conversationService.listMessages(req.auth.userId, req.params.id);
  const [participantRows] = await pool.query(
    `SELECT u.id, u.nom, u.prenom, GROUP_CONCAT(DISTINCT r.code ORDER BY r.code SEPARATOR ', ') AS roles
     FROM conversation_participants cp
     INNER JOIN users u ON u.id = cp.utilisateur_id
     LEFT JOIN user_roles ur ON ur.utilisateur_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id
     WHERE cp.conversation_id = ? AND cp.deleted_at IS NULL
     GROUP BY u.id
     ORDER BY MIN(cp.id) ASC`,
    [req.params.id]
  );

  return sendSuccess(res, {
    message: 'Conversation retrieved successfully',
    data: {
      ...conversation,
      participants: participantRows,
      participant_labels: participantRows
        .map((row) => [row.prenom, row.nom, row.roles ? `(${row.roles})` : ''].filter(Boolean).join(' ').trim())
        .join(' / '),
      messages: messages.items || [],
    },
  });
};

export const adminSetConversationBlock = async (req, res) => {
  const conversation = await conversationService.setBlocked(req.auth.userId, req.params.id, Boolean(req.body.blocked));
  return sendSuccess(res, {
    message: req.body.blocked ? 'Conversation blocked successfully' : 'Conversation unblocked successfully',
    data: conversation,
  });
};

export const adminSetConversationVisibility = async (req, res) => {
  const conversation = await conversationService.setHidden(req.auth.userId, req.params.id, Boolean(req.body.hidden));
  return sendSuccess(res, {
    message: req.body.hidden ? 'Conversation hidden successfully' : 'Conversation shown successfully',
    data: conversation,
  });
};

export const adminGetStats = async (_req, res) => {
  const [userCounts] = await pool.query(
    `SELECT
      COUNT(*) AS total_users,
      SUM(CASE WHEN statut_compte = 'actif' THEN 1 ELSE 0 END) AS active_users,
      SUM(CASE WHEN statut_compte = 'suspendu' THEN 1 ELSE 0 END) AS suspended_users,
      SUM(CASE WHEN statut_compte = 'archive' THEN 1 ELSE 0 END) AS archived_users
     FROM users`
  );
  const [roleCounts] = await pool.query(
    `SELECT
      SUM(CASE WHEN role_count > 1 THEN 1 ELSE 0 END) AS double_roles
     FROM (
       SELECT utilisateur_id, COUNT(*) AS role_count
       FROM user_roles
       GROUP BY utilisateur_id
     ) t`
  );
  const [profileCounts] = await pool.query(
    `SELECT
      SUM(CASE WHEN r.code = 'freelance' THEN 1 ELSE 0 END) AS freelancer_accounts,
      SUM(CASE WHEN r.code = 'client' THEN 1 ELSE 0 END) AS client_accounts
     FROM user_roles ur
     INNER JOIN roles r ON r.id = ur.role_id`
  );
  const [visibilityCounts] = await pool.query(
    `SELECT
      (SELECT COUNT(*) FROM freelance_profiles WHERE visible_dans_actualites = TRUE) AS visible_freelancers,
      (SELECT COUNT(*) FROM client_profiles WHERE visible_dans_actualites = TRUE) AS visible_clients`
  );
  const [missionCounts] = await pool.query(
    `SELECT
      COUNT(*) AS total_missions,
      SUM(CASE WHEN statut = 'ouverte' THEN 1 ELSE 0 END) AS open_missions,
      SUM(CASE WHEN statut = 'en_cours' THEN 1 ELSE 0 END) AS ongoing_missions,
      SUM(CASE WHEN statut = 'terminee' THEN 1 ELSE 0 END) AS completed_missions,
      SUM(CASE WHEN statut = 'annulee' THEN 1 ELSE 0 END) AS cancelled_missions
     FROM missions`
  );
  const [reviewStats] = await pool.query(
    `SELECT COALESCE(AVG(note), 0) AS avg_rating, COUNT(*) AS reviews_count
     FROM avis`
  );
  const [topFreelancerRows] = await pool.query(
    `SELECT u.id, u.nom, u.prenom, fp.titre_professionnel, fp.note_moyenne
     FROM users u
     INNER JOIN freelance_profiles fp ON fp.utilisateur_id = u.id
     ORDER BY fp.note_moyenne DESC, u.id DESC
     LIMIT 1`
  );
  const [topMissionRows] = await pool.query(
    `SELECT m.id, m.titre, m.statut, m.budget_min, m.budget_max
     FROM missions m
     ORDER BY m.updated_at DESC, m.id DESC
     LIMIT 1`
  );
  const [conversationCounts] = await pool.query(
    `SELECT
      COUNT(*) AS total_conversations,
      SUM(CASE WHEN type_conversation = 'directe' THEN 1 ELSE 0 END) AS direct_conversations,
      SUM(CASE WHEN type_conversation = 'mission' THEN 1 ELSE 0 END) AS mission_conversations,
      SUM(CASE WHEN blocked_at IS NOT NULL THEN 1 ELSE 0 END) AS blocked_conversations,
      SUM(CASE WHEN hidden_at IS NOT NULL THEN 1 ELSE 0 END) AS hidden_conversations
     FROM conversations
     WHERE deleted_at IS NULL`
  );
  const [followStats] = await pool.query(
    `SELECT
      COUNT(*) AS total_follows,
      COUNT(DISTINCT follower_id) AS active_followers,
      COUNT(DISTINCT target_user_id) AS followed_profiles,
      SUM(CASE WHEN created_at >= (NOW() - INTERVAL 30 DAY) THEN 1 ELSE 0 END) AS follows_30d
     FROM follows`
  );
  const [topFollowedRows] = await pool.query(
    `SELECT f.target_user_id, COUNT(*) AS followers_count,
            u.nom, u.prenom, u.email,
            fp.titre_professionnel, cp.nom_affichage
     FROM follows f
     INNER JOIN users u ON u.id = f.target_user_id
     LEFT JOIN freelance_profiles fp ON fp.utilisateur_id = u.id
     LEFT JOIN client_profiles cp ON cp.utilisateur_id = u.id
     GROUP BY f.target_user_id, u.id, u.nom, u.prenom, u.email, fp.titre_professionnel, cp.nom_affichage
     ORDER BY followers_count DESC, u.id DESC
     LIMIT 1`
  );

  const onlineUserIds = realtimeService.getOnlineUserIds();
  return sendSuccess(res, {
    message: 'Admin stats retrieved successfully',
    data: {
      ...userCounts[0],
      ...profileCounts[0],
      ...visibilityCounts[0],
      ...missionCounts[0],
      ...reviewStats[0],
      ...roleCounts[0],
      ...conversationCounts[0],
      ...followStats[0],
      online_users: onlineUserIds.length,
      offline_users: Math.max(Number(userCounts[0]?.total_users || 0) - onlineUserIds.length, 0),
      top_freelancer: topFreelancerRows[0] || null,
      top_mission: topMissionRows[0] || null,
      top_followed_profile: topFollowedRows[0] || null,
    },
  });
};
