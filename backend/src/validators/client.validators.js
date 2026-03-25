export const clientSchemas = {
  updateProfile: {
    nom_affichage: { required: false, type: 'string', minLength: 2 },
    entreprise: { required: false, type: 'string', minLength: 2 },
  },
};
