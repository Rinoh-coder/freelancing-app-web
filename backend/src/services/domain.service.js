import { pool } from '../config/db.js';
import { badRequest, notFound } from '../utils/errors.js';
import { ensureRole, getUserById, getUserRoles } from './sql-helpers.js';

function slugify(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getFreelanceRateValue(profile, requestedType = profile?.tarif_type || 'heure') {
  const type = String(requestedType || 'heure').toLowerCase();
  if (type === 'jour') return Number(profile?.tarif_journalier_min || 0);
  if (type === 'projet') return Number(profile?.tarif_projet_min || 0);
  return Number(profile?.tarif_horaire_min || 0);
}

function getDashboardPeriodBounds(period) {
  const normalized = ['day', 'week', 'month', 'quarter'].includes(period) ? period : 'month';
  const end = new Date();
  const start = new Date(end);

  if (normalized === 'day') {
    start.setDate(start.getDate() - 1);
  } else if (normalized === 'week') {
    start.setDate(start.getDate() - 7);
  } else if (normalized === 'quarter') {
    start.setDate(start.getDate() - 90);
  } else {
    start.setDate(start.getDate() - 30);
  }

  start.setHours(0, 0, 0, 0);
  return { period: normalized, start, end };
}

export const userService = {
  getCurrentUser: async (userId) => getUserById(userId, userId),

  async updateCurrentUser(userId, payload) {
    await pool.query(
      `UPDATE users
       SET nom = COALESCE(?, nom),
           prenom = COALESCE(?, prenom),
           telephone = COALESCE(?, telephone),
           bio = COALESCE(?, bio),
           photo_profil_url = COALESCE(?, photo_profil_url)
       WHERE id = ?`,
      [
        payload.nom ?? null,
        payload.prenom ?? null,
        payload.telephone ?? null,
        payload.bio ?? null,
        payload.photo_profil_url ?? null,
        userId,
      ]
    );

    return getUserById(userId, userId);
  },

  async addRole(userId, role) {
    if (!['client', 'freelance'].includes(role)) throw badRequest('Unsupported role');
    const existing = await getUserRoles(userId);
    if (existing.length > 0) {
      throw badRequest('Chaque compte a un seul type (client ou freelance). Utilisez le compte correspondant.');
    }
    await ensureRole(userId, role);
    return getUserById(userId, userId);
  },

  async listMyFollows(userId) {
    const [rows] = await pool.query(
      `SELECT target_user_id
       FROM follows
       WHERE follower_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    const freelancers = [];
    const clients = [];

    for (const row of rows) {
      const target = await getUserById(Number(row.target_user_id));
      const roles = target.roles || [];

      if (roles.includes('freelance') && target.freelanceProfile) {
        freelancers.push({
          id: target.id,
          nom: target.nom,
          prenom: target.prenom,
          photo_profil_url: target.photo_profil_url,
          titre_professionnel: target.freelanceProfile.titre_professionnel,
          description: target.freelanceProfile.description,
          domaines: target.freelanceProfile.domaines || [],
          competences: target.freelanceProfile.competences || [],
          note_moyenne: target.freelanceProfile.note_moyenne || 0,
          engagement_score: target.freelanceProfile.engagement_score || 0,
          tarif_horaire_min: target.freelanceProfile.tarif_horaire_min ?? null,
          tarif_journalier_min: target.freelanceProfile.tarif_journalier_min ?? null,
          tarif_projet_min: target.freelanceProfile.tarif_projet_min ?? null,
          tarif_type: target.freelanceProfile.tarif_type || 'heure',
          disponibilite: target.freelanceProfile.disponibilite || 'disponible',
          site_web: target.freelanceProfile.site_web || '',
          location: {
            ville: target.location?.ville || '',
            pays: target.location?.pays || 'Madagascar',
          },
          freelanceProfile: target.freelanceProfile,
        });
      }

      if (roles.includes('client') && target.clientProfile) {
        clients.push({
          id: target.id,
          nom: target.nom,
          prenom: target.prenom,
          photo_profil_url: target.photo_profil_url,
          bio: target.bio || '',
          location: {
            ville: target.location?.ville || '',
            pays: target.location?.pays || 'Madagascar',
          },
          clientProfile: {
            nom_affichage: target.clientProfile.nom_affichage || '',
            entreprise: target.clientProfile.entreprise || '',
          },
        });
      }
    }

    return { freelancers, clients };
  },

  async toggleFollow(userId, targetUserId) {
    const targetId = Number(targetUserId);
    if (!Number.isFinite(targetId)) throw badRequest('target_user_id must be a number');
    if (Number(userId) === targetId) throw badRequest('You cannot follow yourself');

    const target = await getUserById(targetId);
    const followable = (target.roles || []).some((role) => role === 'client' || role === 'freelance');
    if (!followable) throw badRequest('Only client or freelance profiles can be followed');

    const [existingRows] = await pool.query(
      `SELECT id
       FROM follows
       WHERE follower_id = ? AND target_user_id = ?
       LIMIT 1`,
      [userId, targetId]
    );

    if (existingRows.length > 0) {
      await pool.query('DELETE FROM follows WHERE id = ?', [existingRows[0].id]);
      return { target_user_id: targetId, followed: false };
    }

    await pool.query(
      `INSERT INTO follows (follower_id, target_user_id)
       VALUES (?, ?)`,
      [userId, targetId]
    );
    return { target_user_id: targetId, followed: true };
  },

  getUserById: async (_requesterId, userId) => getUserById(Number(userId)),
};

export const locationService = {
  async getMyLocation(userId) {
    return (await getUserById(userId)).location;
  },

  async updateMyLocation(userId, payload) {
    await pool.query(
      `UPDATE user_locations
       SET ville = COALESCE(?, ville),
           adresse = COALESCE(?, adresse),
           code_postal = COALESCE(?, code_postal),
           pays = COALESCE(?, pays),
           ville_publique = COALESCE(?, ville_publique),
           adresse_publique = COALESCE(?, adresse_publique),
           map_visible = COALESCE(?, map_visible)
       WHERE utilisateur_id = ?`,
      [
        payload.ville ?? null,
        payload.adresse ?? null,
        payload.code_postal ?? null,
        payload.pays ?? null,
        payload.ville_publique ?? null,
        payload.adresse_publique ?? null,
        payload.map_visible ?? null,
        userId,
      ]
    );

    return (await getUserById(userId)).location;
  },
};

export const freelancerService = {
  async list(filters, viewerUserId = null) {
    const where = ['1=1'];
    const params = [];

    where.push(
      `NOT EXISTS (
        SELECT 1
        FROM user_roles ur
        INNER JOIN roles r ON r.id = ur.role_id
        WHERE ur.utilisateur_id = u.id AND r.code = 'admin'
      )`
    );

    if (filters.keyword) {
      where.push('(u.nom LIKE ? OR u.prenom LIKE ? OR fp.titre_professionnel LIKE ? OR fp.description LIKE ? OR ul.ville LIKE ? OR ul.pays LIKE ?)');
      params.push(
        `%${filters.keyword}%`,
        `%${filters.keyword}%`,
        `%${filters.keyword}%`,
        `%${filters.keyword}%`,
        `%${filters.keyword}%`,
        `%${filters.keyword}%`
      );
    }

    const [rows] = await pool.query(
      `SELECT u.id
       FROM users u
       INNER JOIN freelance_profiles fp ON fp.utilisateur_id = u.id
       LEFT JOIN user_locations ul ON ul.utilisateur_id = u.id
       WHERE ${where.join(' AND ')}
       ORDER BY fp.note_moyenne DESC, u.id DESC`,
      params
    );

    const items = [];
    for (const row of rows) {
      const user = await getUserById(row.id, viewerUserId);
      const keyword = String(filters.keyword || '').trim().toLowerCase();
      if (keyword) {
        const searchableValues = [
          user.nom,
          user.prenom,
          user.freelanceProfile.titre_professionnel,
          user.freelanceProfile.description,
          user.location.ville,
          user.location.pays,
          ...(user.freelanceProfile.domaines || []),
          ...(user.freelanceProfile.competences || []),
        ].map((value) => String(value || '').toLowerCase());
        if (!searchableValues.some((value) => value.includes(keyword))) continue;
      }

      if (filters.minRating !== undefined && filters.minRating !== '' && Number(user.freelanceProfile.note_moyenne || 0) < Number(filters.minRating)) continue;
      if (filters.minEngagement !== undefined && filters.minEngagement !== '' && Number(user.freelanceProfile.engagement_score || 0) < Number(filters.minEngagement)) continue;

      const requestedType = String(filters.tarifType || '').trim().toLowerCase();
      const minimumTarif = filters.minTarif === undefined || filters.minTarif === '' ? null : Number(filters.minTarif || 0);
      const tariffFilterEnabled = Boolean(requestedType) && Number.isFinite(minimumTarif);

      if (tariffFilterEnabled) {
        if (!['heure', 'jour', 'projet'].includes(requestedType)) continue;
        if (String(user.freelanceProfile.tarif_type || 'heure').toLowerCase() !== requestedType) continue;
        const selectedRate = getFreelanceRateValue(user.freelanceProfile, requestedType);
        if (selectedRate < minimumTarif) continue;
      }

      items.push({
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        photo_profil_url: user.photo_profil_url,
        titre_professionnel: user.freelanceProfile.titre_professionnel,
        description: user.freelanceProfile.description,
        domaines: user.freelanceProfile.domaines,
        competences: user.freelanceProfile.competences,
        tarif_horaire_min: user.freelanceProfile.tarif_horaire_min,
        tarif_journalier_min: user.freelanceProfile.tarif_journalier_min,
        tarif_projet_min: user.freelanceProfile.tarif_projet_min,
        tarif_type: user.freelanceProfile.tarif_type,
        disponibilite: user.freelanceProfile.disponibilite,
        visible_dans_actualites: user.freelanceProfile.visible_dans_actualites,
        note_moyenne: user.freelanceProfile.note_moyenne,
        engagement_score: user.freelanceProfile.engagement_score || 0,
        portfolio: user.freelanceProfile.portfolio,
        location: {
          ville: user.location.ville_publique ? user.location.ville : null,
          code_postal: user.location.code_postal,
          pays: user.location.pays,
          map_visible: user.location.map_visible,
          latitude: user.location.map_visible ? user.location.latitude : null,
          longitude: user.location.map_visible ? user.location.longitude : null,
        },
      });
    }

    return { items, meta: { page: 1, limit: items.length || 10, total: items.length, totalPages: 1 } };
  },

  async map(filters) {
    const list = await this.list(filters);
    return {
      items: list.items.filter((item) => item.location.map_visible).map((item) => ({
        id: item.id,
        nom: item.nom,
        titre_professionnel: item.titre_professionnel,
        latitude: item.location.latitude,
        longitude: item.location.longitude,
        ville: item.location.ville,
      })),
    };
  },

  async getById(requesterId, userId) {
    const user = await getUserById(Number(userId), requesterId !== undefined && requesterId !== null ? Number(requesterId) : null);
    if (!user.freelanceProfile) throw notFound('Freelancer not found');
    return user;
  },

  async updateMyProfile(userId, payload) {
    await ensureRole(userId, 'freelance');
    await pool.query(
      `UPDATE freelance_profiles
       SET titre_professionnel = COALESCE(?, titre_professionnel),
           description = COALESCE(?, description),
           site_web = COALESCE(?, site_web),
           tarif_horaire_min = COALESCE(?, tarif_horaire_min),
           tarif_journalier_min = COALESCE(?, tarif_journalier_min),
           tarif_projet_min = COALESCE(?, tarif_projet_min),
           tarif_type = COALESCE(?, tarif_type),
           disponibilite = COALESCE(?, disponibilite),
           visible_dans_actualites = COALESCE(?, visible_dans_actualites)
       WHERE utilisateur_id = ?`,
      [
        payload.titre_professionnel ?? null,
        payload.description ?? null,
        payload.site_web ?? null,
        payload.tarif_horaire_min ?? null,
        payload.tarif_journalier_min ?? null,
        payload.tarif_projet_min ?? null,
        payload.tarif_type ?? null,
        payload.disponibilite ?? null,
        payload.visible_dans_actualites ?? null,
        userId,
      ]
    );

    return getUserById(userId, userId);
  },

  async getDashboard(userId, period = 'month') {
    await ensureRole(userId, 'freelance');
    const { period: normalizedPeriod, start, end } = getDashboardPeriodBounds(period);

    const [
      profile,
      followersTotalRows,
      followingTotalRows,
      followersPeriodRows,
      followingPeriodRows,
      followerSourceRowsTuple,
      followerRecentRowsTuple,
      followingRecentRowsTuple,
      missionStatsRows,
      missionCompletedPeriodRowsTuple,
      missionCompletedRecentRowsTuple,
      missionRecentRowsTuple,
      reviewSummaryRows,
      reviewDistributionRowsTuple,
      reviewRecentRowsTuple,
    ] = await Promise.all([
      getUserById(userId),
      pool.query('SELECT COUNT(*) AS total FROM follows WHERE target_user_id = ?', [userId]),
      pool.query('SELECT COUNT(*) AS total FROM follows WHERE follower_id = ?', [userId]),
      pool.query('SELECT COUNT(*) AS total FROM follows WHERE target_user_id = ? AND created_at >= ?', [userId, start]),
      pool.query('SELECT COUNT(*) AS total FROM follows WHERE follower_id = ? AND created_at >= ?', [userId, start]),
      pool.query(
        `SELECT COALESCE(ul.ville, 'Non renseignee') AS ville, COUNT(*) AS total
         FROM follows f
         INNER JOIN users u ON u.id = f.follower_id
         LEFT JOIN user_locations ul ON ul.utilisateur_id = u.id
         WHERE f.target_user_id = ?
         GROUP BY COALESCE(ul.ville, 'Non renseignee')
         ORDER BY total DESC, ville ASC
         LIMIT 5`,
        [userId]
      ),
      pool.query(
        `SELECT f.created_at, u.id, u.nom, u.prenom, u.photo_profil_url,
                COALESCE(ul.ville, '') AS ville, COALESCE(ul.pays, 'Madagascar') AS pays
         FROM follows f
         INNER JOIN users u ON u.id = f.follower_id
         LEFT JOIN user_locations ul ON ul.utilisateur_id = u.id
         WHERE f.target_user_id = ?
         ORDER BY f.created_at DESC
         LIMIT 5`,
        [userId]
      ),
      pool.query(
        `SELECT f.created_at, u.id, u.nom, u.prenom, u.photo_profil_url,
                COALESCE(ul.ville, '') AS ville, COALESCE(ul.pays, 'Madagascar') AS pays
         FROM follows f
         INNER JOIN users u ON u.id = f.target_user_id
         LEFT JOIN user_locations ul ON ul.utilisateur_id = u.id
         WHERE f.follower_id = ?
         ORDER BY f.created_at DESC
         LIMIT 5`,
        [userId]
      ),
      pool.query(
        `SELECT
           COUNT(DISTINCT mp.mission_id) AS total_participated,
           COALESCE(SUM(CASE WHEN m.statut = 'en_cours' THEN 1 ELSE 0 END), 0) AS ongoing_total,
           COALESCE(SUM(CASE WHEN m.statut = 'terminee' THEN 1 ELSE 0 END), 0) AS completed_total
         FROM mission_participants mp
         INNER JOIN missions m ON m.id = mp.mission_id
         WHERE mp.utilisateur_id = ? AND mp.statut_participation = 'actif'`,
        [userId]
      ),
      pool.query(
        `SELECT m.id, m.titre, m.statut, m.updated_at
         FROM mission_participants mp
         INNER JOIN missions m ON m.id = mp.mission_id
         WHERE mp.utilisateur_id = ? AND m.statut = 'terminee'
         ORDER BY m.updated_at DESC, m.id DESC
         LIMIT 5`,
        [userId]
      ),
      pool.query(
        `SELECT COUNT(DISTINCT mp.mission_id) AS total
         FROM mission_participants mp
         INNER JOIN missions m ON m.id = mp.mission_id
         WHERE mp.utilisateur_id = ? AND m.statut = 'terminee' AND m.updated_at >= ?`,
        [userId, start]
      ),
      pool.query(
        `SELECT mp.mission_id, m.titre, m.statut, mp.joined_at
         FROM mission_participants mp
         INNER JOIN missions m ON m.id = mp.mission_id
         WHERE mp.utilisateur_id = ? AND mp.statut_participation = 'actif'
         ORDER BY mp.joined_at DESC, mp.id DESC
         LIMIT 5`,
        [userId]
      ),
      pool.query(
        `SELECT COALESCE(AVG(note), 0) AS average_note, COUNT(*) AS total_reviews
         FROM avis
         WHERE cible_id = ?`,
        [userId]
      ),
      pool.query(
        `SELECT note, COUNT(*) AS total
         FROM avis
         WHERE cible_id = ?
         GROUP BY note
         ORDER BY note ASC`,
        [userId]
      ),
      pool.query(
        `SELECT a.id, a.note, a.commentaire, a.is_anonymous, a.created_at, a.modifie_le,
                u.nom AS auteur_nom, u.prenom AS auteur_prenom,
                m.titre AS mission_titre
         FROM avis a
         INNER JOIN users u ON u.id = a.auteur_id
         LEFT JOIN missions m ON m.id = a.mission_id
         WHERE a.cible_id = ?
         ORDER BY a.updated_at DESC, a.id DESC
         LIMIT 6`,
        [userId]
      ),
    ]);

    const followersTotal = followersTotalRows[0]?.[0] || { total: 0 };
    const followingTotal = followingTotalRows[0]?.[0] || { total: 0 };
    const followersPeriod = followersPeriodRows[0]?.[0] || { total: 0 };
    const followingPeriod = followingPeriodRows[0]?.[0] || { total: 0 };
    const missionStats = missionStatsRows[0]?.[0] || { total_participated: 0, ongoing_total: 0, completed_total: 0 };
    const reviewSummary = reviewSummaryRows[0]?.[0] || { average_note: 0, total_reviews: 0 };
    const [followerSourceRows] = followerSourceRowsTuple;
    const [followerRecentRows] = followerRecentRowsTuple;
    const [followingRecentRows] = followingRecentRowsTuple;
    const [missionCompletedPeriodRows] = missionCompletedPeriodRowsTuple;
    const [missionCompletedRecentRows] = missionCompletedRecentRowsTuple;
    const [missionRecentRows] = missionRecentRowsTuple;
    const [reviewDistributionRows] = reviewDistributionRowsTuple;
    const [reviewRecentRows] = reviewRecentRowsTuple;

    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const row of reviewDistributionRows || []) {
      ratingDistribution[String(row.note)] = Number(row.total || 0);
    }

    const followersCount = Number(followersTotal.total || 0);
    const followingCount = Number(followingTotal.total || 0);
    const followersGrowth = Number(followersPeriod.total || 0);
    const followingGrowth = Number(followingPeriod.total || 0);
    const reviewAverage = Number(reviewSummary.average_note || 0);
    const reviewCount = Number(reviewSummary.total_reviews || 0);
    const completedMissions = Number(missionStats.completed_total || 0);

    const engagementScore = Number(profile.freelanceProfile?.engagement_score || 0);
    const followerRatio = followingCount > 0 ? followersCount / followingCount : followersCount;

    return {
      period: normalizedPeriod,
      periodLabel:
        normalizedPeriod === 'day' ? 'DerniÃ¨res 24 heures' :
        normalizedPeriod === 'week' ? '7 derniers jours' :
        normalizedPeriod === 'quarter' ? '90 derniers jours' :
        '30 derniers jours',
      range: { start, end },
      profile: {
        id: profile.id,
        nom: profile.nom,
        prenom: profile.prenom,
        photo_profil_url: profile.photo_profil_url,
        titre_professionnel: profile.freelanceProfile?.titre_professionnel || '',
        domaines_count: (profile.freelanceProfile?.domaines || []).length,
        competences_count: (profile.freelanceProfile?.competences || []).length,
        note_moyenne: Number(profile.freelanceProfile?.note_moyenne || 0),
        total_avis: Number(profile.freelanceProfile?.total_avis || 0),
        tarif_horaire_min: profile.freelanceProfile?.tarif_horaire_min ?? null,
        tarif_journalier_min: profile.freelanceProfile?.tarif_journalier_min ?? null,
        tarif_projet_min: profile.freelanceProfile?.tarif_projet_min ?? null,
        tarif_type: profile.freelanceProfile?.tarif_type || 'heure',
        disponibilite: profile.freelanceProfile?.disponibilite || '',
      },
      periodMetrics: {
        followers_gained: followersGrowth,
        following_added: followingGrowth,
      },
      network: {
        followers_total: followersCount,
        following_total: followingCount,
        follower_ratio: Number(followerRatio.toFixed(2)),
        engagement_score: engagementScore,
        follower_sources: followerSourceRows.map((row) => ({
          label: row.ville,
          total: Number(row.total || 0),
        })),
        recent_followers: followerRecentRows.map((row) => ({
          id: row.id,
          nom: row.nom,
          prenom: row.prenom,
          photo_profil_url: row.photo_profil_url,
          ville: row.ville,
          pays: row.pays,
          created_at: row.created_at,
        })),
        recent_following: followingRecentRows.map((row) => ({
          id: row.id,
          nom: row.nom,
          prenom: row.prenom,
          photo_profil_url: row.photo_profil_url,
          ville: row.ville,
          pays: row.pays,
          created_at: row.created_at,
        })),
      },
      missions: {
        total_participated: Number(missionStats.total_participated || 0),
        ongoing_total: Number(missionStats.ongoing_total || 0),
        completed_total: Number(missionStats.completed_total || 0),
        completed_period: Number(missionCompletedPeriodRows[0]?.total || 0),
        recent_completed: missionCompletedRecentRows
          .filter((row) => row && (row.id !== undefined || row.titre !== undefined || row.statut !== undefined || row.updated_at !== undefined))
          .map((row) => ({
          id: row.id,
          titre: row.titre,
          statut: row.statut,
          updated_at: row.updated_at,
        })),
        recent_participations: missionRecentRows.map((row) => ({
          mission_id: row.mission_id,
          titre: row.titre,
          statut: row.statut,
          joined_at: row.joined_at,
        })),
      },
      reviews: {
        average: Number(reviewSummary.average_note || 0),
        total: Number(reviewSummary.total_reviews || 0),
        distribution: ratingDistribution,
        recent: reviewRecentRows.map((row) => ({
          id: row.id,
          note: Number(row.note),
          commentaire: row.commentaire || '',
          created_at: row.created_at,
          modifie_le: row.modifie_le,
          auteur_nom: row.is_anonymous ? null : row.auteur_nom,
          auteur_prenom: row.is_anonymous ? null : row.auteur_prenom,
          auteur_display_name: row.is_anonymous ? 'Anonyme' : [row.auteur_prenom, row.auteur_nom].filter(Boolean).join(' '),
          is_anonymous: Boolean(row.is_anonymous),
          mission_titre: row.mission_titre,
        })),
      },
    };
  },

  async addDomains(userId, domaines) {
    await ensureRole(userId, 'freelance');
    const [profiles] = await pool.query('SELECT id FROM freelance_profiles WHERE utilisateur_id = ?', [userId]);
    const freelanceId = profiles[0].id;

    for (const domaine of domaines) {
      const slug = slugify(domaine);
      await pool.query('INSERT INTO domaines (nom, slug) VALUES (?, ?) ON DUPLICATE KEY UPDATE nom = VALUES(nom)', [domaine, slug]);
      const [rows] = await pool.query('SELECT id FROM domaines WHERE slug = ?', [slug]);
      await pool.query('INSERT IGNORE INTO freelance_domaines (freelance_id, domaine_id) VALUES (?, ?)', [freelanceId, rows[0].id]);
    }

    return getUserById(userId, userId);
  },

  async addSkills(userId, competences) {
    await ensureRole(userId, 'freelance');
    const [profiles] = await pool.query('SELECT id FROM freelance_profiles WHERE utilisateur_id = ?', [userId]);
    const freelanceId = profiles[0].id;

    for (const competence of competences) {
      const slug = slugify(competence);
      await pool.query('INSERT INTO competences (nom, slug) VALUES (?, ?) ON DUPLICATE KEY UPDATE nom = VALUES(nom)', [competence, slug]);
      const [rows] = await pool.query('SELECT id FROM competences WHERE slug = ?', [slug]);
      await pool.query('INSERT IGNORE INTO freelance_competences (freelance_id, competence_id) VALUES (?, ?)', [freelanceId, rows[0].id]);
    }

    return getUserById(userId, userId);
  },

  async createPortfolioItem(userId, payload) {
    const [profiles] = await pool.query('SELECT id FROM freelance_profiles WHERE utilisateur_id = ?', [userId]);
    if (profiles.length === 0) throw notFound('Freelancer not found');
    if (!payload.titre || !payload.type_projet || !payload.domaine || !payload.contexte || !payload.mission_detail || !payload.solution_apportee || !payload.realisation_concrete || !payload.resultats_impact || !payload.outils_competences || !payload.difficultes_solutions || !payload.role_precis) {
      throw badRequest('Tous les champs essentiels du portfolio doivent etre renseignes.');
    }
    if (['image', 'video', 'mix'].includes(payload.type_item) && !payload.image_url && !payload.video_url && !payload.media_url) {
      throw badRequest("Ajoutez au moins une preuve visuelle avant d'enregistrer.");
    }
    if (payload.type_item === 'lien' && !payload.external_url && !payload.lien_externe) {
      throw badRequest("Ajoutez un lien de preuve avant d'enregistrer.");
    }

    const imageUrl = payload.image_url || (payload.type_item === 'image' || payload.type_item === 'mix' ? payload.media_url || null : null);
    const videoUrl = payload.video_url || (payload.type_item === 'video' || payload.type_item === 'mix' ? payload.media_url || null : null);
    const mediaUrl = payload.media_url || imageUrl || videoUrl || null;

    const [result] = await pool.query(
      `INSERT INTO portfolio_items (
         freelance_id,
         type_item,
         titre,
         type_projet,
         domaine,
         periode,
         contexte,
         mission_detail,
         solution_apportee,
         realisation_concrete,
         resultats_impact,
         outils_competences,
         difficultes_solutions,
         preuves_visuelles,
         lien_externe,
         role_precis,
         description,
         image_url,
         video_url,
         media_url,
         external_url
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        profiles[0].id,
        payload.type_item,
        payload.titre,
        payload.type_projet || null,
        payload.domaine || null,
        payload.periode || null,
        payload.contexte || null,
        payload.mission_detail || null,
        payload.solution_apportee || null,
        payload.realisation_concrete || null,
        payload.resultats_impact || null,
        payload.outils_competences || null,
        payload.difficultes_solutions || null,
        payload.preuves_visuelles || null,
        payload.lien_externe || null,
        payload.role_precis || null,
        payload.description || null,
        imageUrl,
        videoUrl,
        mediaUrl,
        payload.external_url || null,
      ]
    );

    return { id: Number(result.insertId), ...payload };
  },

  async updatePortfolioItem(userId, itemId, payload) {
    const [profiles] = await pool.query('SELECT id FROM freelance_profiles WHERE utilisateur_id = ?', [userId]);
    if (profiles.length === 0) throw notFound('Freelancer not found');

    await pool.query(
      `UPDATE portfolio_items
       SET type_item = COALESCE(?, type_item),
           titre = COALESCE(?, titre),
           type_projet = COALESCE(?, type_projet),
           domaine = COALESCE(?, domaine),
           periode = COALESCE(?, periode),
           contexte = COALESCE(?, contexte),
           mission_detail = COALESCE(?, mission_detail),
           solution_apportee = COALESCE(?, solution_apportee),
           realisation_concrete = COALESCE(?, realisation_concrete),
           resultats_impact = COALESCE(?, resultats_impact),
           outils_competences = COALESCE(?, outils_competences),
           difficultes_solutions = COALESCE(?, difficultes_solutions),
           preuves_visuelles = COALESCE(?, preuves_visuelles),
           lien_externe = COALESCE(?, lien_externe),
           role_precis = COALESCE(?, role_precis),
           description = COALESCE(?, description),
           image_url = COALESCE(?, image_url),
           video_url = COALESCE(?, video_url),
           media_url = COALESCE(?, media_url),
           external_url = COALESCE(?, external_url)
       WHERE id = ? AND freelance_id = ?`,
      [
        payload.type_item ?? null,
        payload.titre ?? null,
        payload.type_projet ?? null,
        payload.domaine ?? null,
        payload.periode ?? null,
        payload.contexte ?? null,
        payload.mission_detail ?? null,
        payload.solution_apportee ?? null,
        payload.realisation_concrete ?? null,
        payload.resultats_impact ?? null,
        payload.outils_competences ?? null,
        payload.difficultes_solutions ?? null,
        payload.preuves_visuelles ?? null,
        payload.lien_externe ?? null,
        payload.role_precis ?? null,
        payload.description ?? null,
        payload.image_url ?? null,
        payload.video_url ?? null,
        payload.media_url ?? null,
        payload.external_url ?? null,
        itemId,
        profiles[0].id,
      ]
    );

    return { id: Number(itemId), ...payload };
  },

  async deletePortfolioItem(userId, itemId) {
    const [profiles] = await pool.query('SELECT id FROM freelance_profiles WHERE utilisateur_id = ?', [userId]);
    if (profiles.length === 0) throw notFound('Freelancer not found');
    await pool.query('DELETE FROM portfolio_items WHERE id = ? AND freelance_id = ?', [itemId, profiles[0].id]);
    return { deleted: true };
  },

  async togglePortfolioReaction(userId, itemId) {
    const portfolioItemId = Number(itemId);
    if (!Number.isFinite(portfolioItemId)) throw badRequest('portfolio item id must be a number');

    const [items] = await pool.query(
      `SELECT pi.id
       FROM portfolio_items pi
       INNER JOIN freelance_profiles fp ON fp.id = pi.freelance_id
       WHERE pi.id = ?`,
      [portfolioItemId]
    );

    if (items.length === 0) throw notFound('Portfolio item not found');

    const [existingRows] = await pool.query(
      `SELECT id
       FROM portfolio_reactions
       WHERE portfolio_item_id = ? AND utilisateur_id = ?
       LIMIT 1`,
      [portfolioItemId, userId]
    );

    let likedByMe = true;
    if (existingRows.length > 0) {
      await pool.query('DELETE FROM portfolio_reactions WHERE id = ?', [existingRows[0].id]);
      likedByMe = false;
    } else {
      await pool.query(
        `INSERT INTO portfolio_reactions (portfolio_item_id, utilisateur_id)
         VALUES (?, ?)`,
        [portfolioItemId, userId]
      );
    }

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM portfolio_reactions
       WHERE portfolio_item_id = ?`,
      [portfolioItemId]
    );

    return {
      portfolio_item_id: portfolioItemId,
      likes_count: Number(countRows[0]?.total || 0),
      liked_by_me: likedByMe,
    };
  },
};

export const clientService = {
  async getMyProfile(userId) {
    await ensureRole(userId, 'client');
    return (await getUserById(userId)).clientProfile;
  },

  async updateMyProfile(userId, payload) {
    await ensureRole(userId, 'client');
    await pool.query(
      `UPDATE client_profiles
       SET nom_affichage = COALESCE(?, nom_affichage),
           entreprise = COALESCE(?, entreprise),
           visible_dans_actualites = COALESCE(?, visible_dans_actualites)
       WHERE utilisateur_id = ?`,
      [
        payload.nom_affichage ?? null,
        payload.entreprise ?? null,
        payload.visible_dans_actualites ?? null,
        userId,
      ]
    );

    return (await getUserById(userId)).clientProfile;
  },

  async listVisibleInNews() {
    const [rows] = await pool.query(
      `SELECT u.id
       FROM users u
       INNER JOIN client_profiles cp ON cp.utilisateur_id = u.id
       INNER JOIN user_roles ur ON ur.utilisateur_id = u.id
       INNER JOIN roles r ON r.id = ur.role_id
       WHERE r.code = 'client'
         AND cp.visible_dans_actualites = TRUE
         AND NOT EXISTS (
           SELECT 1
           FROM user_roles admin_ur
           INNER JOIN roles admin_r ON admin_r.id = admin_ur.role_id
           WHERE admin_ur.utilisateur_id = u.id AND admin_r.code = 'admin'
         )
       ORDER BY u.id DESC`
    );

    const items = [];
    for (const row of rows) {
      const user = await getUserById(row.id);
      items.push({
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        photo_profil_url: user.photo_profil_url,
        bio: user.bio,
        location: {
          ville: user.location.ville_publique ? user.location.ville : null,
          pays: user.location.pays || 'Madagascar',
        },
        clientProfile: user.clientProfile,
      });
    }

    return { items, meta: { page: 1, limit: items.length || 10, total: items.length, totalPages: 1 } };
  },
};
