export const missionSchemas = {
  createMission: {
    titre: { required: true, type: 'string', minLength: 3 },
    description: { required: true, type: 'string', minLength: 10 },
    visible_dans_actualites: { required: false, type: 'boolean' },
    mission_type: { required: false, type: 'string', enum: ['publication', 'directe'] },
    freelance_id: { required: false, type: 'number' },
  },
  updateMission: {
    titre: { required: false, type: 'string', minLength: 3 },
    description: { required: false, type: 'string', minLength: 10 },
    visible_dans_actualites: { required: false, type: 'boolean' },
  },
  updateMissionStatus: {
    statut: { required: true, type: 'string', enum: ['brouillon', 'ouverte', 'en_cours', 'terminee', 'annulee'] },
  },
  participants: {
    participants: { required: true, type: 'array' },
  },
};
