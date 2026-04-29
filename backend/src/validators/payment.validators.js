export const paymentSchemas = {
  topup: {
    amount: { required: true, type: 'number' },
    method: { required: true, type: 'string', enum: ['bank_card'] },
    cardholder_name: { required: false, type: 'string' },
    card_number: { required: false, type: 'string' },
    expiry_month: { required: false, type: 'number' },
    expiry_year: { required: false, type: 'number' },
    cvv: { required: false, type: 'string' },
    account_password: { required: true, type: 'string', minLength: 6 },
  },
  withdraw: {
    amount: { required: true, type: 'number' },
    method: { required: true, type: 'string', enum: ['bank_card'] },
    cardholder_name: { required: false, type: 'string' },
    card_number: { required: false, type: 'string' },
    expiry_month: { required: false, type: 'number' },
    expiry_year: { required: false, type: 'number' },
    cvv: { required: false, type: 'string' },
    account_password: { required: true, type: 'string', minLength: 6 },
  },
  create: {
    mission_id: { required: true, type: 'number' },
    beneficiaire_id: { required: true, type: 'number' },
    montant: { required: true, type: 'number' },
    methode: { required: true, type: 'string', enum: ['wallet_transfer'] },
    account_password: { required: true, type: 'string', minLength: 6 },
  },
  transactions: {
    from: { required: false, type: 'string' },
    to: { required: false, type: 'string' },
    profile_id: { required: false, type: 'number' },
  },
  updateStatus: {
    statut: { required: true, type: 'string', enum: ['en_attente', 'complete', 'echoue', 'rembourse'] },
  },
};
