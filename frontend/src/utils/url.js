const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const API_ORIGIN = API_BASE.replace(/\/api\/?$/i, '');

export function resolvePhotoUrl(value) {
  if (!value) return '';

  let normalized = String(value).trim();

  if (normalized.startsWith('data:')) {
    return normalized;
  }

  if (normalized.includes('/api/uploads/')) {
    normalized = normalized.replace('/api/uploads/', '/uploads/');
  }

  if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
    return normalized;
  }

  if (normalized.startsWith('uploads/')) {
    normalized = `/${normalized}`;
  }

  if (normalized.startsWith('/')) return `${API_ORIGIN}${normalized}`;
  return `${API_ORIGIN}/${normalized}`;
}

export { API_ORIGIN };
