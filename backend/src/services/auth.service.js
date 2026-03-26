import { badRequest, notFound, unauthorized } from '../utils/errors.js';
import { pool } from '../config/db.js';
import { getUserById, getUserRoles } from './sql-helpers.js';
import crypto from 'crypto';

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function createToken(user) {
  return `token-user-${user.id}`;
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
  async register(payload) {
    const accountType = payload.accountType;
    if (!['client', 'freelance'].includes(accountType)) throw badRequest('Type d inscription invalide');

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [payload.email]);
    if (existing.length > 0) throw badRequest('Cet email est deja utilise');

    const [result] = await pool.query(
      `INSERT INTO users (email, password_hash, nom, prenom)
       VALUES (?, ?, ?, ?)`,
      [payload.email, hashPassword(payload.password), payload.nom, payload.prenom || null]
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
    return { token: createToken(user), user };
  },

  async login(payload) {
    const [rows] = await pool.query(
      `SELECT id, password_hash, statut_compte
       FROM users
       WHERE email = ?`,
      [payload.email]
    );

    if (rows.length === 0 || rows[0].password_hash !== hashPassword(payload.password)) {
      throw unauthorized('Email ou mot de passe incorrect');
    }

    if (rows[0].statut_compte !== 'actif') {
      throw unauthorized('Compte suspendu');
    }

    const user = await getUserById(rows[0].id);
    assertLoginMatchesAccountType(user, payload.accountType);
    return { token: createToken(user), user };
  },

  async getUserFromToken(token) {
    const match = /^token-user-(\d+)$/.exec(token || '');
    if (!match) throw unauthorized();
    const user = await getUserById(Number(match[1]));
    return user;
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
