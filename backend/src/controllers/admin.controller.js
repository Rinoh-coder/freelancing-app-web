import { sendCreated, sendSuccess } from '../utils/responses.js';
import { pool } from '../config/db.js';
import { conversationService } from '../services/collaboration.service.js';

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
  return sendSuccess(res, {
    message: 'Admin user retrieved successfully',
    data: { id: Number(req.params.id) },
  });
};

export const adminUpdateUserStatus = async (req, res) => {
  return sendSuccess(res, {
    message: 'User status updated successfully',
    data: {
      id: Number(req.params.id),
      ...req.body,
    },
  });
};

export const adminDeleteUser = async (req, res) => {
  return sendSuccess(res, {
    message: 'User deleted successfully',
    data: { id: Number(req.params.id) },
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
    `SELECT u.id, u.email, u.nom, u.prenom, ul.ville, ul.pays,
            fp.titre_professionnel, fp.note_moyenne, fp.total_avis, fp.disponibilite
     FROM users u
     INNER JOIN user_roles ur ON ur.utilisateur_id = u.id
     INNER JOIN roles r ON r.id = ur.role_id AND r.code = 'freelance'
     INNER JOIN freelance_profiles fp ON fp.utilisateur_id = u.id
     LEFT JOIN user_locations ul ON ul.utilisateur_id = u.id
     ORDER BY fp.note_moyenne DESC, u.id DESC`
  );

  return sendSuccess(res, { message: 'Freelancers retrieved successfully', data: { items: rows } });
};

export const adminListClients = async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT u.id, u.email, u.nom, u.prenom, ul.ville, ul.pays,
            cp.nom_affichage, cp.entreprise, cp.visible_dans_actualites
     FROM users u
     INNER JOIN user_roles ur ON ur.utilisateur_id = u.id
     INNER JOIN roles r ON r.id = ur.role_id AND r.code = 'client'
     INNER JOIN client_profiles cp ON cp.utilisateur_id = u.id
     LEFT JOIN user_locations ul ON ul.utilisateur_id = u.id
     ORDER BY u.id DESC`
  );

  return sendSuccess(res, { message: 'Clients retrieved successfully', data: { items: rows } });
};

export const adminListMissions = async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT m.id, m.titre, m.statut, m.pays, m.ville,
            COALESCE(m.budget_max, m.budget_min, 0) AS budget,
            u.nom AS owner_nom, u.prenom AS owner_prenom
     FROM missions m
     INNER JOIN users u ON u.id = m.auteur_id
     ORDER BY m.updated_at DESC, m.id DESC`
  );
  const items = rows.map((row) => ({
    ...row,
    owner_name: [row.owner_prenom, row.owner_nom].filter(Boolean).join(' ').trim(),
  }));
  return sendSuccess(res, { message: 'Missions retrieved successfully', data: { items } });
};

export const adminListConversations = async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT c.id, c.type_conversation, c.titre, c.mission_id, c.updated_at,
            COUNT(cp.id) AS participants
     FROM conversations c
     LEFT JOIN conversation_participants cp ON cp.conversation_id = c.id AND cp.deleted_at IS NULL
     WHERE c.deleted_at IS NULL
     GROUP BY c.id
     ORDER BY c.updated_at DESC`
  );

  return sendSuccess(res, { message: 'Conversations retrieved successfully', data: { items: rows } });
};
