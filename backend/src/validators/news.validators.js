export const newsSchemas = {
  create: {
    titre: { required: true, type: 'string', minLength: 3 },
    contenu: { required: true, type: 'string', minLength: 10 },
  },
  update: {
    titre: { required: false, type: 'string', minLength: 3 },
    contenu: { required: false, type: 'string', minLength: 10 },
    statut: { required: false, type: 'string', enum: ['brouillon', 'publiee', 'archivee'] },
  },
};
