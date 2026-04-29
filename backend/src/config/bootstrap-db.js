import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './db.js';

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schemaPath = path.resolve(__dirname, '..', '..', '..', 'database', 'schema.sql');

async function ensureSchema() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.tables
     WHERE table_schema = DATABASE() AND table_name = 'roles'`
  );

  if (rows[0].total > 0) {
    console.log('✅ Schema already exists, skipping creation');
    return;
  }

  console.log('📦 Creating database schema from schema.sql...');
  const schemaSql = await fs.readFile(schemaPath, 'utf8');
  await pool.query(schemaSql);
  console.log('✅ Schema created successfully');
}

async function ensurePrimaryAdmin() {
  await pool.query(
    `INSERT INTO users (email, password_hash, nom, prenom, telephone, bio)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       password_hash = VALUES(password_hash),
       nom = VALUES(nom),
       prenom = VALUES(prenom),
       telephone = VALUES(telephone),
       bio = VALUES(bio)`,
    ['9965rinoh@gmail.com', hashPassword('Admin9965!'), 'Rinoh', 'Admin', '+261322992175', 'Compte administrateur principal Bridge.']
  );

  const [userRows] = await pool.query('SELECT id FROM users WHERE email = ?', ['9965rinoh@gmail.com']);
  const [roleRows] = await pool.query('SELECT id FROM roles WHERE code = ?', ['admin']);
  
  if (userRows.length > 0 && roleRows.length > 0) {
    const adminUserId = userRows[0].id;
    const adminRoleId = roleRows[0].id;
    await pool.query('INSERT IGNORE INTO user_roles (utilisateur_id, role_id) VALUES (?, ?)', [adminUserId, adminRoleId]);
    
    await pool.query(
      `INSERT INTO user_locations (utilisateur_id, adresse, ville, code_postal, pays, latitude, longitude, ville_publique, adresse_publique, map_visible)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         adresse = VALUES(adresse),
         ville = VALUES(ville),
         code_postal = VALUES(code_postal),
         pays = VALUES(pays),
         latitude = VALUES(latitude),
         longitude = VALUES(longitude),
         ville_publique = VALUES(ville_publique),
         adresse_publique = VALUES(adresse_publique),
         map_visible = VALUES(map_visible)`,
      [adminUserId, 'Ankorondrano', 'Antananarivo', '101', 'Madagascar', -18.8792, 47.5079, false, false, false]
    );
    
    await pool.query(
      `INSERT INTO admin_2fa (utilisateur_id, secret_chiffre, active)
       VALUES (?, ?, TRUE)
       ON DUPLICATE KEY UPDATE secret_chiffre = VALUES(secret_chiffre), active = TRUE`,
      [adminUserId, 'BRIDGE-DEMO-2FA']
    );
  }
  
  console.log('✅ Admin account verified');
}

async function ensureDefaultWallets() {
  await pool.query(
    `INSERT IGNORE INTO wallets (owner_type, owner_user_id, label, currency, balance)
     SELECT 'user', u.id, CONCAT('Wallet utilisateur #', u.id), 'MGA', 0
     FROM users u`
  );

  await pool.query(
    `INSERT INTO wallets (owner_type, owner_user_id, label, currency, balance)
     SELECT 'platform', NULL, 'Wallet plateforme', 'MGA', 0
     FROM DUAL
     WHERE NOT EXISTS (
       SELECT 1 FROM wallets WHERE owner_type = 'platform'
     )`
  );
  
  console.log('✅ Default wallets verified');
}

export async function bootstrapDatabase() {
  console.log('🚀 Starting database bootstrap...');
  
  // Étape 1: Créer les tables si elles n'existent pas (via schema.sql)
  await ensureSchema();
  
  // Étape 2: Vérifier/créer le compte admin
  await ensurePrimaryAdmin();
  
  // Étape 3: Vérifier/créer les wallets par défaut
  await ensureDefaultWallets();
  
  console.log('🎉 Database bootstrap completed successfully!');
}