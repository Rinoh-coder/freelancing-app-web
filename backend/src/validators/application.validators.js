export const applicationSchemas = {
  create: {
    mission_id: { required: true, type: 'number' },
  },
  update: {
    statut: { required: true, type: 'string', enum: ['envoyee', 'retenue', 'refusee'] },
  },
};
