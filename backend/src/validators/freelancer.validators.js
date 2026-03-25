export const freelancerSchemas = {
  updateProfile: {
    description: { required: false, type: 'string', minLength: 10 },
    titre_professionnel: { required: false, type: 'string', minLength: 2 },
    visible_dans_actualites: { required: false, type: 'boolean' },
  },
  domains: {
    domaines: { required: true, type: 'array' },
  },
  skills: {
    competences: { required: true, type: 'array' },
  },
  portfolioItem: {
    type_item: { required: true, type: 'string', enum: ['image', 'lien'] },
    titre: { required: true, type: 'string', minLength: 2 },
  },
  portfolioItemUpdate: {
    type_item: { required: false, type: 'string', enum: ['image', 'lien'] },
    titre: { required: false, type: 'string', minLength: 2 },
    description: { required: false, type: 'string', minLength: 2 },
  },
};
