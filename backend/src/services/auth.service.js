import { badRequest, notFound, unauthorized } from '../utils/errors.js';
import { pool } from '../config/db.js';
import { getUserById } from './sql-helpers.js';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

function legacySha256(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function hashPassword(password) {
  return bcrypt.hash(password, env.bcryptRounds);
}

async function verifyPassword(password, storedHash) {
  if (!storedHash) return false;
  // Try bcrypt first
  const bcryptPrefix = /^\$2[aby]\$/.test(storedHash);
  if (bcryptPrefix) {
    return bcrypt.compare(password, storedHash);
  }
  // Legacy SHA-256 fallback
  return legacySha256(password) === storedHash;
}

function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, roles: user.roles || [] },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn,
      issuer: env.jwtIssuer,
      audience: env.jwtAudience,
    }
  );
}

function signRefreshToken(user) {
  return jwt.sign(
    { sub: user.id },
    env.refreshSecret,
    {
      expiresIn: env.refreshExpiresIn,
      issuer: env.jwtIssuer,
      audience: env.jwtAudience,
    }
  );
}

function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function storeRefreshToken(userId, token, meta = {}) {
  const tokenHash = hashRefreshToken(token);
  const [info] = await pool.query(
    `INSERT INTO refresh_tokens (utilisateur_id, token_hash, user_agent, ip, expires_at)
     VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND))`,
    [
      userId,
      tokenHash,
      meta.userAgent || null,
      meta.ip || null,
      parseExpiresToSeconds(env.refreshExpiresIn),
    ]
  );
  return Number(info.insertId);
}

async function revokeRefreshToken(token) {
  const tokenHash = hashRefreshToken(token);
  await pool.query(
    `UPDATE refresh_tokens
     SET revoked_at = NOW()
     WHERE token_hash = ? AND revoked_at IS NULL`,
    [tokenHash]
  );
}

async function revokeAllUserRefreshTokens(userId) {
  await pool.query(
    `UPDATE refresh_tokens
     SET revoked_at = NOW()
     WHERE utilisateur_id = ? AND revoked_at IS NULL`,
    [userId]
  );
}

function parseExpiresToSeconds(value) {
  // Accept "15m", "7d", etc. jsonwebtoken handles this string, but we need numeric for DB.
  const match = /^(\d+)([smhd])?$/.exec(String(value));
  if (!match) return 900; // default 15 min
  const amount = Number(match[1]);
  const unit = match[2] || 's';
  if (unit === 's') return amount;
  if (unit === 'm') return amount * 60;
  if (unit === 'h') return amount * 3600;
  if (unit === 'd') return amount * 86400;
  return 900;
}

function assertLoginMatchesAccountType(user, accountType) {
  const roles = user.roles || [];
  if (roles.length !== 1) {
    throw unauthorized(
      'Ce compte associe plusieurs profils, ce qui n est plus pris en charge. Contactez un administrateur.'
    );
  }
  const role = roles[0];
  if (accountType === 'admin') {
    if (role !== 'admin') throw unauthorized('Acces administrateur refuse pour ce compte.');
    return;
  }
  if (accountType === 'client' && role !== 'client') {
    throw unauthorized('Ce compte n est pas un compte client. Choisissez la connexion freelance.');
  }
  if (accountType === 'freelance' && role !== 'freelance') {
    throw unauthorized('Ce compte n est pas un compte freelance. Choisissez la connexion client.');
  }
}

export const authService = {
  refreshMaxAgeMs() {
    return parseExpiresToSeconds(env.refreshExpiresIn) * 1000;
  },

  async register(payload) {
    const accountType = payload.accountType;
    if (!['client', 'freelance'].includes(accountType)) throw badRequest('Type d inscription invalide');

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [payload.email]);
    if (existing.length > 0) throw badRequest('Cet email est deja utilise');

    const passwordHash = await hashPassword(payload.password);

    const [result] = await pool.query(
      `INSERT INTO users (email, password_hash, nom, prenom)
       VALUES (?, ?, ?, ?)`,
      [payload.email, passwordHash, payload.nom, payload.prenom || null]
    );

    const userId = Number(result.insertId);
    const [roleRows] = await pool.query('SELECT id FROM roles WHERE code = ?', [accountType]);
    if (roleRows.length === 0) throw badRequest('Role inconnu');

    await pool.query('INSERT INTO user_roles (utilisateur_id, role_id) VALUES (?, ?)', [userId, roleRows[0].id]);
    await pool.query('INSERT INTO user_locations (utilisateur_id) VALUES (?)', [userId]);

    if (accountType === 'client') {
      await pool.query('INSERT INTO client_profiles (utilisateur_id) VALUES (?)', [userId]);
    } else {
      await pool.query(
        `INSERT INTO freelance_profiles (utilisateur_id, titre_professionnel, description, tarif_horaire_min, tarif_journalier_min, tarif_projet_min, tarif_type, disponibilite)
         VALUES (?, NULL, ?, 0, 0, 0, 'heure', 'disponible')`,
        [userId, 'Profil a completer depuis votre espace freelance.']
      );
    }

    const user = await getUserById(userId);
    const tokens = await this.issueTokens(user, { ip: payload.ip, userAgent: payload.userAgent });
    return { ...tokens, user };
  },

  async login(payload) {
    const [rows] = await pool.query(
      `SELECT id, password_hash, statut_compte
       FROM users
       WHERE email = ?`,
      [payload.email]
    );

    if (rows.length === 0) {
      throw unauthorized('Email ou mot de passe incorrect');
    }

    const passwordOk = await verifyPassword(payload.password, rows[0].password_hash);
    if (!passwordOk) throw unauthorized('Email ou mot de passe incorrect');

    // Upgrade legacy SHA-256 hashes to bcrypt transparently
    const storedHash = rows[0].password_hash;
    const isLegacy = !/^\$2[aby]\$/.test(storedHash);
    if (isLegacy) {
      const newHash = await hashPassword(payload.password);
      await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, rows[0].id]);
    }

    if (rows[0].statut_compte === 'archive') {
      throw unauthorized('Compte archive');
    }

    if (rows[0].statut_compte !== 'actif') {
      throw unauthorized('Compte suspendu');
    }

    const user = await getUserById(rows[0].id);
    assertLoginMatchesAccountType(user, payload.accountType);
    const tokens = await this.issueTokens(user, { ip: payload.ip, userAgent: payload.userAgent });
    return { ...tokens, user };
  },

  async issueTokens(user, meta = {}) {
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    await storeRefreshToken(user.id, refreshToken, meta);
    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: parseExpiresToSeconds(env.jwtExpiresIn),
    };
  },

  async getUserFromToken(token) {
    try {
      const decoded = jwt.verify(token, env.jwtSecret, {
        issuer: env.jwtIssuer,
        audience: env.jwtAudience,
      });
      const user = await getUserById(Number(decoded.sub));
      return user;
    } catch (error) {
      throw unauthorized('Token invalide ou expiré');
    }
  },

  async verifyRefreshToken(token) {
    let decoded;
    try {
      decoded = jwt.verify(token, env.refreshSecret, {
        issuer: env.jwtIssuer,
        audience: env.jwtAudience,
      });
    } catch (_err) {
      throw unauthorized('Refresh token invalide ou expiré');
    }
    const tokenHash = hashRefreshToken(token);
    const [rows] = await pool.query(
      `SELECT utilisateur_id, expires_at, revoked_at
       FROM refresh_tokens
       WHERE token_hash = ?
       LIMIT 1`,
      [tokenHash]
    );

    if (rows.length === 0) throw unauthorized('Refresh token inconnu');
    const row = rows[0];
    if (row.revoked_at) throw unauthorized('Refresh token révoqué');
    if (new Date(row.expires_at) < new Date()) throw unauthorized('Refresh token expiré');
    if (Number(row.utilisateur_id) !== Number(decoded.sub)) throw unauthorized('Refresh token non associé');

    const user = await getUserById(Number(decoded.sub));
    return { user, tokenHash };
  },

  async refresh(token, meta = {}) {
    const { user, tokenHash } = await this.verifyRefreshToken(token);
    // Rotate: revoke old refresh
    await pool.query(
      `UPDATE refresh_tokens
       SET revoked_at = NOW()
       WHERE token_hash = ?`,
      [tokenHash]
    );
    const tokens = await this.issueTokens(user, meta);
    return { ...tokens, user };
  },

  async logout(userId, refreshToken = null) {
    if (refreshToken) {
      await revokeRefreshToken(refreshToken);
    } else {
      await revokeAllUserRefreshTokens(userId);
    }
    return { success: true };
  },

  async getSessionProfile(token) {
    return this.getUserFromToken(token);
  },

  async setupAdmin2fa(userId) {
    const [userRows] = await pool.query('SELECT id FROM users WHERE id = ?', [userId]);
    if (userRows.length === 0) throw notFound('User not found');

    await pool.query(
      `INSERT INTO admin_2fa (utilisateur_id, secret_chiffre, active)
       VALUES (?, ?, TRUE)
       ON DUPLICATE KEY UPDATE secret_chiffre = VALUES(secret_chiffre), active = TRUE`,
      [userId, 'BRIDGE-DEMO-2FA']
    );

    return { secret: 'BRIDGE-DEMO-2FA', codePreview: '123456' };
  },

  async verifyAdmin2fa(userId, code) {
    if (String(code) !== '123456') throw badRequest('Invalid 2FA code');

    await pool.query('UPDATE admin_2fa SET last_verified_at = NOW(), active = TRUE WHERE utilisateur_id = ?', [userId]);
    return { verified: true, user: await getUserById(userId) };
  },
};
