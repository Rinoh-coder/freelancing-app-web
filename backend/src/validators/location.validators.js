export const locationSchemas = {
  updateLocation: {
    ville: { required: false, type: 'string', minLength: 2 },
    adresse: { required: false, type: 'string', minLength: 3 },
    code_postal: { required: false, type: 'string', minLength: 2 },
    pays: { required: false, type: 'string', minLength: 2 },
    ville_publique: { required: false, type: 'boolean' },
    adresse_publique: { required: false, type: 'boolean' },
    map_visible: { required: false, type: 'boolean' },
  },
};
