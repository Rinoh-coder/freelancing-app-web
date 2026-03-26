import crypto from 'crypto';
import fs from 'fs';
import fsPromises from 'fs/promises';
import path from 'path';
import { pool } from '../config/db.js';
import { badRequest, forbidden, notFound } from '../utils/errors.js';
import { realtimeService } from './realtime.service.js';

const privateRoot = path.join(process.cwd(), 'private_uploads');
const messageFilesRoot = path.join(privateRoot, 'message-files');

await fsPromises.mkdir(messageFilesRoot, { recursive: true });

function resolveStoredPath(storedPath) {
  if (!storedPath) return null;
  if (path.isAbsolute(storedPath)) return storedPath;
  return path.join(privateRoot, storedPath);
}

async function fileExists(filePath) {
  if (!filePath) return false;
  try {
    await fsPromises.access(filePath, fs.constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

async function computeSha256(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('error', reject);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
  });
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

async function ensureMessageAccess(userId, messageId) {
  if (await isAdminUser(userId)) {
    const [rows] = await pool.query(
      `SELECT m.id
       FROM messages m
       WHERE m.id = ? AND m.deleted_at IS NULL
       LIMIT 1`,
      [messageId]
    );
    if (rows.length === 0) throw notFound('Message not found');
    return { isAdmin: true };
  }

  const [rows] = await pool.query(
    `SELECT m.id, m.conversation_id
     FROM messages m
     INNER JOIN conversations c ON c.id = m.conversation_id
     INNER JOIN conversation_participants cp ON cp.conversation_id = c.id
     WHERE m.id = ?
       AND cp.utilisateur_id = ?
       AND cp.deleted_at IS NULL
       AND c.deleted_at IS NULL
       AND m.deleted_at IS NULL
     LIMIT 1`,
    [messageId, userId]
  );

  if (rows.length === 0) throw forbidden('You are not allowed to access this attachment');
  return { isAdmin: false };
}

async function getAttachmentRow(fileId) {
  const [rows] = await pool.query(
    `SELECT f.id, f.utilisateur_id, f.nom_original, f.chemin_stockage, f.mime_type, f.taille_octets, f.checksum_sha256,
            f.contexte_type, f.contexte_id,
            mf.message_id,
            m.conversation_id,
            m.deleted_at AS message_deleted_at,
            c.deleted_at AS conversation_deleted_at
     FROM fichiers f
     LEFT JOIN message_fichiers mf ON mf.fichier_id = f.id
     LEFT JOIN messages m ON m.id = mf.message_id
     LEFT JOIN conversations c ON c.id = m.conversation_id
     WHERE f.id = ?
     LIMIT 1`,
    [fileId]
  );

  if (rows.length === 0) throw notFound('Attachment not found');
  return rows[0];
}

export async function buildAttachmentDto(fileId, viewerUserId) {
  const row = await getAttachmentRow(fileId);
  const storedPath = resolveStoredPath(row.chemin_stockage);
  const exists = await fileExists(storedPath);
  const ownerOnline = realtimeService.isUserOnline(Number(row.utilisateur_id));
  const checksum = exists ? await computeSha256(storedPath) : null;
  const verified = Boolean(exists && (!row.checksum_sha256 || row.checksum_sha256 === checksum));
  const downloadable = Boolean(verified && ownerOnline && row.message_id && !row.message_deleted_at && !row.conversation_deleted_at);

  let visible = downloadable;
  if (await isAdminUser(viewerUserId)) {
    visible = Boolean(verified && row.message_id);
  } else if (row.message_id) {
    await ensureMessageAccess(viewerUserId, Number(row.message_id));
    visible = Boolean(verified && row.message_id);
  }

  return {
    id: row.id,
    nom_original: row.nom_original,
    mime_type: row.mime_type,
    taille_octets: Number(row.taille_octets || 0),
    owner_id: Number(row.utilisateur_id),
    owner_online: ownerOnline,
    verified,
    available: visible && downloadable,
    message_id: row.message_id ? Number(row.message_id) : null,
    download_url: `/api/messages/attachments/${row.id}`,
  };
}

export async function listAttachmentsForMessage(messageId, viewerUserId) {
  const [rows] = await pool.query(
    `SELECT f.id
     FROM message_fichiers mf
     INNER JOIN fichiers f ON f.id = mf.fichier_id
     WHERE mf.message_id = ?
     ORDER BY f.created_at ASC, f.id ASC`,
    [messageId]
  );

  return Promise.all(rows.map((row) => buildAttachmentDto(Number(row.id), viewerUserId)));
}

export async function registerUploadedAttachment(userId, messageId, file) {
  if (!file) throw badRequest('Aucun fichier recu.');

  const storagePath = file.path;
  const checksumSha256 = await computeSha256(storagePath);

  const [result] = await pool.query(
    `INSERT INTO fichiers (utilisateur_id, nom_original, chemin_stockage, mime_type, taille_octets, checksum_sha256, contexte_type, contexte_id)
     VALUES (?, ?, ?, ?, ?, ?, 'message_temp', ?)`,
    [userId, file.originalname, path.relative(privateRoot, storagePath).replace(/\\/g, '/'), file.mimetype, file.size, checksumSha256, Number(messageId)]
  );

  return {
    id: result.insertId,
    nom_original: file.originalname,
    mime_type: file.mimetype,
    taille_octets: file.size,
    owner_id: Number(userId),
    owner_online: realtimeService.isUserOnline(Number(userId)),
    verified: true,
    available: realtimeService.isUserOnline(Number(userId)),
    message_id: Number(messageId),
    download_url: `/api/messages/attachments/${result.insertId}`,
  };
}

export async function attachFilesToMessage(messageId, userId, files) {
  if (!Array.isArray(files) || files.length === 0) {
    throw badRequest('Aucun fichier recu.');
  }

  await ensureMessageAccess(userId, messageId);

  const [messageRows] = await pool.query(
    `SELECT expediteur_id
     FROM messages
     WHERE id = ?
     LIMIT 1`,
    [messageId]
  );

  if (messageRows.length === 0) throw notFound('Message not found');
  if (Number(messageRows[0].expediteur_id) !== Number(userId)) {
    throw forbidden('You can only attach files to your own message');
  }
  if (!realtimeService.isUserOnline(Number(userId))) {
    throw forbidden('You must be online to send a file');
  }

  const attachments = [];
  for (const file of files) {
    attachments.push(await registerUploadedAttachment(userId, messageId, file));
  }

  for (const attachment of attachments) {
    await pool.query(
      `UPDATE fichiers
       SET contexte_type = 'message', contexte_id = ?
       WHERE id = ?`,
      [Number(messageId), attachment.id]
    );
    await pool.query(
      `INSERT IGNORE INTO message_fichiers (message_id, fichier_id)
       VALUES (?, ?)`,
      [Number(messageId), attachment.id]
    );
  }

  await pool.query(
    `UPDATE messages
     SET type_message = 'fichier'
     WHERE id = ?`,
    [messageId]
  );

  return attachments;
}

export async function getAttachmentDownloadInfo(userId, fileId) {
  const attachment = await getAttachmentRow(fileId);
  if (attachment.message_id) {
    await ensureMessageAccess(userId, Number(attachment.message_id));
  }

  const filePath = resolveStoredPath(attachment.chemin_stockage);
  const exists = await fileExists(filePath);
  if (!exists) throw notFound('Attachment file not found');

  const online = realtimeService.isUserOnline(Number(attachment.utilisateur_id));
  if (!online && !(await isAdminUser(userId))) {
    throw forbidden('Attachment is only available while the sender is online');
  }

  const checksum = await computeSha256(filePath);
  if (attachment.checksum_sha256 && attachment.checksum_sha256 !== checksum) {
    throw badRequest('Attachment integrity check failed');
  }

  return {
    filePath,
    nom_original: attachment.nom_original,
    mime_type: attachment.mime_type,
    taille_octets: Number(attachment.taille_octets || 0),
  };
}

export async function removeAttachmentsForMessage(messageId) {
  const [rows] = await pool.query(
    `SELECT f.id, f.chemin_stockage
     FROM message_fichiers mf
     INNER JOIN fichiers f ON f.id = mf.fichier_id
     WHERE mf.message_id = ?`,
    [messageId]
  );

  if (rows.length === 0) {
    return;
  }

  for (const row of rows) {
    const absolutePath = resolveStoredPath(row.chemin_stockage);
    await fsPromises.unlink(absolutePath).catch(() => {});
  }

  await pool.query('DELETE FROM message_fichiers WHERE message_id = ?', [messageId]);
  await pool.query(
    `DELETE FROM fichiers WHERE id IN (${rows.map(() => '?').join(',')})`,
    rows.map((row) => row.id)
  );
}
