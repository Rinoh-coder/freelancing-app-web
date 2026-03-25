import { badRequest, forbidden, notFound } from '../utils/errors.js';
import { pool } from '../config/db.js';

async function ensureTargetUser(targetUserId) {
  const [rows] = await pool.query('SELECT id FROM users WHERE id = ?', [targetUserId]);
  if (rows.length === 0) throw notFound('User not found');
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

export const reviewService = {
  async create(authorId, payload) {
    if (authorId === Number(payload.cible_id)) throw badRequest('You cannot rate your own profile');
    if (Number(payload.note) < 1 || Number(payload.note) > 5) throw badRequest('Rating must be between 1 and 5');

    await ensureTargetUser(Number(payload.cible_id));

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
      `INSERT INTO avis (mission_id, auteur_id, cible_id, note, commentaire)
       VALUES (?, ?, ?, ?, ?)`,
      [null, authorId, payload.cible_id, Number(payload.note), payload.commentaire || null]
    );

    await refreshFreelancerRating(Number(payload.cible_id));
    return this.getById(Number(result.insertId));
  },

  async update(authorId, reviewId, payload) {
    const [rows] = await pool.query('SELECT id, auteur_id, cible_id FROM avis WHERE id = ?', [reviewId]);
    if (rows.length === 0) throw notFound('Review not found');
    if (rows[0].auteur_id !== authorId) throw forbidden('You can only update your own review');

    if (payload.note !== undefined && (Number(payload.note) < 1 || Number(payload.note) > 5)) {
      throw badRequest('Rating must be between 1 and 5');
    }

    await pool.query(
      `UPDATE avis
       SET note = COALESCE(?, note),
           commentaire = COALESCE(?, commentaire),
           modifie_le = NOW()
       WHERE id = ?`,
      [payload.note ?? null, payload.commentaire ?? null, reviewId]
    );

    await refreshFreelancerRating(Number(rows[0].cible_id));
    return this.getById(Number(reviewId));
  },

  async listForUser(targetUserId) {
    const [rows] = await pool.query(
      `SELECT a.id, a.mission_id, a.auteur_id, a.cible_id, a.note, a.commentaire, a.created_at, a.modifie_le,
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
        auteur_id: row.auteur_id,
        auteur_nom: row.auteur_nom,
        auteur_prenom: row.auteur_prenom,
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
      `SELECT id, mission_id, auteur_id, cible_id, note, commentaire, created_at, modifie_le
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
      created_at: rows[0].created_at,
      modifie_le: rows[0].modifie_le,
    };
  },
};
