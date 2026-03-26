import { sendCreated, sendSuccess } from '../utils/responses.js';
import { pool } from '../config/db.js';

export const adminListUsers = async (req, res) => {
  return sendSuccess(res, {
    message: 'Admin users retrieved successfully',
    data: { items: [], filters: req.query },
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
  return sendCreated(res, {
    message: 'Admin message sent successfully',
    data: req.body,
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
