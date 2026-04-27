export const userSchemas = {
  updateProfile: {
    nom: { required: false, type: 'string', minLength: 2 },
    prenom: { required: false, type: 'string', minLength: 2 },
    telephone: { required: false, type: 'string', minLength: 6 },
    bio: { required: false, type: 'string', minLength: 2 },
    photo_profil_url: { required: false, type: 'string', minLength: 4 },
  },
  addRole: {
    role: { required: true, type: 'string', enum: ['client', 'freelance'] },
  },
  toggleFollow: {
    target_user_id: { required: true, type: 'number' },
  },
};
