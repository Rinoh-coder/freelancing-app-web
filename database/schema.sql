-- Création de la base de données
CREATE DATABASE IF NOT EXISTS bridge_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bridge_db;

-- Tables de base
CREATE TABLE roles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  label VARCHAR(100) NOT NULL
);

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NULL,
  telephone VARCHAR(30) NULL,
  date_naissance DATE NULL,
  photo_profil_url MEDIUMTEXT NULL,
  bio TEXT NULL,
  statut_compte ENUM('actif', 'suspendu', 'archive') NOT NULL DEFAULT 'actif',
  archived_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE user_roles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id BIGINT UNSIGNED NOT NULL,
  role_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_roles_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  CONSTRAINT uq_user_roles UNIQUE (utilisateur_id, role_id)
);

CREATE TABLE follows (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  follower_id BIGINT UNSIGNED NOT NULL,
  target_user_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_follows_follower FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_follows_target FOREIGN KEY (target_user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uq_follows_pair UNIQUE (follower_id, target_user_id)
);

-- Profils
CREATE TABLE client_profiles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id BIGINT UNSIGNED NOT NULL UNIQUE,
  nom_affichage VARCHAR(150) NULL,
  entreprise VARCHAR(150) NULL,
  visible_dans_actualites BOOLEAN NOT NULL DEFAULT TRUE,
  adresse_facturation TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_client_profiles_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE freelance_profiles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id BIGINT UNSIGNED NOT NULL UNIQUE,
  titre_professionnel VARCHAR(150) NULL,
  description TEXT NOT NULL,
  site_web VARCHAR(255) NULL,
  visible_dans_actualites BOOLEAN NOT NULL DEFAULT TRUE,
  tarif_horaire_min DECIMAL(10,2) NULL,
  tarif_journalier_min DECIMAL(10,2) NULL,
  tarif_projet_min DECIMAL(10,2) NULL,
  tarif_type ENUM('heure', 'jour', 'projet') NOT NULL DEFAULT 'heure',
  disponibilite ENUM('disponible', 'occupe') NOT NULL DEFAULT 'disponible',
  note_moyenne DECIMAL(3,2) NOT NULL DEFAULT 0.00,
  total_avis INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_freelance_profiles_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_freelance_rate CHECK (tarif_horaire_min IS NOT NULL OR tarif_journalier_min IS NOT NULL OR tarif_projet_min IS NOT NULL)
);

-- Domaines et compétences
CREATE TABLE domaines (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(120) NOT NULL UNIQUE
);

CREATE TABLE freelance_domaines (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  freelance_id BIGINT UNSIGNED NOT NULL,
  domaine_id BIGINT UNSIGNED NOT NULL,
  CONSTRAINT fk_freelance_domaines_profile FOREIGN KEY (freelance_id) REFERENCES freelance_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_freelance_domaines_domaine FOREIGN KEY (domaine_id) REFERENCES domaines(id) ON DELETE CASCADE,
  CONSTRAINT uq_freelance_domaine UNIQUE (freelance_id, domaine_id)
);

CREATE TABLE competences (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(120) NOT NULL UNIQUE
);

CREATE TABLE freelance_competences (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  freelance_id BIGINT UNSIGNED NOT NULL,
  competence_id BIGINT UNSIGNED NOT NULL,
  niveau VARCHAR(50) NULL,
  CONSTRAINT fk_freelance_comp_profile FOREIGN KEY (freelance_id) REFERENCES freelance_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_freelance_comp_skill FOREIGN KEY (competence_id) REFERENCES competences(id) ON DELETE CASCADE,
  CONSTRAINT uq_freelance_competence UNIQUE (freelance_id, competence_id)
);

-- Localisations
CREATE TABLE user_locations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id BIGINT UNSIGNED NOT NULL UNIQUE,
  adresse VARCHAR(255) NULL,
  ville VARCHAR(100) NULL,
  code_postal VARCHAR(20) NULL,
  pays VARCHAR(100) NULL DEFAULT 'Madagascar',
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  ville_publique BOOLEAN NOT NULL DEFAULT FALSE,
  adresse_publique BOOLEAN NOT NULL DEFAULT FALSE,
  map_visible BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_locations_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Portfolio
CREATE TABLE portfolio_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  freelance_id BIGINT UNSIGNED NOT NULL,
  type_item ENUM('image', 'video', 'lien', 'mix') NOT NULL DEFAULT 'mix',
  titre VARCHAR(150) NOT NULL,
  type_projet VARCHAR(100) NULL,
  domaine VARCHAR(120) NULL,
  periode VARCHAR(120) NULL,
  contexte TEXT NULL,
  mission_detail TEXT NULL,
  solution_apportee TEXT NULL,
  realisation_concrete TEXT NULL,
  resultats_impact TEXT NULL,
  outils_competences TEXT NULL,
  difficultes_solutions TEXT NULL,
  preuves_visuelles TEXT NULL,
  lien_externe VARCHAR(255) NULL,
  role_precis TEXT NULL,
  description TEXT NULL,
  image_url VARCHAR(255) NULL,
  video_url VARCHAR(255) NULL,
  media_url VARCHAR(255) NULL,
  external_url VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_portfolio_profile FOREIGN KEY (freelance_id) REFERENCES freelance_profiles(id) ON DELETE CASCADE
);

CREATE TABLE portfolio_reactions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  portfolio_item_id BIGINT UNSIGNED NOT NULL,
  utilisateur_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_portfolio_reactions_item FOREIGN KEY (portfolio_item_id) REFERENCES portfolio_items(id) ON DELETE CASCADE,
  CONSTRAINT fk_portfolio_reactions_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uq_portfolio_reaction_user UNIQUE (portfolio_item_id, utilisateur_id)
);

-- Fichiers
CREATE TABLE fichiers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id BIGINT UNSIGNED NOT NULL,
  nom_original VARCHAR(255) NOT NULL,
  chemin_stockage VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  taille_octets BIGINT UNSIGNED NOT NULL,
  checksum_sha256 VARCHAR(64) NULL,
  contexte_type VARCHAR(50) NOT NULL,
  contexte_id BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_fichiers_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Missions
CREATE TABLE missions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  auteur_id BIGINT UNSIGNED NOT NULL,
  titre VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  visible_dans_actualites BOOLEAN NOT NULL DEFAULT TRUE,
  budget_min DECIMAL(10,2) NULL,
  budget_max DECIMAL(10,2) NULL,
  devise VARCHAR(10) NOT NULL DEFAULT 'MGA',
  delai_estime VARCHAR(100) NULL,
  ville VARCHAR(100) NULL,
  code_postal VARCHAR(20) NULL,
  pays VARCHAR(100) NULL DEFAULT 'Madagascar',
  statut ENUM('brouillon', 'ouverte', 'en_cours', 'terminee', 'annulee') NOT NULL DEFAULT 'ouverte',
  date_publication TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  date_debut_prevue DATE NULL,
  date_fin_prevue DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_missions_author FOREIGN KEY (auteur_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE mission_domaines (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  mission_id BIGINT UNSIGNED NOT NULL,
  domaine_id BIGINT UNSIGNED NOT NULL,
  CONSTRAINT fk_mission_domaines_mission FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE,
  CONSTRAINT fk_mission_domaines_domaine FOREIGN KEY (domaine_id) REFERENCES domaines(id) ON DELETE CASCADE,
  CONSTRAINT uq_mission_domaine UNIQUE (mission_id, domaine_id)
);

CREATE TABLE mission_fichiers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  mission_id BIGINT UNSIGNED NOT NULL,
  fichier_id BIGINT UNSIGNED NOT NULL,
  CONSTRAINT fk_mission_files_mission FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE,
  CONSTRAINT fk_mission_files_file FOREIGN KEY (fichier_id) REFERENCES fichiers(id) ON DELETE CASCADE,
  CONSTRAINT uq_mission_fichier UNIQUE (mission_id, fichier_id)
);

CREATE TABLE candidatures (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  mission_id BIGINT UNSIGNED NOT NULL,
  freelance_id BIGINT UNSIGNED NOT NULL,
  message TEXT NULL,
  montant_propose DECIMAL(10,2) NULL,
  devise VARCHAR(10) NOT NULL DEFAULT 'MGA',
  statut ENUM('envoyee', 'retenue', 'refusee') NOT NULL DEFAULT 'envoyee',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_candidatures_mission FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE,
  CONSTRAINT fk_candidatures_user FOREIGN KEY (freelance_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uq_candidature UNIQUE (mission_id, freelance_id)
);

CREATE TABLE mission_participants (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  mission_id BIGINT UNSIGNED NOT NULL,
  utilisateur_id BIGINT UNSIGNED NOT NULL,
  role_dans_mission ENUM('client', 'freelance', 'admin') NOT NULL,
  statut_participation ENUM('invite', 'actif', 'retire') NOT NULL DEFAULT 'actif',
  joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_mission_participants_mission FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE,
  CONSTRAINT fk_mission_participants_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uq_mission_participant UNIQUE (mission_id, utilisateur_id)
);

-- Conversations et messages
CREATE TABLE conversations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type_conversation ENUM('directe', 'groupe', 'mission') NOT NULL,
  mission_id BIGINT UNSIGNED NULL,
  creee_par BIGINT UNSIGNED NOT NULL,
  titre VARCHAR(150) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  blocked_at TIMESTAMP NULL,
  hidden_at TIMESTAMP NULL,
  CONSTRAINT fk_conversations_mission FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE SET NULL,
  CONSTRAINT fk_conversations_creator FOREIGN KEY (creee_par) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE messages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT UNSIGNED NOT NULL,
  expediteur_id BIGINT UNSIGNED NOT NULL,
  contenu TEXT NOT NULL,
  type_message ENUM('texte', 'fichier', 'systeme') NOT NULL DEFAULT 'texte',
  reponse_a_message_id BIGINT UNSIGNED NULL,
  deleted_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_messages_conversation FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  CONSTRAINT fk_messages_sender FOREIGN KEY (expediteur_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_messages_reply FOREIGN KEY (reponse_a_message_id) REFERENCES messages(id) ON DELETE SET NULL
);

CREATE TABLE conversation_participants (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT UNSIGNED NOT NULL,
  utilisateur_id BIGINT UNSIGNED NOT NULL,
  role_participant VARCHAR(50) NULL,
  joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  invited_by BIGINT UNSIGNED NULL,
  last_read_message_id BIGINT UNSIGNED NULL,
  deleted_at TIMESTAMP NULL,
  CONSTRAINT fk_conv_part_conversation FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  CONSTRAINT fk_conv_part_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_conv_part_invited_by FOREIGN KEY (invited_by) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_conv_part_last_read_message FOREIGN KEY (last_read_message_id) REFERENCES messages(id) ON DELETE SET NULL,
  CONSTRAINT uq_conversation_user UNIQUE (conversation_id, utilisateur_id)
);

CREATE TABLE message_fichiers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  message_id BIGINT UNSIGNED NOT NULL,
  fichier_id BIGINT UNSIGNED NOT NULL,
  CONSTRAINT fk_message_files_message FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
  CONSTRAINT fk_message_files_file FOREIGN KEY (fichier_id) REFERENCES fichiers(id) ON DELETE CASCADE,
  CONSTRAINT uq_message_fichier UNIQUE (message_id, fichier_id)
);

CREATE TABLE message_reactions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  message_id BIGINT UNSIGNED NOT NULL,
  utilisateur_id BIGINT UNSIGNED NOT NULL,
  emoji VARCHAR(16) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_message_reactions_message FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
  CONSTRAINT fk_message_reactions_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uq_message_reaction_user UNIQUE (message_id, utilisateur_id)
);

-- Avis
CREATE TABLE avis (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  mission_id BIGINT UNSIGNED NULL,
  auteur_id BIGINT UNSIGNED NOT NULL,
  cible_id BIGINT UNSIGNED NOT NULL,
  note TINYINT UNSIGNED NOT NULL,
  commentaire TEXT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  modifie_le TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_avis_mission FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE,
  CONSTRAINT fk_avis_auteur FOREIGN KEY (auteur_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_avis_cible FOREIGN KEY (cible_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_avis_mission_id (mission_id),
  CONSTRAINT chk_avis_note CHECK (note BETWEEN 1 AND 5)
);

-- Paiements
CREATE TABLE paiements (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  mission_id BIGINT UNSIGNED NOT NULL,
  payeur_id BIGINT UNSIGNED NOT NULL,
  beneficiaire_id BIGINT UNSIGNED NOT NULL,
  montant DECIMAL(10,2) NOT NULL,
  devise VARCHAR(10) NOT NULL DEFAULT 'MGA',
  methode VARCHAR(50) NOT NULL,
  statut ENUM('en_attente', 'complete', 'echoue', 'rembourse') NOT NULL DEFAULT 'en_attente',
  reference_externe VARCHAR(150) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_paiements_mission FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE,
  CONSTRAINT fk_paiements_payeur FOREIGN KEY (payeur_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_paiements_beneficiaire FOREIGN KEY (beneficiaire_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE wallets (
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
);

CREATE TABLE wallet_transactions (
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
);

CREATE TABLE mission_proposals (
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
);

-- Actualités
CREATE TABLE actualites (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  auteur_admin_id BIGINT UNSIGNED NOT NULL,
  titre VARCHAR(150) NOT NULL,
  contenu TEXT NOT NULL,
  statut ENUM('brouillon', 'publiee', 'archivee') NOT NULL DEFAULT 'brouillon',
  published_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_actualites_admin FOREIGN KEY (auteur_admin_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Signalements
CREATE TABLE signalements (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  auteur_id BIGINT UNSIGNED NOT NULL,
  cible_type VARCHAR(50) NOT NULL,
  cible_id BIGINT UNSIGNED NOT NULL,
  raison VARCHAR(150) NOT NULL,
  description TEXT NULL,
  statut ENUM('ouvert', 'traite') NOT NULL DEFAULT 'ouvert',
  traite_par_admin_id BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_signalements_auteur FOREIGN KEY (auteur_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_signalements_admin FOREIGN KEY (traite_par_admin_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Logs
CREATE TABLE logs_activite (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id BIGINT UNSIGNED NULL,
  action VARCHAR(100) NOT NULL,
  cible_type VARCHAR(50) NULL,
  cible_id BIGINT UNSIGNED NULL,
  adresse_ip VARCHAR(45) NULL,
  user_agent TEXT NULL,
  metadata_json JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_logs_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Sécurité
CREATE TABLE admin_2fa (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id BIGINT UNSIGNED NOT NULL UNIQUE,
  secret_chiffre VARCHAR(255) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT FALSE,
  last_verified_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_admin_2fa_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE tokens_reinitialisation (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id BIGINT UNSIGNED NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  expire_at TIMESTAMP NOT NULL,
  utilise_le TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reset_tokens_user FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE refresh_tokens (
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
);

-- Insertion des rôles
INSERT INTO roles (code, label)
VALUES
  ('admin', 'Administrateur'),
  ('client', 'Client'),
  ('freelance', 'Freelance')
ON DUPLICATE KEY UPDATE label = VALUES(label);