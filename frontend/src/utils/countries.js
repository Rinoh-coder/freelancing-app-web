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
  const countries = [
    "Afghanistan","Afrique du Sud","Albanie","Algérie","Allemagne","Andorre","Angola",
    "Arabie saoudite","Argentine","Arménie","Australie","Autriche","Azerbaïdjan",
    "Belgique","Bénin","Bhoutan","Biélorussie","Bolivie","Bosnie-Herzégovine","Botswana",
    "Brésil","Bulgarie","Burkina Faso","Burundi","Cambodge","Cameroun","Canada",
    "Cap-Vert","Chili","Chine","Chypre","Colombie","Comores","Congo","Corée du Sud",
    "Costa Rica","Côte d’Ivoire","Croatie","Cuba","Danemark","Djibouti","Égypte",
    "Émirats arabes unis","Équateur","Espagne","Estonie","États-Unis","Éthiopie",
    "Finlande","France","Gabon","Gambie","Géorgie","Ghana","Grèce","Guinée",
    "Haïti","Honduras","Hongrie","Inde","Indonésie","Irak","Iran","Irlande","Islande",
    "Israël","Italie","Jamaïque","Japon","Jordanie","Kenya","Koweït","Laos","Lettonie",
    "Liban","Libye","Lituanie","Luxembourg","Madagascar","Malaisie","Mali","Malte",
    "Maroc","Maurice","Mauritanie","Mexique","Monaco","Mongolie","Mozambique",
    "Namibie","Népal","Niger","Nigeria","Norvège","Nouvelle-Zélande","Ouganda",
    "Pakistan","Panama","Paraguay","Pays-Bas","Pérou","Philippines","Pologne",
    "Portugal","Qatar","Roumanie","Royaume-Uni","Russie","Rwanda","Sénégal",
    "Serbie","Singapour","Slovaquie","Slovénie","Somalie","Soudan","Sri Lanka",
    "Suède","Suisse","Syrie","Tanzanie","Tchad","Thaïlande","Togo","Tunisie",
    "Turquie","Ukraine","Uruguay","Venezuela","Vietnam","Zambie","Zimbabwe"
  ];

  // Supprimer doublons + trier
  const uniqueSorted = [...new Set(countries)].sort((a, b) =>
    a.localeCompare(b, 'fr', { sensitivity: 'base' })
  );

  // Gestion des pays prioritaires (ex: Madagascar)
  const preferred = preferredCountries.length
    ? preferredCountries
    : ['Madagascar'];

  const preferredSet = new Set(preferred);

  const top = uniqueSorted.filter((c) => preferredSet.has(c));
  const rest = uniqueSorted.filter((c) => !preferredSet.has(c));

  return includeAll ? [...top, ...rest] : top;
}