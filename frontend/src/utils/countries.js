const REGION_BLACKLIST = new Set(['AC', 'EU', 'QO', 'TA', 'UN', 'XA', 'XB']);

function getRegionDisplayNames() {
  try {
    return new Intl.DisplayNames(['fr'], { type: 'region' });
  } catch {
    return null;
  }
}

function getRegionCodes() {
  try {
    if (typeof Intl.supportedValuesOf === 'function') {
      return Intl.supportedValuesOf('region');
    }
  } catch {}
  return [];
}

export function getCountryOptions(preferredCountries = [], includeAll = true) {
  const displayNames = getRegionDisplayNames();
  const countries = new Set();

  const add = (value) => {
    const normalized = String(value || '').trim();
    if (normalized) countries.add(normalized);
  };

  add('Madagascar');
  preferredCountries.forEach(add);

  if (includeAll && displayNames) {
    for (const code of getRegionCodes()) {
      if (!code || REGION_BLACKLIST.has(code)) continue;
      const country = displayNames.of(code);
      if (country && country !== code) add(country);
    }
  }

  return Array.from(countries).sort((a, b) => a.localeCompare(b, 'fr'));
}
