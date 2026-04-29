export const conversationSchemas = {
  createConversation: {
    type_conversation: { required: true, type: 'string', enum: ['directe', 'groupe', 'mission'] },
  },
  addParticipant: {
    utilisateur_id: { required: true, type: 'number' },
  },
  createMessage: {
    conversation_id: { required: true, type: 'number' },
    contenu: { required: false, type: 'string' },
  },
  updateMessage: {
    contenu: { required: true, type: 'string', minLength: 1 },
  },
  reactToMessage: {
    emoji: { required: true, type: 'string', minLength: 1 },
  },
  reportConversation: {
    description: { required: true, type: 'string', minLength: 10 },
  },
  createMissionProposal: {
    titre: { required: true, type: 'string', minLength: 3 },
    description: { required: true, type: 'string', minLength: 10 },
    budget: { required: true, type: 'number' },
    pays: { required: false, type: 'string' },
    date_debut_prevue: { required: false, type: 'string' },
    date_fin_prevue: { required: false, type: 'string' },
  },
};
