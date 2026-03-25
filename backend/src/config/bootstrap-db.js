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
    return;
  }

  const schemaSql = await fs.readFile(schemaPath, 'utf8');
  await pool.query(schemaSql);
}

async function ensureConversationReadTracking() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'conversation_participants'
       AND column_name = 'last_read_message_id'`
  );

  if (rows[0].total > 0) {
    return;
  }

  await pool.query(
    `ALTER TABLE conversation_participants
     ADD COLUMN last_read_message_id BIGINT UNSIGNED NULL AFTER invited_by,
     ADD CONSTRAINT fk_conv_part_last_read_message
       FOREIGN KEY (last_read_message_id) REFERENCES messages(id) ON DELETE SET NULL`
  );
}

async function ensureMessageRealtimeColumns() {
  const [deletedAtRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'messages'
       AND column_name = 'deleted_at'`
  );

  if (deletedAtRows[0].total === 0) {
    await pool.query(
      `ALTER TABLE messages
       ADD COLUMN deleted_at TIMESTAMP NULL AFTER reponse_a_message_id`
    );
  }

  const [reactionTableRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.tables
     WHERE table_schema = DATABASE()
       AND table_name = 'message_reactions'`
  );

  if (reactionTableRows[0].total === 0) {
    await pool.query(
      `CREATE TABLE message_reactions (
         id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
         message_id BIGINT UNSIGNED NOT NULL,
         utilisateur_id BIGINT UNSIGNED NOT NULL,
         emoji VARCHAR(16) NOT NULL,
         created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
         CONSTRAINT fk_message_reactions_message FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
         CONSTRAINT fk_message_reactions_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE,
         CONSTRAINT uq_message_reaction_user UNIQUE (message_id, utilisateur_id)
       )`
    );
  }
}

async function ensureConversationSoftDeleteColumns() {
  const [conversationDeletedAtRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'conversations'
       AND column_name = 'deleted_at'`
  );

  if (conversationDeletedAtRows[0].total === 0) {
    await pool.query(
      `ALTER TABLE conversations
       ADD COLUMN deleted_at TIMESTAMP NULL AFTER updated_at`
    );
  }

  const [participantDeletedAtRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'conversation_participants'
       AND column_name = 'deleted_at'`
  );

  if (participantDeletedAtRows[0].total === 0) {
    await pool.query(
      `ALTER TABLE conversation_participants
       ADD COLUMN deleted_at TIMESTAMP NULL`
    );
  }
}

async function purgeDeletedConversations() {
  // Keep a 24h window in DB for admin last-resort access.
  await pool.query(
    `DELETE FROM conversations
     WHERE deleted_at IS NOT NULL
       AND deleted_at < (NOW() - INTERVAL 24 HOUR)`
  );
}

async function ensureDirectReviews() {
  const [rows] = await pool.query(
    `SELECT IS_NULLABLE AS is_nullable
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'avis'
       AND column_name = 'mission_id'`
  );

  if (rows.length > 0 && rows[0].is_nullable === 'NO') {
    await pool.query(
      `ALTER TABLE avis
       ADD INDEX idx_avis_mission_id (mission_id)`
    ).catch(() => {});

    await pool.query(
      `ALTER TABLE avis
       DROP INDEX uq_avis,
       MODIFY COLUMN mission_id BIGINT UNSIGNED NULL`
    );
  }
}

async function ensureClientNewsVisibility() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total, MAX(COLUMN_DEFAULT) AS column_default
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'client_profiles'
       AND column_name = 'visible_dans_actualites'`
  );

  if (rows[0].total > 0) {
    if (String(rows[0].column_default) !== '1') {
      await pool.query(
        `ALTER TABLE client_profiles
         MODIFY COLUMN visible_dans_actualites BOOLEAN NOT NULL DEFAULT TRUE`
      );
    }
    const [stats] = await pool.query('SELECT COUNT(*) AS total, SUM(CASE WHEN visible_dans_actualites THEN 1 ELSE 0 END) AS visible FROM client_profiles');
    if (Number(stats[0].total || 0) > 0 && Number(stats[0].visible || 0) === 0) {
      await pool.query('UPDATE client_profiles SET visible_dans_actualites = TRUE WHERE visible_dans_actualites = FALSE');
    }
    return;
  }

  await pool.query(
    `ALTER TABLE client_profiles
     ADD COLUMN visible_dans_actualites BOOLEAN NOT NULL DEFAULT TRUE AFTER entreprise`
  );
  await pool.query('UPDATE client_profiles SET visible_dans_actualites = TRUE');
}

async function ensureFreelanceNewsVisibility() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total, MAX(COLUMN_DEFAULT) AS column_default
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'freelance_profiles'
       AND column_name = 'visible_dans_actualites'`
  );

  if (rows[0].total > 0) {
    if (String(rows[0].column_default) !== '1') {
      await pool.query(
        `ALTER TABLE freelance_profiles
         MODIFY COLUMN visible_dans_actualites BOOLEAN NOT NULL DEFAULT TRUE`
      );
    }
    const [stats] = await pool.query('SELECT COUNT(*) AS total, SUM(CASE WHEN visible_dans_actualites THEN 1 ELSE 0 END) AS visible FROM freelance_profiles');
    if (Number(stats[0].total || 0) > 0 && Number(stats[0].visible || 0) === 0) {
      await pool.query('UPDATE freelance_profiles SET visible_dans_actualites = TRUE WHERE visible_dans_actualites = FALSE');
    }
    return;
  }

  await pool.query(
    `ALTER TABLE freelance_profiles
     ADD COLUMN visible_dans_actualites BOOLEAN NOT NULL DEFAULT TRUE AFTER description`
  );
  await pool.query('UPDATE freelance_profiles SET visible_dans_actualites = TRUE');
}

async function ensureMissionNewsVisibility() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total, MAX(COLUMN_DEFAULT) AS column_default
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'missions'
       AND column_name = 'visible_dans_actualites'`
  );

  if (rows[0].total > 0) {
    if (String(rows[0].column_default) !== '1') {
      await pool.query(
        `ALTER TABLE missions
         MODIFY COLUMN visible_dans_actualites BOOLEAN NOT NULL DEFAULT TRUE`
      );
    }
    const [stats] = await pool.query('SELECT COUNT(*) AS total, SUM(CASE WHEN visible_dans_actualites THEN 1 ELSE 0 END) AS visible FROM missions');
    if (Number(stats[0].total || 0) > 0 && Number(stats[0].visible || 0) === 0) {
      await pool.query('UPDATE missions SET visible_dans_actualites = TRUE WHERE visible_dans_actualites = FALSE');
    }
    return;
  }

  await pool.query(
    `ALTER TABLE missions
     ADD COLUMN visible_dans_actualites BOOLEAN NOT NULL DEFAULT TRUE AFTER description`
  );
  await pool.query('UPDATE missions SET visible_dans_actualites = TRUE');
}

async function ensureFollowsTable() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.tables
     WHERE table_schema = DATABASE()
       AND table_name = 'follows'`
  );

  if (rows[0].total > 0) return;

  await pool.query(
    `CREATE TABLE follows (
       id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
       follower_id BIGINT UNSIGNED NOT NULL,
       target_user_id BIGINT UNSIGNED NOT NULL,
       created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
       CONSTRAINT fk_follows_follower FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
       CONSTRAINT fk_follows_target FOREIGN KEY (target_user_id) REFERENCES users(id) ON DELETE CASCADE,
       CONSTRAINT uq_follows_pair UNIQUE (follower_id, target_user_id)
     )`
  );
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

export async function bootstrapDatabase() {
  await ensureSchema();
  await ensureConversationReadTracking();
  await ensureMessageRealtimeColumns();
  await ensureFollowsTable();
  await ensureConversationSoftDeleteColumns();
  await ensureDirectReviews();
  await ensureClientNewsVisibility();
  await ensureFreelanceNewsVisibility();
  await ensureMissionNewsVisibility();
  await ensurePrimaryAdmin();
  await purgeDeletedConversations();
}
