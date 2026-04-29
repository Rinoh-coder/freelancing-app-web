//src/app/api.js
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

async function upload(path, { token, file }) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || 'Request failed');
  }

  return payload.data;
}

async function uploadMany(path, { token, files }) {
  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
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
  adminListFreelancers: (token, query = '') => request(`/admin/freelancers${query}`, { token }),
  adminListClients: (token, query = '') => request(`/admin/clients${query}`, { token }),
  adminListMissions: (token, query = '') => request(`/admin/missions${query}`, { token }),
  adminListConversations: (token, query = '') => request(`/admin/conversations${query}`, { token }),
  adminGetStats: (token) => request('/admin/stats', { token }),
  adminGetFreelancer: (token, userId) => request(`/admin/freelancers/${userId}`, { token }),
  adminGetClient: (token, userId) => request(`/admin/clients/${userId}`, { token }),
  adminGetMission: (token, missionId) => request(`/admin/missions/${missionId}`, { token }),
  adminGetConversation: (token, conversationId) => request(`/admin/conversations/${conversationId}`, { token }),
  adminSetConversationBlock: (token, conversationId, blocked) => request(`/admin/conversations/${conversationId}/block`, { method: 'PUT', token, body: { blocked } }),
  adminSetConversationVisibility: (token, conversationId, hidden) => request(`/admin/conversations/${conversationId}/visibility`, { method: 'PUT', token, body: { hidden } }),
  adminUpdateUserStatus: (token, userId, statut_compte) => request(`/admin/users/${userId}/status`, { method: 'PUT', token, body: { statut_compte } }),
  adminDeleteUser: (token, userId) => request(`/admin/users/${userId}`, { method: 'DELETE', token }),
  adminDeleteMission: (token, missionId) => request(`/admin/missions/${missionId}`, { method: 'DELETE', token }),
  getMissionById: (token, missionId) => request(`/missions/${missionId}`, { token }),
  getLocation: (token) => request('/locations/me', { token }),
  updateLocation: (token, body) => request('/locations/me', { method: 'PUT', token, body }),
  listFreelancers: (token, query = '') => request(`/freelancers${query}`, { token }),
  listVisibleClients: (token) => request('/clients/visible', { token }),
  getMyClientProfile: (token) => request('/clients/me', { token }),
  updateMyClientProfile: (token, body) => request('/clients/me', { method: 'PUT', token, body }),
  getFreelancerById: (token, userId) => request(`/freelancers/${userId}`, { token }),
  getMyFreelancerDashboard: (token, period = 'month') => request(`/freelancers/me/dashboard?period=${encodeURIComponent(period)}`, { token }),
  updateMyFreelancerProfile: (token, body) => request('/freelancers/me', { method: 'PUT', token, body }),
  addFreelanceDomains: (token, domaines) => request('/freelancers/me/domains', { method: 'POST', token, body: { domaines } }),
  addFreelanceSkills: (token, competences) => request('/freelancers/me/skills', { method: 'POST', token, body: { competences } }),
  createPortfolioItem: (token, body) => request('/freelancers/me/portfolio', { method: 'POST', token, body }),
  updatePortfolioItem: (token, itemId, body) => request(`/freelancers/me/portfolio/${itemId}`, { method: 'PUT', token, body }),
  deletePortfolioItem: (token, itemId) => request(`/freelancers/me/portfolio/${itemId}`, { method: 'DELETE', token }),
  togglePortfolioLike: (token, itemId) => request(`/freelancers/portfolio/${itemId}/reactions`, { method: 'POST', token }),
  listMissions: (token, query = '') => request(`/missions${query}`, { token }),
  createMission: (token, body) => request('/missions', { method: 'POST', token, body }),
  updateMission: (token, missionId, body) => request(`/missions/${missionId}`, { method: 'PUT', token, body }),
  deleteMission: (token, missionId) => request(`/missions/${missionId}`, { method: 'DELETE', token }),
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
  reportConversation: (token, conversationId, body) => request(`/conversations/${conversationId}/report`, { method: 'POST', token, body }),
  listMissionProposals: (token, conversationId) => request(`/conversations/${conversationId}/mission-proposals`, { token }),
  createMissionProposal: (token, conversationId, body) => request(`/conversations/${conversationId}/mission-proposals`, { method: 'POST', token, body }),
  acceptMissionProposal: (token, proposalId) => request(`/conversations/mission-proposals/${proposalId}/accept`, { method: 'POST', token }),
  createMessage: (token, body) => request('/messages', { method: 'POST', token, body }),
  updateMessage: (token, messageId, body) => request(`/messages/${messageId}`, { method: 'PUT', token, body }),
  deleteMessage: (token, messageId) => request(`/messages/${messageId}`, { method: 'DELETE', token }),
  toggleMessageReaction: (token, messageId, emoji) => request(`/messages/${messageId}/reactions`, { method: 'POST', token, body: { emoji } }),
  attachMessageFiles: (token, messageId, files) => uploadMany(`/messages/${messageId}/files`, { token, files }),
  downloadMessageAttachment: async (token, fileId) => {
    const response = await fetch(`${API_BASE}/messages/attachments/${fileId}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.message || 'Request failed');
    }

    const blob = await response.blob();
    const contentDisposition = response.headers.get('content-disposition') || '';
    const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/i);
    const filename = filenameMatch?.[1] || `attachment-${fileId}`;
    return { blob, filename, mimeType: response.headers.get('content-type') || blob.type || 'application/octet-stream' };
  },
  listNews: (token) => request('/news', { token }),
  getMyWallet: (token) => request('/payments/wallet/me', { token }),
  topUpWallet: (token, body) => request('/payments/wallet/topup', { method: 'POST', token, body }),
  withdrawWallet: (token, body) => request('/payments/wallet/withdraw', { method: 'POST', token, body }),
  listTransactions: (token, query = '') => request(`/payments/transactions${query}`, { token }),
  listPayments: (token, query = '') => request(`/payments${query}`, { token }),
  createPayment: (token, body) => request('/payments', { method: 'POST', token, body }),
  downloadPaymentReceipt: async (token, paymentId) => {
    const response = await fetch(`${API_BASE}/payments/${paymentId}/receipt`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.message || 'Request failed');
    }
    const blob = await response.blob();
    return {
      blob,
      filename: `receipt-${paymentId}.pdf`,
      mimeType: response.headers.get('content-type') || 'application/pdf',
    };
  },
  conversationStreamUrl: (token) => `${API_BASE}/conversations/stream?token=${encodeURIComponent(token)}`,
  uploadAvatar: (token, file) => upload('/files/upload', { token, file }),
  uploadPortfolioEvidence: (token, file) => upload('/files/portfolio-upload', { token, file }),
};

export { API_BASE };
