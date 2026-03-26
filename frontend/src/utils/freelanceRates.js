export const FREELANCE_RATE_FIELDS = {
  heure: 'tarif_horaire_min',
  jour: 'tarif_journalier_min',
  projet: 'tarif_projet_min',
};

export function getFreelanceRateField(rateType) {
  return FREELANCE_RATE_FIELDS[String(rateType || 'heure').toLowerCase()] || FREELANCE_RATE_FIELDS.heure;
}

export function getFreelanceRateLabel(rateType) {
  const type = String(rateType || 'heure').toLowerCase();
  if (type === 'jour') return 'jour';
  if (type === 'projet') return 'projet';
  return 'heure';
}

export function getFreelanceRateValue(source, rateType) {
  const field = getFreelanceRateField(rateType);
  const value = source?.[field];
  return value === null || value === undefined || value === '' ? 0 : Number(value);
}
