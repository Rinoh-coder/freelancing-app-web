import { badRequest, forbidden, notFound } from '../utils/errors.js';
import { pool } from '../config/db.js';

async function ensureTargetUser(targetUserId) {
  const [rows] = await pool.query('SELECT id FROM users WHERE id = ?', [targetUserId]);
  if (rows.length === 0) throw notFound('User not found');
}

async function getUserRoleCodes(userId) {
  const [rows] = await pool.query(
    `SELECT r.code
     FROM user_roles ur
     INNER JOIN roles r ON r.id = ur.role_id
     WHERE ur.utilisateur_id = ?`,
    [userId]
  );
  return rows.map((row) => row.code);
}

async function ensureReviewerCanRate(authorId) {
  const roles = await getUserRoleCodes(authorId);
  if (roles.includes('freelance') && !roles.includes('admin')) {
    throw forbidden('Freelance accounts cannot rate profiles');
  }
  if (!roles.includes('client') && !roles.includes('admin')) {
    throw forbidden('Only client or admin accounts can create reviews');
  }
}

async function ensureTargetIsFreelance(targetUserId) {
  const roles = await getUserRoleCodes(targetUserId);
  if (!roles.includes('freelance')) {
    throw badRequest('Only freelancer profiles can be rated');
  }
}

async function refreshFreelancerRating(targetUserId) {
  const [profileRows] = await pool.query('SELECT id FROM freelance_profiles WHERE utilisateur_id = ?', [targetUserId]);
  if (profileRows.length === 0) return;

  const [rows] = await pool.query(
    `SELECT COALESCE(AVG(note), 0) AS average_note, COUNT(*) AS total_reviews
     FROM avis
     WHERE cible_id = ?`,
    [targetUserId]
  );

  await pool.query(
    `UPDATE freelance_profiles
     SET note_moyenne = ?, total_avis = ?
     WHERE utilisateur_id = ?`,
    [Number(rows[0].average_note || 0), Number(rows[0].total_reviews || 0), targetUserId]
  );
}

function isAdminViewer(viewer = {}) {
  return Array.isArray(viewer.roles) && viewer.roles.includes('admin');
}

export const reviewService = {
  async create(authorId, payload) {
    if (payload.mission_id !== undefined && payload.mission_id !== null) {
      throw badRequest('Mission reviews are not supported');
    }
    if (authorId === Number(payload.cible_id)) throw badRequest('You cannot rate your own profile');
    if (Number(payload.note) < 1 || Number(payload.note) > 5) throw badRequest('Rating must be between 1 and 5');

    await ensureTargetUser(Number(payload.cible_id));
    await ensureReviewerCanRate(authorId);
    await ensureTargetIsFreelance(Number(payload.cible_id));

    const [existingRows] = await pool.query(
      `SELECT id
       FROM avis
       WHERE auteur_id = ? AND cible_id = ?`,
      [authorId, payload.cible_id]
    );

    if (existingRows.length > 0) {
      throw badRequest('A review already exists for this profile');
    }

    const [result] = await pool.query(
      `INSERT INTO avis (mission_id, auteur_id, cible_id, note, commentaire, is_anonymous)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [null, authorId, payload.cible_id, Number(payload.note), payload.commentaire || null, Boolean(payload.is_anonymous)]
    );

    await refreshFreelancerRating(Number(payload.cible_id));
    return this.getById(Number(result.insertId));
  },

  async update(authorId, reviewId, payload) {
    const [rows] = await pool.query('SELECT id, auteur_id, cible_id FROM avis WHERE id = ?', [reviewId]);
    if (rows.length === 0) throw notFound('Review not found');
    if (rows[0].auteur_id !== authorId) throw forbidden('You can only update your own review');
    await ensureReviewerCanRate(authorId);
    await ensureTargetIsFreelance(Number(rows[0].cible_id));

    if (payload.note !== undefined && (Number(payload.note) < 1 || Number(payload.note) > 5)) {
      throw badRequest('Rating must be between 1 and 5');
    }

    await pool.query(
      `UPDATE avis
       SET note = COALESCE(?, note),
           commentaire = COALESCE(?, commentaire),
           is_anonymous = COALESCE(?, is_anonymous),
           modifie_le = NOW()
       WHERE id = ?`,
      [payload.note ?? null, payload.commentaire ?? null, payload.is_anonymous ?? null, reviewId]
    );

    await refreshFreelancerRating(Number(rows[0].cible_id));
    return this.getById(Number(reviewId));
  },

  async listForUser(targetUserId, viewer = {}) {
    const viewerUserId = Number(viewer?.userId || 0);
    const viewerIsAdmin = isAdminViewer(viewer);
    const targetRoles = await getUserRoleCodes(targetUserId);
    if (!targetRoles.includes('freelance')) {
      return { userId: Number(targetUserId), items: [] };
    }
    const [rows] = await pool.query(
      `SELECT a.id, a.mission_id, a.auteur_id, a.cible_id, a.note, a.commentaire, a.is_anonymous, a.created_at, a.modifie_le,
              m.titre AS mission_titre,
              u.nom AS auteur_nom, u.prenom AS auteur_prenom
       FROM avis a
       LEFT JOIN missions m ON m.id = a.mission_id
       INNER JOIN users u ON u.id = a.auteur_id
       WHERE a.cible_id = ?
       ORDER BY a.updated_at DESC, a.id DESC`,
      [targetUserId]
    );

    return {
      userId: Number(targetUserId),
      items: rows.map((row) => ({
        id: row.id,
        mission_id: row.mission_id,
        mission_titre: row.mission_titre,
        auteur_id: viewerIsAdmin || Number(row.auteur_id) === viewerUserId ? row.auteur_id : (row.is_anonymous ? null : row.auteur_id),
        auteur_nom: viewerIsAdmin || Number(row.auteur_id) === viewerUserId ? row.auteur_nom : (row.is_anonymous ? null : row.auteur_nom),
        auteur_prenom: viewerIsAdmin || Number(row.auteur_id) === viewerUserId ? row.auteur_prenom : (row.is_anonymous ? null : row.auteur_prenom),
        auteur_display_name: row.is_anonymous && !viewerIsAdmin && Number(row.auteur_id) !== viewerUserId ? 'Anonyme' : [row.auteur_prenom, row.auteur_nom].filter(Boolean).join(' ').trim(),
        is_anonymous: Boolean(row.is_anonymous),
        cible_id: row.cible_id,
        note: Number(row.note),
        commentaire: row.commentaire || '',
        created_at: row.created_at,
        modifie_le: row.modifie_le,
      })),
    };
  },

  async getById(reviewId) {
    const [rows] = await pool.query(
      `SELECT id, mission_id, auteur_id, cible_id, note, commentaire, is_anonymous, created_at, modifie_le
       FROM avis
       WHERE id = ?`,
      [reviewId]
    );

    if (rows.length === 0) throw notFound('Review not found');
    return {
      id: rows[0].id,
      mission_id: rows[0].mission_id,
      auteur_id: rows[0].auteur_id,
      cible_id: rows[0].cible_id,
      note: Number(rows[0].note),
      commentaire: rows[0].commentaire || '',
      is_anonymous: Boolean(rows[0].is_anonymous),
      created_at: rows[0].created_at,
      modifie_le: rows[0].modifie_le,
    };
  },
};
