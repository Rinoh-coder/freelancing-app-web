import { sendCreated, sendSuccess } from '../utils/responses.js';
import { pool } from '../config/db.js';
import { notFound } from '../utils/errors.js';

export const listNews = async (_req, res) => {
  const [rows] = await pool.query(`SELECT id, titre, contenu, published_at FROM actualites WHERE statut = 'publiee' ORDER BY COALESCE(published_at, created_at) DESC`);
  return sendSuccess(res, { message: 'News retrieved successfully', data: { items: rows } });
};

export const getNewsById = async (req, res) => {
  const [rows] = await pool.query('SELECT id, titre, contenu, statut, published_at FROM actualites WHERE id = ?', [req.params.id]);
  if (rows.length === 0) throw notFound('News not found');
  return sendSuccess(res, { message: 'News retrieved successfully', data: rows[0] });
};

export const adminListNews = async (_req, res) => {
  const [rows] = await pool.query('SELECT id, titre, contenu, statut, published_at FROM actualites ORDER BY created_at DESC');
  return sendSuccess(res, { message: 'Admin news retrieved successfully', data: { items: rows } });
};

export const adminCreateNews = async (req, res) => {
  const [result] = await pool.query(
    `INSERT INTO actualites (auteur_admin_id, titre, contenu, statut, published_at)
     VALUES (?, ?, ?, ?, CASE WHEN ? = 'publiee' THEN NOW() ELSE NULL END)`,
    [req.auth.userId, req.body.titre, req.body.contenu, req.body.statut || 'brouillon', req.body.statut || 'brouillon']
  );
  return sendCreated(res, { message: 'News created successfully', data: { id: Number(result.insertId), ...req.body } });
};

export const adminUpdateNews = async (req, res) => {
  await pool.query(
    `UPDATE actualites SET titre = COALESCE(?, titre), contenu = COALESCE(?, contenu), statut = COALESCE(?, statut) WHERE id = ?`,
    [req.body.titre ?? null, req.body.contenu ?? null, req.body.statut ?? null, req.params.id]
  );
  return sendSuccess(res, { message: 'News updated successfully', data: { id: Number(req.params.id), ...req.body } });
};

export const adminDeleteNews = async (req, res) => {
  await pool.query(`UPDATE actualites SET statut = 'archivee' WHERE id = ?`, [req.params.id]);
  return sendSuccess(res, { message: 'News deleted successfully', data: { id: Number(req.params.id) } });
};
