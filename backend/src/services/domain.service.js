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

export const userService = {
  getCurrentUser: async (userId) => getUserById(userId),

  async updateCurrentUser(userId, payload) {
    await pool.query(
      `UPDATE users
       SET nom = COALESCE(?, nom),
           prenom = COALESCE(?, prenom),
           telephone = COALESCE(?, telephone),
           bio = COALESCE(?, bio)
       WHERE id = ?`,
      [payload.nom ?? null, payload.prenom ?? null, payload.telephone ?? null, payload.bio ?? null, userId]
    );

    return getUserById(userId);
  },

  async addRole(userId, role) {
    if (!['client', 'freelance'].includes(role)) throw badRequest('Unsupported role');
    const existing = await getUserRoles(userId);
    if (existing.length > 0) {
      throw badRequest('Chaque compte a un seul type (client ou freelance). Utilisez le compte correspondant.');
    }
    await ensureRole(userId, role);
    return getUserById(userId);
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
          titre_professionnel: target.freelanceProfile.titre_professionnel,
          description: target.freelanceProfile.description,
          domaines: target.freelanceProfile.domaines || [],
          competences: target.freelanceProfile.competences || [],
          note_moyenne: target.freelanceProfile.note_moyenne || 0,
          location: {
            ville: target.location?.ville || '',
            pays: target.location?.pays || 'Madagascar',
          },
        });
      }

      if (roles.includes('client') && target.clientProfile) {
        clients.push({
          id: target.id,
          nom: target.nom,
          prenom: target.prenom,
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
  async list(filters) {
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

    if (filters.query) {
      where.push('(u.nom LIKE ? OR u.prenom LIKE ? OR fp.titre_professionnel LIKE ? OR fp.description LIKE ?)');
      params.push(`%${filters.query}%`, `%${filters.query}%`, `%${filters.query}%`, `%${filters.query}%`);
    }

    if (filters.city) {
      where.push('ul.ville = ? AND ul.ville_publique = TRUE');
      params.push(filters.city);
    }

    if (filters.country) {
      where.push('ul.pays = ?');
      params.push(filters.country);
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
      const user = await getUserById(row.id);
      if (filters.domain && !user.freelanceProfile.domaines.some((value) => value.toLowerCase().includes(String(filters.domain).toLowerCase()))) continue;
      if (filters.skill && !user.freelanceProfile.competences.some((value) => value.toLowerCase().includes(String(filters.skill).toLowerCase()))) continue;
      if (filters.minRating && Number(user.freelanceProfile.note_moyenne || 0) < Number(filters.minRating)) continue;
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
        disponibilite: user.freelanceProfile.disponibilite,
        visible_dans_actualites: user.freelanceProfile.visible_dans_actualites,
        note_moyenne: user.freelanceProfile.note_moyenne,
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

  async getById(userId) {
    const user = await getUserById(Number(userId));
    if (!user.freelanceProfile) throw notFound('Freelancer not found');
    return user;
  },

  async updateMyProfile(userId, payload) {
    await ensureRole(userId, 'freelance');
    await pool.query(
      `UPDATE freelance_profiles
       SET titre_professionnel = COALESCE(?, titre_professionnel),
           description = COALESCE(?, description),
           disponibilite = COALESCE(?, disponibilite),
           visible_dans_actualites = COALESCE(?, visible_dans_actualites)
       WHERE utilisateur_id = ?`,
      [payload.titre_professionnel ?? null, payload.description ?? null, payload.disponibilite ?? null, payload.visible_dans_actualites ?? null, userId]
    );

    return getUserById(userId);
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

    return getUserById(userId);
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

    return getUserById(userId);
  },

  async createPortfolioItem(userId, payload) {
    const [profiles] = await pool.query('SELECT id FROM freelance_profiles WHERE utilisateur_id = ?', [userId]);
    if (profiles.length === 0) throw notFound('Freelancer not found');

    const [result] = await pool.query(
      `INSERT INTO portfolio_items (freelance_id, type_item, titre, description, media_url, external_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [profiles[0].id, payload.type_item, payload.titre, payload.description || null, payload.media_url || null, payload.external_url || null]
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
           description = COALESCE(?, description),
           media_url = COALESCE(?, media_url),
           external_url = COALESCE(?, external_url)
       WHERE id = ? AND freelance_id = ?`,
      [payload.type_item ?? null, payload.titre ?? null, payload.description ?? null, payload.media_url ?? null, payload.external_url ?? null, itemId, profiles[0].id]
    );

    return { id: Number(itemId), ...payload };
  },

  async deletePortfolioItem(userId, itemId) {
    const [profiles] = await pool.query('SELECT id FROM freelance_profiles WHERE utilisateur_id = ?', [userId]);
    if (profiles.length === 0) throw notFound('Freelancer not found');
    await pool.query('DELETE FROM portfolio_items WHERE id = ? AND freelance_id = ?', [itemId, profiles[0].id]);
    return { deleted: true };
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
