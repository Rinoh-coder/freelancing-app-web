export const missionSchemas = {
  createMission: {
    titre: { required: true, type: 'string', minLength: 3 },
    description: { required: true, type: 'string', minLength: 10 },
  },
  updateMission: {
    titre: { required: false, type: 'string', minLength: 3 },
    description: { required: false, type: 'string', minLength: 10 },
  },
  updateMissionStatus: {
    statut: { required: true, type: 'string', enum: ['brouillon', 'ouverte', 'en_cours', 'terminee', 'annulee'] },
  },
  participants: {
    participants: { required: true, type: 'array' },
  },
};
