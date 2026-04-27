export const fileSchemas = {
  upload: {
    nom_original: { required: true, type: 'string', minLength: 2 },
    mime_type: { required: true, type: 'string', minLength: 3 },
  },
};
