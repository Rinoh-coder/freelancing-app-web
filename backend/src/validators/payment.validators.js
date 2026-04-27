export const paymentSchemas = {
  create: {
    mission_id: { required: true, type: 'number' },
    montant: { required: true, type: 'number' },
    methode: { required: true, type: 'string', minLength: 2 },
  },
  updateStatus: {
    statut: { required: true, type: 'string', enum: ['en_attente', 'complete', 'echoue', 'rembourse'] },
  },
};
