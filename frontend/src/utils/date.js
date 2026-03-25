const DATE_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function normalizeDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value, fallback = 'Date non definie') {
  const date = normalizeDate(value);
  return date ? DATE_FORMATTER.format(date) : fallback;
}

export function formatDateTime(value, fallback = 'Date non definie') {
  const date = normalizeDate(value);
  return date ? DATE_TIME_FORMATTER.format(date) : fallback;
}

export function formatDateRange(startValue, endValue) {
  const start = normalizeDate(startValue);
  const end = normalizeDate(endValue);

  if (!start && !end) return 'Periode non definie';
  if (start && !end) return `A partir du ${DATE_FORMATTER.format(start)}`;
  if (!start && end) return `Jusqu'au ${DATE_FORMATTER.format(end)}`;

  return `Du ${DATE_FORMATTER.format(start)} au ${DATE_FORMATTER.format(end)}`;
}
