// mission.service.js
function buildPageMeta(query) {
  return {
    page: Number(query.page || 1),
    limit: Number(query.limit || 10),
  };
}

export const missionService = {
  list(filters) {
    return {
      items: [],
      filters,
      meta: buildPageMeta(filters),
    };
  },
};
