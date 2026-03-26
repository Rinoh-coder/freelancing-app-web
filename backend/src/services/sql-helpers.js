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

async function getFreelanceProfile(userId, viewerUserId = null) {
  const [rows] = await pool.query(
    `SELECT fp.id, fp.titre_professionnel, fp.description, fp.site_web, fp.visible_dans_actualites, fp.tarif_horaire_min, fp.tarif_journalier_min, fp.tarif_projet_min, fp.tarif_type, fp.disponibilite, fp.note_moyenne, fp.total_avis, u.created_at AS user_created_at
     FROM freelance_profiles fp
     INNER JOIN users u ON u.id = fp.utilisateur_id
     WHERE fp.utilisateur_id = ?`,
    [userId]
  );

  if (rows.length === 0) return null;

  const profile = rows[0];

  const [
    [domainRows],
    [skillRows],
    [portfolioRows],
    [followersRows],
    [followingRows],
    [conversationRows],
    [completedRows],
    [reviewStatsRows],
  ] = await Promise.all([
    pool.query(
      `SELECT d.nom
       FROM freelance_domaines fd
       INNER JOIN domaines d ON d.id = fd.domaine_id
       WHERE fd.freelance_id = ?`,
      [profile.id]
    ),
    pool.query(
      `SELECT c.nom
       FROM freelance_competences fc
       INNER JOIN competences c ON c.id = fc.competence_id
       WHERE fc.freelance_id = ?`,
      [profile.id]
    ),
    pool.query(
      `SELECT id, type_item, titre, type_projet, domaine, periode, contexte, mission_detail, solution_apportee, realisation_concrete, resultats_impact, outils_competences, difficultes_solutions, preuves_visuelles, lien_externe, role_precis, description, image_url, video_url, media_url, external_url, created_at, updated_at
       FROM portfolio_items
       WHERE freelance_id = ?
       ORDER BY created_at DESC`,
      [profile.id]
    ),
    pool.query('SELECT COUNT(*) AS total FROM follows WHERE target_user_id = ?', [userId]),
    pool.query('SELECT COUNT(*) AS total FROM follows WHERE follower_id = ?', [userId]),
    pool.query(
      `SELECT COUNT(DISTINCT c.id) AS total
       FROM conversations c
       INNER JOIN conversation_participants cp ON cp.conversation_id = c.id
       WHERE cp.utilisateur_id = ?
         AND cp.deleted_at IS NULL
         AND c.deleted_at IS NULL`,
      [userId]
    ),
    pool.query(
      `SELECT COUNT(DISTINCT mp.mission_id) AS total
       FROM mission_participants mp
       INNER JOIN missions m ON m.id = mp.mission_id
       WHERE mp.utilisateur_id = ? AND mp.statut_participation = 'actif' AND m.statut = 'terminee'`,
      [userId]
    ),
    pool.query(
      `SELECT COALESCE(AVG(note), 0) AS average_note, COUNT(*) AS total_reviews
       FROM avis
       WHERE cible_id = ?`,
      [userId]
    ),
  ]);

  const portfolioIds = portfolioRows.map((row) => Number(row.id)).filter((id) => Number.isFinite(id));
  const portfolioReactionRows = portfolioIds.length > 0
    ? await pool.query(
        viewerUserId !== null && viewerUserId !== undefined
          ? `SELECT portfolio_item_id, COUNT(*) AS total, MAX(CASE WHEN utilisateur_id = ? THEN 1 ELSE 0 END) AS by_viewer
             FROM portfolio_reactions
             WHERE portfolio_item_id IN (${portfolioIds.map(() => '?').join(', ')})
             GROUP BY portfolio_item_id`
          : `SELECT portfolio_item_id, COUNT(*) AS total
             FROM portfolio_reactions
             WHERE portfolio_item_id IN (${portfolioIds.map(() => '?').join(', ')})
             GROUP BY portfolio_item_id`,
        viewerUserId !== null && viewerUserId !== undefined ? [viewerUserId, ...portfolioIds] : portfolioIds
      )
    : [[], []];

  const portfolioReactionMap = new Map(
    (portfolioReactionRows[0] || []).map((row) => [
      Number(row.portfolio_item_id),
      {
        total: Number(row.total || 0),
        byViewer: Number(row.by_viewer || 0) > 0,
      },
    ])
  );

  const followersTotal = Number(followersRows[0]?.total || 0);
  const followingTotal = Number(followingRows[0]?.total || 0);
  const conversationTotal = Number(conversationRows[0]?.total || 0);
  const completedMissions = Number(completedRows[0]?.total || 0);
  const reviewAverage = Number(reviewStatsRows[0]?.average_note || 0);
  const reviewCount = Number(reviewStatsRows[0]?.total_reviews || 0);
  const accountCreatedAt = rows[0]?.user_created_at ? new Date(rows[0].user_created_at) : null;
  const accountAgeMonths = accountCreatedAt && !Number.isNaN(accountCreatedAt.getTime())
    ? Math.max(0, (Date.now() - accountCreatedAt.getTime()) / (1000 * 60 * 60 * 24 * 30.44))
    : 0;

  const networkPoints = followersTotal * 2 + followingTotal * 0.5;
  const conversationPoints = conversationTotal * 1.5;
  const growthPoints = 0;
  const qualityPoints = reviewAverage * 10 + reviewCount * 2;
  const activityPoints = completedMissions * 5;
  const tenurePoints = Math.min(accountAgeMonths, 60) * 0.2;
  const engagementScore = Math.round(networkPoints + conversationPoints + growthPoints + qualityPoints + activityPoints + tenurePoints);

  return {
    id: profile.id,
    titre_professionnel: profile.titre_professionnel,
    description: profile.description,
    site_web: profile.site_web,
    visible_dans_actualites: Boolean(profile.visible_dans_actualites),
    tarif_horaire_min: Number(profile.tarif_horaire_min || 0),
    tarif_journalier_min: Number(profile.tarif_journalier_min || 0),
    tarif_projet_min: Number(profile.tarif_projet_min || 0),
    tarif_type: profile.tarif_type || 'heure',
    disponibilite: String(profile.disponibilite || 'disponible').toLowerCase() === 'occupe' ? 'occupe' : 'disponible',
    note_moyenne: Number(profile.note_moyenne || 0),
    total_avis: Number(profile.total_avis || 0),
    engagement_score: engagementScore,
    domaines: domainRows.map((row) => row.nom),
    competences: skillRows.map((row) => row.nom),
    portfolio: portfolioRows.map((item) => {
      const reaction = portfolioReactionMap.get(Number(item.id)) || { total: 0, byViewer: false };
      return {
        ...item,
        likes_count: reaction.total,
        liked_by_me: viewerUserId !== null && viewerUserId !== undefined ? reaction.byViewer : false,
      };
    }),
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

export async function getUserById(userId, viewerUserId = null) {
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
  const freelanceProfile = await getFreelanceProfile(userId, viewerUserId);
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
      `INSERT IGNORE INTO freelance_profiles (utilisateur_id, titre_professionnel, description, tarif_horaire_min, tarif_journalier_min, tarif_projet_min, tarif_type, disponibilite)
       VALUES (?, 'Freelance', 'Nouveau profil freelance a completer.', 0, 0, 0, 'heure', 'disponible')`,
      [userId]
    );
  }
}
