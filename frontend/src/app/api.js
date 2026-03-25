const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || 'Request failed');
  }

  return payload.data;
}

export const api = {
  login: (body) => request('/auth/login', { method: 'POST', body }),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  me: (token) => request('/auth/me', { token }),
  currentUser: (token) => request('/users/me', { token }),
  listMyFollows: (token) => request('/users/me/follows', { token }),
  toggleMyFollow: (token, target_user_id) => request('/users/me/follows/toggle', { method: 'POST', token, body: { target_user_id } }),
  getUserById: (token, userId) => request(`/users/${userId}`, { token }),
  listUserReviews: (token, userId) => request(`/users/${userId}/reviews`, { token }),
  updateUser: (token, body) => request('/users/me', { method: 'PUT', token, body }),
  adminListUsers: (token, query = '') => request(`/admin/users${query}`, { token }),
  getLocation: (token) => request('/locations/me', { token }),
  updateLocation: (token, body) => request('/locations/me', { method: 'PUT', token, body }),
  listFreelancers: (token, query = '') => request(`/freelancers${query}`, { token }),
  listVisibleClients: (token) => request('/clients/visible', { token }),
  getMyClientProfile: (token) => request('/clients/me', { token }),
  updateMyClientProfile: (token, body) => request('/clients/me', { method: 'PUT', token, body }),
  getFreelancerById: (token, userId) => request(`/freelancers/${userId}`, { token }),
  updateMyFreelancerProfile: (token, body) => request('/freelancers/me', { method: 'PUT', token, body }),
  addFreelanceDomains: (token, domaines) => request('/freelancers/me/domains', { method: 'POST', token, body: { domaines } }),
  addFreelanceSkills: (token, competences) => request('/freelancers/me/skills', { method: 'POST', token, body: { competences } }),
  listMissions: (token, query = '') => request(`/missions${query}`, { token }),
  createMission: (token, body) => request('/missions', { method: 'POST', token, body }),
  updateMission: (token, missionId, body) => request(`/missions/${missionId}`, { method: 'PUT', token, body }),
  listMissionApplications: (token, missionId) => request(`/missions/${missionId}/applications`, { token }),
  createApplication: (token, body) => request('/applications', { method: 'POST', token, body }),
  updateApplication: (token, applicationId, body) => request(`/applications/${applicationId}`, { method: 'PUT', token, body }),
  createReview: (token, body) => request('/reviews', { method: 'POST', token, body }),
  updateReview: (token, reviewId, body) => request(`/reviews/${reviewId}`, { method: 'PUT', token, body }),
  listConversations: (token) => request('/conversations', { token }),
  createConversation: (token, body) => request('/conversations', { method: 'POST', token, body }),
  deleteConversation: (token, conversationId) => request(`/conversations/${conversationId}`, { method: 'DELETE', token }),
  listMessages: (token, conversationId) => request(`/conversations/${conversationId}/messages`, { token }),
  markConversationRead: (token, conversationId) => request(`/conversations/${conversationId}/read`, { method: 'POST', token }),
  createMessage: (token, body) => request('/messages', { method: 'POST', token, body }),
  updateMessage: (token, messageId, body) => request(`/messages/${messageId}`, { method: 'PUT', token, body }),
  deleteMessage: (token, messageId) => request(`/messages/${messageId}`, { method: 'DELETE', token }),
  toggleMessageReaction: (token, messageId, emoji) => request(`/messages/${messageId}/reactions`, { method: 'POST', token, body: { emoji } }),
  listNews: (token) => request('/news', { token }),
  conversationStreamUrl: (token) => `${API_BASE}/conversations/stream?token=${encodeURIComponent(token)}`,
};
