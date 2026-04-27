import { badRequest } from '../utils/errors.js';
import { pool } from '../config/db.js';
import { getUserById } from '../services/sql-helpers.js';
import { sendCreated, sendSuccess } from '../utils/responses.js';

export const uploadFile = async (req, res) => {
  if (!req.file) {
    throw badRequest('Aucun fichier recu.');
  }

  const relativePath = `/uploads/avatars/${req.file.filename}`;
  const absoluteUrl = `${req.protocol}://${req.get('host')}${relativePath}`;

  await pool.query('UPDATE users SET photo_profil_url = ? WHERE id = ?', [relativePath, req.auth.userId]);
  const user = await getUserById(req.auth.userId);

  return sendCreated(res, {
    message: 'File uploaded successfully',
    data: {
      path: relativePath,
      url: absoluteUrl,
      filename: req.file.filename,
      original_name: req.file.originalname,
      mime_type: req.file.mimetype,
      size: req.file.size,
      user,
    },
  });
};

export const uploadPortfolioEvidence = async (req, res) => {
  if (!req.file) {
    throw badRequest('Aucun fichier recu.');
  }

  const relativePath = `/uploads/portfolio/${req.file.filename}`;
  const absoluteUrl = `${req.protocol}://${req.get('host')}${relativePath}`;

  return sendCreated(res, {
    message: 'Portfolio evidence uploaded successfully',
    data: {
      path: relativePath,
      url: absoluteUrl,
      filename: req.file.filename,
      original_name: req.file.originalname,
      mime_type: req.file.mimetype,
      size: req.file.size,
    },
  });
};

export const registerFile = async (req, res) => {
  return sendCreated(res, {
    message: 'File metadata registered successfully',
    data: req.body,
  });
};

export const deleteFile = async (req, res) => {
  return sendSuccess(res, {
    message: 'File deleted successfully',
    data: { id: Number(req.params.id) },
  });
};
