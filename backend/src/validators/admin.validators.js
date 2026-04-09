export const adminSchemas = {
  updateUserStatus: {
    statut_compte: { required: true, type: 'string', enum: ['actif', 'suspendu', 'archive'] },
  },
  updateReport: {
    statut: { required: true, type: 'string', enum: ['ouvert', 'traite'] },
  },
  sendMessage: {
    utilisateur_id: { required: true, type: 'number' },
    contenu: { required: true, type: 'string', minLength: 1 },
  },
  updateConversationBlock: {
    blocked: { required: true, type: 'boolean' },
  },
  updateConversationVisibility: {
    hidden: { required: true, type: 'boolean' },
  },
};
