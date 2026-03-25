import { pool } from '../config/db.js';
import { badRequest, notFound } from '../utils/errors.js';

export async function getUserRoles(userId) {
  const [rows] = await pool.query(
    `SELECT r.code
     FROM user_roles ur
     INNER JOIN roles r ON r.id = ur.role_id
     WHERE ur.utilisateur_id = ?
     ORDER BY r.code`,
    [userId]
  );

  return rows.map((row) => row.code);
}

async function getFreelanceProfile(userId) {
  const [rows] = await pool.query(
    `SELECT id, titre_professionnel, description, visible_dans_actualites, tarif_horaire_min, tarif_journalier_min, disponibilite, note_moyenne, total_avis
     FROM freelance_profiles
     WHERE utilisateur_id = ?`,
    [userId]
  );

  if (rows.length === 0) return null;

  const profile = rows[0];

  const [domainRows] = await pool.query(
    `SELECT d.nom
     FROM freelance_domaines fd
     INNER JOIN domaines d ON d.id = fd.domaine_id
     WHERE fd.freelance_id = ?`,
    [profile.id]
  );

  const [skillRows] = await pool.query(
    `SELECT c.nom
     FROM freelance_competences fc
     INNER JOIN competences c ON c.id = fc.competence_id
     WHERE fc.freelance_id = ?`,
    [profile.id]
  );

  const [portfolioRows] = await pool.query(
    `SELECT id, type_item, titre, description, media_url, external_url
     FROM portfolio_items
     WHERE freelance_id = ?
     ORDER BY created_at DESC`,
    [profile.id]
  );

  return {
    id: profile.id,
    titre_professionnel: profile.titre_professionnel,
    description: profile.description,
    visible_dans_actualites: Boolean(profile.visible_dans_actualites),
    tarif_horaire_min: Number(profile.tarif_horaire_min || 0),
    tarif_journalier_min: Number(profile.tarif_journalier_min || 0),
    disponibilite: profile.disponibilite,
    note_moyenne: Number(profile.note_moyenne || 0),
    total_avis: Number(profile.total_avis || 0),
    domaines: domainRows.map((row) => row.nom),
    competences: skillRows.map((row) => row.nom),
    portfolio: portfolioRows,
  };
}

async function getClientProfile(userId) {
  const [rows] = await pool.query(
    `SELECT id, nom_affichage, entreprise, visible_dans_actualites
     FROM client_profiles
     WHERE utilisateur_id = ?`,
    [userId]
  );

  if (rows.length === 0) return null;

  return {
    id: rows[0].id,
    nom_affichage: rows[0].nom_affichage,
    entreprise: rows[0].entreprise,
    visible_dans_actualites: Boolean(rows[0].visible_dans_actualites),
  };
}

export async function getUserById(userId) {
  const [rows] = await pool.query(
    `SELECT u.id, u.email, u.nom, u.prenom, u.telephone, u.bio, u.statut_compte, u.date_naissance, u.photo_profil_url,
            ul.ville, ul.adresse, ul.code_postal, ul.pays, ul.ville_publique, ul.adresse_publique, ul.map_visible, ul.latitude, ul.longitude
     FROM users u
     LEFT JOIN user_locations ul ON ul.utilisateur_id = u.id
     WHERE u.id = ?`,
    [userId]
  );

  if (rows.length === 0) throw notFound('User not found');

  const user = rows[0];
  const roles = await getUserRoles(userId);
  const freelanceProfile = await getFreelanceProfile(userId);
  const clientProfile = await getClientProfile(userId);

  return {
    id: user.id,
    email: user.email,
    nom: user.nom,
    prenom: user.prenom,
    telephone: user.telephone,
    bio: user.bio,
    date_naissance: user.date_naissance,
    photo_profil_url: user.photo_profil_url,
    roles,
    accountStatus: user.statut_compte,
    admin2faEnabled: roles.includes('admin'),
    location: {
      ville: user.ville || '',
      adresse: user.adresse || '',
      code_postal: user.code_postal || '',
      pays: user.pays || 'Madagascar',
      ville_publique: Boolean(user.ville_publique),
      adresse_publique: Boolean(user.adresse_publique),
      map_visible: Boolean(user.map_visible),
      latitude: user.latitude,
      longitude: user.longitude,
    },
    clientProfile,
    freelanceProfile,
  };
}

export async function ensureRole(userId, code) {
  const [roleRows] = await pool.query('SELECT id FROM roles WHERE code = ?', [code]);
  if (roleRows.length === 0) throw badRequest('Role not found');

  await pool.query(
    `INSERT IGNORE INTO user_roles (utilisateur_id, role_id)
     VALUES (?, ?)`,
    [userId, roleRows[0].id]
  );

  if (code === 'freelance') {
    await pool.query(
      `INSERT IGNORE INTO freelance_profiles (utilisateur_id, titre_professionnel, description, tarif_horaire_min, tarif_journalier_min, disponibilite)
       VALUES (?, 'Freelance', 'Nouveau profil freelance a completer.', 0, 0, 'a definir')`,
      [userId]
    );
  }
}
