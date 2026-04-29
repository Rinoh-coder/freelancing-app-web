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

async function ensurePortfolioReactionsTable() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.tables
     WHERE table_schema = DATABASE()
       AND table_name = 'portfolio_reactions'`
  );

  if (rows[0].total > 0) {
    return;
  }

  await pool.query(
    `CREATE TABLE portfolio_reactions (
       id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
       portfolio_item_id BIGINT UNSIGNED NOT NULL,
       utilisateur_id BIGINT UNSIGNED NOT NULL,
       created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
       CONSTRAINT fk_portfolio_reactions_item FOREIGN KEY (portfolio_item_id) REFERENCES portfolio_items(id) ON DELETE CASCADE,
       CONSTRAINT fk_portfolio_reactions_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE,
       CONSTRAINT uq_portfolio_reaction_user UNIQUE (portfolio_item_id, utilisateur_id)
     )`
  );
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

  const [conversationBlockedAtRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'conversations'
       AND column_name = 'blocked_at'`
  );

  if (conversationBlockedAtRows[0].total === 0) {
    await pool.query(
      `ALTER TABLE conversations
       ADD COLUMN blocked_at TIMESTAMP NULL AFTER deleted_at`
    );
  }

  const [conversationHiddenAtRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'conversations'
       AND column_name = 'hidden_at'`
  );

  if (conversationHiddenAtRows[0].total === 0) {
    await pool.query(
      `ALTER TABLE conversations
       ADD COLUMN hidden_at TIMESTAMP NULL AFTER blocked_at`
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

  const [anonymousRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'avis'
       AND column_name = 'is_anonymous'`
  );

  if (Number(anonymousRows[0]?.total || 0) === 0) {
    await pool.query(
      `ALTER TABLE avis
       ADD COLUMN is_anonymous BOOLEAN NOT NULL DEFAULT FALSE AFTER commentaire`
    );
  } else {
    await pool.query(
      `ALTER TABLE avis
       MODIFY COLUMN is_anonymous BOOLEAN NOT NULL DEFAULT FALSE`
    ).catch(() => {});
  }
}

async function purgeFreelanceAuthoredReviews() {
  const [rows] = await pool.query(
    `SELECT DISTINCT a.cible_id
     FROM avis a
     INNER JOIN user_roles ur ON ur.utilisateur_id = a.auteur_id
     INNER JOIN roles r ON r.id = ur.role_id
     WHERE r.code = 'freelance'`
  );

  if (rows.length === 0) {
    return;
  }

  await pool.query(
    `DELETE a
     FROM avis a
     INNER JOIN user_roles ur ON ur.utilisateur_id = a.auteur_id
     INNER JOIN roles r ON r.id = ur.role_id
     WHERE r.code = 'freelance'`
  );

  const targetIds = rows.map((row) => Number(row.cible_id)).filter((value) => Number.isFinite(value));
  for (const targetId of targetIds) {
    const [statsRows] = await pool.query(
      `SELECT COALESCE(AVG(note), 0) AS average_note, COUNT(*) AS total_reviews
       FROM avis
       WHERE cible_id = ?`,
      [targetId]
    );

    await pool.query(
      `UPDATE freelance_profiles
       SET note_moyenne = ?, total_avis = ?
       WHERE utilisateur_id = ?`,
      [Number(statsRows[0]?.average_note || 0), Number(statsRows[0]?.total_reviews || 0), targetId]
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

async function ensureFreelanceProfileExtras() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'freelance_profiles'
       AND column_name = 'site_web'`
  );

  if (rows[0].total === 0) {
    await pool.query(
      `ALTER TABLE freelance_profiles
       ADD COLUMN site_web VARCHAR(255) NULL AFTER description`
    );
  }

  const [projectRateRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'freelance_profiles'
       AND column_name = 'tarif_projet_min'`
  );

  if (projectRateRows[0].total === 0) {
    await pool.query(
      `ALTER TABLE freelance_profiles
       ADD COLUMN tarif_projet_min DECIMAL(10,2) NULL AFTER tarif_journalier_min`
    );
  }

  await pool.query(
    `UPDATE freelance_profiles
     SET tarif_projet_min = COALESCE(tarif_projet_min, tarif_horaire_min, tarif_journalier_min, 0)
     WHERE tarif_type = 'projet' AND tarif_projet_min IS NULL`
  );

  const [rateTypeRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'freelance_profiles'
       AND column_name = 'tarif_type'`
  );

  if (rateTypeRows[0].total === 0) {
    await pool.query(
      `ALTER TABLE freelance_profiles
       ADD COLUMN tarif_type ENUM('heure', 'jour', 'projet') NOT NULL DEFAULT 'heure' AFTER tarif_journalier_min`
    );
  }

  const [availabilityRows] = await pool.query(
    `SELECT COLUMN_TYPE
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'freelance_profiles'
       AND column_name = 'disponibilite'`
  );

  if (availabilityRows.length > 0) {
    await pool.query(
      `UPDATE freelance_profiles
       SET disponibilite = CASE
         WHEN LOWER(COALESCE(disponibilite, '')) = 'occupe' THEN 'occupe'
         ELSE 'disponible'
       END`
    );
    if (String(availabilityRows[0].COLUMN_TYPE || '').toLowerCase() !== "enum('disponible','occupe')") {
      await pool.query(
        `ALTER TABLE freelance_profiles
         MODIFY COLUMN disponibilite ENUM('disponible', 'occupe') NOT NULL DEFAULT 'disponible'`
      );
    }
  }

  await pool.query('ALTER TABLE freelance_profiles DROP CHECK chk_freelance_rate').catch(() => {});
  await pool.query(
    `ALTER TABLE freelance_profiles
     ADD CONSTRAINT chk_freelance_rate CHECK (
       tarif_horaire_min IS NOT NULL OR
       tarif_journalier_min IS NOT NULL OR
       tarif_projet_min IS NOT NULL
     )`
  ).catch(() => {});
}

async function ensureUserPhotoColumn() {
  const [rows] = await pool.query(
    `SELECT DATA_TYPE
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'users'
       AND column_name = 'photo_profil_url'`
  );

  if (rows.length === 0) {
    await pool.query(
      `ALTER TABLE users
       ADD COLUMN photo_profil_url MEDIUMTEXT NULL AFTER date_naissance`
    );
    return;
  }

  if (String(rows[0].DATA_TYPE).toLowerCase() !== 'mediumtext') {
    await pool.query(
      `ALTER TABLE users
       MODIFY COLUMN photo_profil_url MEDIUMTEXT NULL`
    );
  }
}

async function ensureUserArchiveColumns() {
  const [statusRows] = await pool.query(
    `SELECT COLUMN_TYPE
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'users'
       AND column_name = 'statut_compte'`
  );

  if (statusRows.length > 0 && String(statusRows[0].COLUMN_TYPE || '').toLowerCase() !== "enum('actif','suspendu','archive')") {
    await pool.query(
      `ALTER TABLE users
       MODIFY COLUMN statut_compte ENUM('actif', 'suspendu', 'archive') NOT NULL DEFAULT 'actif'`
    );
  }

  const [archivedRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'users'
       AND column_name = 'archived_at'`
  );

  if (archivedRows[0].total === 0) {
    await pool.query(
      `ALTER TABLE users
       ADD COLUMN archived_at TIMESTAMP NULL AFTER updated_at`
    );
  }
}

async function purgeArchivedUsers() {
  await pool.query(
    `DELETE FROM users
     WHERE statut_compte = 'archive'
       AND archived_at IS NOT NULL
       AND archived_at < (NOW() - INTERVAL 30 DAY)`
  );
}

async function ensureFileIntegrityColumn() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'fichiers'
       AND column_name = 'checksum_sha256'`
  );

  if (rows[0].total === 0) {
    await pool.query(
      `ALTER TABLE fichiers
       ADD COLUMN checksum_sha256 VARCHAR(64) NULL AFTER taille_octets`
    );
  }
}

async function ensurePortfolioColumns() {
  const columns = [
    ['type_projet', 'VARCHAR(100) NULL AFTER titre'],
    ['domaine', 'VARCHAR(120) NULL AFTER type_projet'],
    ['periode', 'VARCHAR(120) NULL AFTER domaine'],
    ['contexte', 'TEXT NULL AFTER periode'],
    ['mission_detail', 'TEXT NULL AFTER contexte'],
    ['solution_apportee', 'TEXT NULL AFTER mission_detail'],
    ['realisation_concrete', 'TEXT NULL AFTER solution_apportee'],
    ['resultats_impact', 'TEXT NULL AFTER realisation_concrete'],
    ['outils_competences', 'TEXT NULL AFTER resultats_impact'],
    ['difficultes_solutions', 'TEXT NULL AFTER outils_competences'],
    ['preuves_visuelles', 'TEXT NULL AFTER difficultes_solutions'],
    ['lien_externe', 'VARCHAR(255) NULL AFTER preuves_visuelles'],
    ['role_precis', 'TEXT NULL AFTER lien_externe'],
    ['image_url', 'VARCHAR(255) NULL AFTER description'],
    ['video_url', 'VARCHAR(255) NULL AFTER image_url'],
    ['updated_at', 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at'],
  ];

  for (const [columnName, definition] of columns) {
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM information_schema.columns
       WHERE table_schema = DATABASE()
         AND table_name = 'portfolio_items'
         AND column_name = ?`,
      [columnName]
    );

    if (Number(rows[0]?.total || 0) === 0) {
      await pool.query(`ALTER TABLE portfolio_items ADD COLUMN ${columnName} ${definition}`);
    }
  }

  await pool.query(
    `UPDATE portfolio_items
     SET
       image_url = COALESCE(image_url, CASE WHEN type_item = 'image' THEN media_url ELSE image_url END),
       video_url = COALESCE(video_url, CASE WHEN type_item = 'video' THEN media_url ELSE video_url END),
       media_url = COALESCE(media_url, image_url, video_url)`
  );

  await pool.query(
    `UPDATE portfolio_items
     SET updated_at = COALESCE(updated_at, created_at)`
  );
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

async function ensureRefreshTokensTable() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.tables
     WHERE table_schema = DATABASE()
       AND table_name = 'refresh_tokens'`
  );

  if (rows[0].total > 0) return;

  await pool.query(
    `CREATE TABLE refresh_tokens (
       id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
       utilisateur_id BIGINT UNSIGNED NOT NULL,
       token_hash VARCHAR(64) NOT NULL,
       user_agent VARCHAR(255) NULL,
       ip VARCHAR(45) NULL,
       expires_at TIMESTAMP NOT NULL,
       revoked_at TIMESTAMP NULL,
       created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
       CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE,
       INDEX idx_refresh_token_user (utilisateur_id),
       UNIQUE KEY uq_refresh_token_hash (token_hash)
     )`
  );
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

async function ensureWalletTables() {
  const [walletRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.tables
     WHERE table_schema = DATABASE()
       AND table_name = 'wallets'`
  );

  if (walletRows[0].total === 0) {
    await pool.query(
      `CREATE TABLE wallets (
         id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
         owner_type ENUM('user', 'platform') NOT NULL,
         owner_user_id BIGINT UNSIGNED NULL,
         label VARCHAR(150) NOT NULL,
         currency VARCHAR(10) NOT NULL DEFAULT 'MGA',
         balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
         created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
         updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
         CONSTRAINT fk_wallet_owner_user FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE,
         CONSTRAINT uq_wallet_owner UNIQUE (owner_type, owner_user_id)
       )`
    );
  }

  const [txRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.tables
     WHERE table_schema = DATABASE()
       AND table_name = 'wallet_transactions'`
  );

  if (txRows[0].total === 0) {
    await pool.query(
      `CREATE TABLE wallet_transactions (
         id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
         wallet_id BIGINT UNSIGNED NOT NULL,
         related_wallet_id BIGINT UNSIGNED NULL,
         transaction_type ENUM('topup', 'payment_out', 'payment_in', 'platform_fee') NOT NULL,
         amount DECIMAL(12,2) NOT NULL,
         method VARCHAR(50) NULL,
         status ENUM('pending', 'completed', 'failed') NOT NULL DEFAULT 'completed',
         payment_id BIGINT UNSIGNED NULL,
         receipt_number VARCHAR(64) NOT NULL,
         note VARCHAR(255) NULL,
         created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
         CONSTRAINT fk_wallet_tx_wallet FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
         CONSTRAINT fk_wallet_tx_related_wallet FOREIGN KEY (related_wallet_id) REFERENCES wallets(id) ON DELETE SET NULL,
         CONSTRAINT fk_wallet_tx_payment FOREIGN KEY (payment_id) REFERENCES paiements(id) ON DELETE SET NULL
       )`
    );
  }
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
}

async function ensureMissionProposalsTable() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM information_schema.tables
     WHERE table_schema = DATABASE()
       AND table_name = 'mission_proposals'`
  );

  if (rows[0].total > 0) return;

  await pool.query(
    `CREATE TABLE mission_proposals (
       id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
       conversation_id BIGINT UNSIGNED NOT NULL,
       client_id BIGINT UNSIGNED NOT NULL,
       freelance_id BIGINT UNSIGNED NOT NULL,
       titre VARCHAR(150) NOT NULL,
       description TEXT NOT NULL,
       budget DECIMAL(10,2) NOT NULL DEFAULT 0.00,
       pays VARCHAR(100) NOT NULL DEFAULT 'Madagascar',
       date_debut_prevue DATE NULL,
       date_fin_prevue DATE NULL,
       statut ENUM('en_attente', 'acceptee', 'refusee') NOT NULL DEFAULT 'en_attente',
       mission_id BIGINT UNSIGNED NULL,
       created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
       updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
       CONSTRAINT fk_mission_proposal_conversation FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
       CONSTRAINT fk_mission_proposal_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
       CONSTRAINT fk_mission_proposal_freelance FOREIGN KEY (freelance_id) REFERENCES users(id) ON DELETE CASCADE,
       CONSTRAINT fk_mission_proposal_mission FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE SET NULL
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
  await ensureWalletTables();
  await ensureConversationReadTracking();
  await ensureMessageRealtimeColumns();
  await ensureFollowsTable();
  await ensureConversationSoftDeleteColumns();
  await ensureDirectReviews();
  await ensureClientNewsVisibility();
  await ensureFreelanceNewsVisibility();
  await ensureFreelanceProfileExtras();
  await ensurePortfolioReactionsTable();
  await ensurePortfolioColumns();
  await ensureUserPhotoColumn();
  await ensureUserArchiveColumns();
  await ensureFileIntegrityColumn();
  await ensureMissionNewsVisibility();
  await ensureRefreshTokensTable();
  await ensurePrimaryAdmin();
  await ensureDefaultWallets();
  await ensureMissionProposalsTable();
  await purgeFreelanceAuthoredReviews();
  await purgeDeletedConversations();
  await purgeArchivedUsers();
}
