import { pool } from '../config/db.js';
import { badRequest, forbidden, notFound } from '../utils/errors.js';

async function isUserClient(userId) {
  const [rows] = await pool.query(
    `SELECT 1
     FROM user_roles ur
     INNER JOIN roles r ON r.id = ur.role_id
     WHERE ur.utilisateur_id = ? AND r.code = 'client'
     LIMIT 1`,
    [userId]
  );
  return rows.length > 0;
}

async function getMissionOwner(missionId) {
  const [rows] = await pool.query('SELECT id, auteur_id, statut FROM missions WHERE id = ?', [missionId]);
  if (rows.length === 0) throw notFound('Mission not found');
  return { id: Number(rows[0].id), ownerId: Number(rows[0].auteur_id), statut: rows[0].statut };
}

async function ensureNotAlreadyParticipant(missionId, userId) {
  const [rows] = await pool.query(
    `SELECT 1
     FROM mission_participants
     WHERE mission_id = ? AND utilisateur_id = ? AND statut_participation = 'actif'
     LIMIT 1`,
    [missionId, userId]
  );
  if (rows.length > 0) throw badRequest('You are already a participant in this mission');
}

export const applicationService = {
  async create(userId, missionId) {
    const normalizedMissionId = Number(missionId);
    if (!Number.isFinite(normalizedMissionId)) throw badRequest('mission_id must be a number');

    const mission = await getMissionOwner(normalizedMissionId);
    if (mission.ownerId === Number(userId)) throw forbidden('You cannot apply to your own mission');
    if (mission.statut !== 'ouverte') throw badRequest('Applications are only allowed for open missions');

    await ensureNotAlreadyParticipant(normalizedMissionId, Number(userId));

    try {
      await pool.query(
        `INSERT INTO candidatures (mission_id, freelance_id, statut)
         VALUES (?, ?, 'envoyee')`,
        [normalizedMissionId, Number(userId)]
      );
    } catch (error) {
      if (error?.code === 'ER_DUP_ENTRY') {
        throw badRequest('You already applied to this mission');
      }
      throw error;
    }

    const [rows] = await pool.query(
      `SELECT c.id, c.mission_id, c.freelance_id, c.message, c.montant_propose, c.statut, c.created_at,
              u.nom, u.prenom
       FROM candidatures c
       INNER JOIN users u ON u.id = c.freelance_id
       WHERE c.mission_id = ? AND c.freelance_id = ?
       LIMIT 1`,
      [normalizedMissionId, Number(userId)]
    );

    return rows[0] || { mission_id: normalizedMissionId, freelance_id: Number(userId), statut: 'envoyee' };
  },

  async update(userId, candidatureId, statut) {
    const normalizedId = Number(candidatureId);
    if (!Number.isFinite(normalizedId)) throw badRequest('Application id must be a number');

    const [rows] = await pool.query(
      `SELECT c.id, c.mission_id, c.freelance_id, c.statut,
              m.auteur_id AS mission_owner_id
       FROM candidatures c
       INNER JOIN missions m ON m.id = c.mission_id
       WHERE c.id = ?
       LIMIT 1`,
      [normalizedId]
    );
    if (rows.length === 0) throw notFound('Application not found');

    const row = rows[0];
    const missionId = Number(row.mission_id);
    const freelancerId = Number(row.freelance_id);
    const ownerId = Number(row.mission_owner_id);
    const actorId = Number(userId);

    const actorIsClient = await isUserClient(actorId);
    const actorIsMissionOwner = ownerId === actorId;
    const actorIsApplicant = freelancerId === actorId;

    if (!actorIsMissionOwner && !actorIsApplicant) {
      throw forbidden('You cannot update this application');
    }

    if (actorIsClient && !actorIsMissionOwner) {
      throw forbidden('Only the mission owner can manage applications');
    }

    if (!actorIsClient && actorIsApplicant && statut !== 'refusee') {
      // Freelance can only cancel their own application.
      throw forbidden('You can only cancel your own application');
    }

    if (actorIsMissionOwner && statut === 'envoyee') {
      throw badRequest('Mission owner cannot set application back to envoyee');
    }

    await pool.query('UPDATE candidatures SET statut = ? WHERE id = ?', [statut, normalizedId]);

    if (actorIsMissionOwner && statut === 'retenue') {
      await pool.query(
        `INSERT IGNORE INTO mission_participants (mission_id, utilisateur_id, role_dans_mission, statut_participation)
         VALUES (?, ?, 'freelance', 'actif')`,
        [missionId, freelancerId]
      );

      // If the mission chat already exists, include the accepted freelancer.
      const [convRows] = await pool.query(
        `SELECT id
         FROM conversations
         WHERE type_conversation = 'mission' AND mission_id = ?
         LIMIT 1`,
        [missionId]
      );
      if (convRows.length > 0) {
        await pool.query(
          `INSERT IGNORE INTO conversation_participants (conversation_id, utilisateur_id, last_read_message_id)
           VALUES (?, ?, NULL)`,
          [Number(convRows[0].id), freelancerId]
        );
      }
    }

    const [fullRows] = await pool.query(
      `SELECT c.id, c.mission_id, c.freelance_id, c.message, c.montant_propose, c.statut, c.created_at,
              u.nom, u.prenom
       FROM candidatures c
       INNER JOIN users u ON u.id = c.freelance_id
       WHERE c.id = ?
       LIMIT 1`,
      [normalizedId]
    );

    return fullRows[0] || { id: normalizedId, mission_id: missionId, freelance_id: freelancerId, statut };
  },
};
