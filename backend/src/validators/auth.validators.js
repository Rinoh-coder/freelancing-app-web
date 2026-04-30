export const authSchemas = {
  register: {
    email: { required: true, type: 'string', minLength: 5 },
    password: { required: true, type: 'string', minLength: 8 },
    nom: { required: true, type: 'string', minLength: 1 }, // 2 → 1
    prenom: { required: false, type: 'string', minLength: 0 }, // 1 → 0 (ou supprimer minLength)
    accountType: { required: true, type: 'string', enum: ['client', 'freelance'] },
  },
  login: {
    email: { required: true, type: 'string', minLength: 5 },
    password: { required: true, type: 'string', minLength: 8 },
    accountType: { required: false, type: 'string', enum: ['client', 'freelance', 'admin'] },
  },
  forgotPassword: {
    email: { required: true, type: 'string', minLength: 5 },
  },
  resetPassword: {
    token: { required: true, type: 'string', minLength: 10 },
    password: { required: true, type: 'string', minLength: 8 },
  },
  verify2fa: {
    code: { required: true, type: 'string', minLength: 6 },
  },
  refresh: {
    refresh_token: { required: false, type: 'string', minLength: 20 },
  },
};
