export const reviewSchemas = {
  create: {
    cible_id: { required: true, type: 'number' },
    note: { required: true, type: 'number' },
    commentaire: { required: false, type: 'string', minLength: 2 },
    is_anonymous: { required: false, type: 'boolean' },
  },
  update: {
    note: { required: false, type: 'number' },
    commentaire: { required: false, type: 'string', minLength: 2 },
    is_anonymous: { required: false, type: 'boolean' },
  },
};
