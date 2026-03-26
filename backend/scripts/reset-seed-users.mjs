import crypto from 'crypto';
import { pool } from '../src/config/db.js';

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

const clientCities = [
  'Antananarivo',
  'Toamasina',
  'Mahajanga',
  'Fianarantsoa',
  'Toliara',
  'Antsirabe',
  'Antsiranana',
  'Morondava',
];

const freelanceCities = [
  'Antananarivo',
  'Toamasina',
  'Mahajanga',
  'Fianarantsoa',
  'Toliara',
  'Antsirabe',
  'Antsiranana',
  'Moramanga',
  'Sambava',
  'Manakara',
  'Ambatondrazaka',
];

const freelanceTitles = [
  'Developpeur Full Stack',
  'Designer UI/UX',
  'Redacteur Web',
  'Community Manager',
  'Monteur Video',
  'Graphiste',
  'Consultant SEO',
  'Developpeur Mobile',
  'Photographe',
  'Data Analyst',
  'Integrateur Web',
];

const freelanceDomains = [
  ['Developpement web', 'Applications metier'],
  ['Design produit', 'Experience utilisateur'],
  ['Redaction', 'Marketing de contenu'],
  ['Marketing digital', 'Reseaux sociaux'],
  ['Audiovisuel', 'Video'],
  ['Branding', 'Design graphique'],
  ['SEO', 'Acquisition'],
  ['Mobile', 'Applications'],
  ['Photo', 'Evenementiel'],
  ['Data', 'Business intelligence'],
  ['Integration', 'Frontend'],
];

const freelanceSkills = [
  ['React', 'Node.js', 'MySQL'],
  ['Figma', 'Wireframing', 'Design system'],
  ['Copywriting', 'SEO', 'Storytelling'],
  ['Meta Ads', 'Community management', 'Calendrier editorial'],
  ['Premiere Pro', 'CapCut', 'Motion design'],
  ['Illustrator', 'Photoshop', 'Identite visuelle'],
  ['Audit SEO', 'Google Search Console', 'Netlinking'],
  ['React Native', 'Expo', 'API REST'],
  ['Lightroom', 'Retouche', 'Prise de vue'],
  ['SQL', 'Power BI', 'Tableau de bord'],
  ['HTML', 'CSS', 'JavaScript'],
];

const usersToCreate = [
  {
    email: '9965rinoh@gmail.com',
    password: 'Admin123!',
    role: 'admin',
    nom: 'Rinoh',
    prenom: 'Admin',
    telephone: '+261322992175',
    bio: 'Administrateur principal de la plateforme Bridge.',
    city: 'Antananarivo',
    address: 'Ankorondrano',
  },
  ...Array.from({ length: 8 }, (_, index) => ({
    email: `client${index + 1}@gmail.com`,
    password: 'Client123!',
    role: 'client',
    nom: `Client${index + 1}`,
    prenom: `Demo${index + 1}`,
    telephone: `+2613400000${String(index + 1).padStart(2, '0')}`,
    bio: `Compte client de demonstration numero ${index + 1}.`,
    city: clientCities[index],
    address: `Lot ${index + 10}, ${clientCities[index]}`,
  })),
  ...Array.from({ length: 11 }, (_, index) => ({
    email: `freelance${index + 1}@gmail.com`,
    password: 'Freelance123!',
    role: 'freelance',
    nom: `Freelance${index + 1}`,
    prenom: `Pro${index + 1}`,
    telephone: `+2613300001${String(index + 1).padStart(2, '0')}`,
    bio: `Freelance de demonstration numero ${index + 1} sur Bridge.`,
    city: freelanceCities[index],
    address: `Quartier ${index + 1}, ${freelanceCities[index]}`,
    title: freelanceTitles[index],
    description: `Professionnel ${freelanceTitles[index].toLowerCase()} disponible pour des missions locales et distantes.`,
    domains: freelanceDomains[index],
    skills: freelanceSkills[index],
  })),
];

const tablesToResetAutoIncrement = [
  'users',
  'user_roles',
  'client_profiles',
  'freelance_profiles',
  'user_locations',
  'portfolio_items',
  'fichiers',
  'missions',
  'mission_domaines',
  'mission_fichiers',
  'candidatures',
  'mission_participants',
  'conversations',
  'conversation_participants',
  'messages',
  'message_fichiers',
  'avis',
  'paiements',
  'actualites',
  'signalements',
  'logs_activite',
  'admin_2fa',
  'tokens_reinitialisation',
];

async function ensureRoleMap(connection) {
  const [rows] = await connection.query('SELECT id, code FROM roles');
  const map = new Map(rows.map((row) => [row.code, row.id]));

  for (const role of ['admin', 'client', 'freelance']) {
    if (!map.has(role)) {
      await connection.query('INSERT INTO roles (code, label) VALUES (?, ?)', [role, role]);
    }
  }

  const [freshRows] = await connection.query('SELECT id, code FROM roles');
  return new Map(freshRows.map((row) => [row.code, row.id]));
}

async function getOrCreateNamedEntity(connection, table, value) {
  const slug = String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  await connection.query(
    `INSERT INTO ${table} (nom, slug)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE nom = VALUES(nom)`,
    [value, slug]
  );

  const [rows] = await connection.query(`SELECT id FROM ${table} WHERE slug = ?`, [slug]);
  return rows[0].id;
}

async function main() {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const roleMap = await ensureRoleMap(connection);

    await connection.query('DELETE FROM users');

    for (const table of tablesToResetAutoIncrement) {
      await connection.query(`ALTER TABLE ${table} AUTO_INCREMENT = 1`);
    }

    for (const user of usersToCreate) {
      const [result] = await connection.query(
        `INSERT INTO users (email, password_hash, nom, prenom, telephone, bio)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [user.email, hashPassword(user.password), user.nom, user.prenom, user.telephone, user.bio]
      );

      const userId = Number(result.insertId);

      await connection.query(
        'INSERT INTO user_roles (utilisateur_id, role_id) VALUES (?, ?)',
        [userId, roleMap.get(user.role)]
      );

      await connection.query(
        `INSERT INTO user_locations (utilisateur_id, adresse, ville, code_postal, pays, ville_publique, adresse_publique, map_visible)
         VALUES (?, ?, ?, ?, 'Madagascar', TRUE, FALSE, FALSE)`,
        [userId, user.address, user.city, `10${String(userId).padStart(2, '0')}`]
      );

      if (user.role === 'admin') {
        await connection.query(
          `INSERT INTO admin_2fa (utilisateur_id, secret_chiffre, active)
           VALUES (?, ?, TRUE)`,
          [userId, 'BRIDGE-DEMO-2FA']
        );
      }

      if (user.role === 'client') {
        await connection.query(
          `INSERT INTO client_profiles (utilisateur_id, nom_affichage, entreprise, adresse_facturation)
           VALUES (?, ?, ?, ?)`,
          [userId, `${user.prenom} ${user.nom}`, `Entreprise ${user.nom}`, `${user.address}, ${user.city}, Madagascar`]
        );
      }

      if (user.role === 'freelance') {
        const [profileResult] = await connection.query(
          `INSERT INTO freelance_profiles (
             utilisateur_id,
             titre_professionnel,
             description,
             tarif_horaire_min,
             tarif_journalier_min,
             tarif_type,
             disponibilite
           )
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [userId, user.title, user.description, 60000 + userId * 2000, 180000 + userId * 5000, 'heure', 'disponible']
        );

        const freelanceProfileId = Number(profileResult.insertId);

        for (const domain of user.domains) {
          const domainId = await getOrCreateNamedEntity(connection, 'domaines', domain);
          await connection.query(
            'INSERT IGNORE INTO freelance_domaines (freelance_id, domaine_id) VALUES (?, ?)',
            [freelanceProfileId, domainId]
          );
        }

        for (const skill of user.skills) {
          const skillId = await getOrCreateNamedEntity(connection, 'competences', skill);
          await connection.query(
            'INSERT IGNORE INTO freelance_competences (freelance_id, competence_id, niveau) VALUES (?, ?, ?)',
            [freelanceProfileId, skillId, 'intermediaire']
          );
        }
      }
    }

    await connection.commit();

    console.log(
      JSON.stringify(
        {
          ok: true,
          totalUsers: usersToCreate.length,
          summary: {
            admin: 1,
            clients: 8,
            freelancers: 11,
          },
        },
        null,
        2
      )
    );
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
