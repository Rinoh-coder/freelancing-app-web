
import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import.meta.env.VITE_API_URL
import { LandingPage } from '../pages/LandingPage.jsx';
import { LoginPage } from '../pages/LoginPage.jsx';
import { RegisterPage } from '../pages/RegisterPage.jsx';
import { AppWorkspace } from '../features/app/AppWorkspace.jsx';
import { ADMIN_NAV_ITEMS, CLIENT_NAV_ITEMS, FREELANCE_NAV_ITEMS } from '../features/app/workspaceNav.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';

const TOKEN_KEY = 'bridge_token';
const initialLogin = { email: '', password: '' };
const initialRegister = { fullName: '', email: '', password: '', accountType: 'client' };
const initialMission = { titre: '', description: '', domaine: '', pays: 'Madagascar', budget: '', date_debut_prevue: '', date_fin_prevue: '', applications_open: true, visible_dans_actualites: true };
const initialProfile = { fullName: '', telephone: '', bio: '', photoUrl: '' };
const initialClientProfile = { nom_affichage: '', visible_dans_actualites: true };
const initialFreelanceProfile = { titre_professionnel: '', description: '', disponibilite: 'disponible', domaines: '', competences: '', visible_dans_actualites: true, tarif_horaire_min: '', tarif_journalier_min: '', tarif_projet_min: '', tarif_type: 'heure', site_web: '' };
const initialPortfolioForm = {
  type_item: 'mix',
  titre: '',
  type_projet: '',
  domaine: '',
  date_debut: '',
  date_fin: '',
  periode: '',
  contexte: '',
  mission_detail: '',
  solution_apportee: '',
  realisation_concrete: '',
  resultats_impact: '',
  outils_competences: '',
  difficultes_solutions: '',
  preuves_visuelles: '',
  lien_externe: '',
  role_precis: '',
  description: '',
  image_url: '',
  video_url: '',
  image_file: null,
  video_file: null,
  external_url: '',
};

function buildPortfolioFormFromItem(item) {
  const periodValue = String(item?.periode || '').trim();
  const [startPart = '', endPart = ''] = periodValue.includes(' - ') ? periodValue.split(' - ') : [periodValue, ''];

  return {
    ...initialPortfolioForm,
    type_item: item?.type_item || 'mix',
    titre: item?.titre || '',
    type_projet: item?.type_projet || '',
    domaine: item?.domaine || '',
    date_debut: '',
    date_fin: '',
    periode: item?.periode || '',
    contexte: item?.contexte || '',
    mission_detail: item?.mission_detail || '',
    solution_apportee: item?.solution_apportee || '',
    realisation_concrete: item?.realisation_concrete || '',
    resultats_impact: item?.resultats_impact || '',
    outils_competences: item?.outils_competences || '',
    difficultes_solutions: item?.difficultes_solutions || '',
    preuves_visuelles: item?.preuves_visuelles || '',
    lien_externe: item?.lien_externe || item?.external_url || '',
    role_precis: item?.role_precis || '',
    image_url: item?.image_url || (item?.type_item === 'image' ? item?.media_url || '' : ''),
    video_url: item?.video_url || (item?.type_item === 'video' ? item?.media_url || '' : ''),
    image_file: null,
    video_file: null,
    external_url: item?.external_url || item?.lien_externe || '',
  };
}
const initialLocation = { ville: '', adresse: '', code_postal: '', pays: 'Madagascar', ville_publique: true, adresse_publique: false, map_visible: false };
const initialSearch = { keyword: '', minRating: '', minEngagement: '', minTarif: '', tarifType: '' };
const initialMissionSearch = { query: '', domain: '', city: '', country: 'Madagascar', status: '', dateFrom: '' };
const initialReviewForm = { note: 0, commentaire: '', is_anonymous: false };
const initialCardOperationForm = {
  operation: 'topup',
  amount: '',
  method: 'bank_card',
  cardholder_name: '',
  card_number: '',
  expiry_month: '',
  expiry_year: '',
  cvv: '',
  account_password: '',
};
const initialPaymentFilters = { from: '', to: '' };
const initialPaymentForm = {
  mission_id: '',
  beneficiaire_id: '',
  montant: '',
  account_password: '',
};

function useBridgeToken() {
  const [token, setToken] = useState(() => window.localStorage.getItem(TOKEN_KEY) || '');

  const updateToken = (value) => {
    setToken(value);
    if (value) window.localStorage.setItem(TOKEN_KEY, value);
    else window.localStorage.removeItem(TOKEN_KEY);
  };

  return [token, updateToken];
}

function splitCsv(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildFullName(nom, prenom) {
  return [prenom, nom].filter(Boolean).join(' ').trim();
}

function normalizeOptionalNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatOptionalRateInput(value) {
  return Number(value) > 0 ? value : '';
}

function splitFullName(fullName) {
  const cleaned = String(fullName || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return { nom: '', prenom: '' };
  const parts = cleaned.split(' ');
  if (parts.length === 1) return { nom: parts[0], prenom: '' };
  return {
    prenom: parts.slice(0, -1).join(' '),
    nom: parts.at(-1) || '',
  };
}

function normalizeFreelancer(freelancer) {
  return {
    id: freelancer.id,
    nom: freelancer.nom,
    prenom: freelancer.prenom,
    titre_professionnel: freelancer.titre_professionnel || freelancer.freelanceProfile?.titre_professionnel || '',
    description: freelancer.description || freelancer.freelanceProfile?.description || '',
    domaines: freelancer.domaines || freelancer.freelanceProfile?.domaines || [],
    competences: freelancer.competences || freelancer.freelanceProfile?.competences || [],
    note_moyenne: freelancer.note_moyenne || freelancer.freelanceProfile?.note_moyenne || 0,
    engagement_score: freelancer.engagement_score || freelancer.freelanceProfile?.engagement_score || 0,
    tarif_horaire_min: freelancer.tarif_horaire_min ?? freelancer.freelanceProfile?.tarif_horaire_min ?? null,
    tarif_journalier_min: freelancer.tarif_journalier_min ?? freelancer.freelanceProfile?.tarif_journalier_min ?? null,
    tarif_projet_min: freelancer.tarif_projet_min ?? freelancer.freelanceProfile?.tarif_projet_min ?? null,
    tarif_type: freelancer.tarif_type || freelancer.freelanceProfile?.tarif_type || 'heure',
    location: freelancer.location || { pays: 'Madagascar' },
  };
}

function normalizeMessage(message) {
  return {
    ...message,
    reactions: message.reactions || [],
    attachments: message.attachments || [],
    edited: Boolean(message.edited),
    deleted: Boolean(message.deleted),
    seenByOthers: Boolean(message.seenByOthers),
  };
}

function buildReviewForm(reviews, currentUserId) {
  const ownReviews = reviews.filter((item) => item.auteur_id === currentUserId);
  const fallbackReview = ownReviews[0] || null;

  return {
    note: fallbackReview ? Number(fallbackReview.note) : 0,
    commentaire: fallbackReview ? fallbackReview.commentaire || '' : '',
    is_anonymous: fallbackReview ? Boolean(fallbackReview.is_anonymous) : false,
  };
}

export default function App() {
  const [token, setToken] = useBridgeToken();
  const [publicView, setPublicView] = useState('landing');
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [registerForm, setRegisterForm] = useState(initialRegister);
  const [session, setSession] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [location, setLocation] = useState(initialLocation);
  const [freelancers, setFreelancers] = useState([]);
  const [clients, setClients] = useState([]);
  const [missions, setMissions] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [news, setNews] = useState([]);
  const [view, setView] = useState('news');
  const [freelanceDashboard, setFreelanceDashboard] = useState(null);
  const [dashboardPeriod, setDashboardPeriod] = useState('month');
  const [dashboardSection, setDashboardSection] = useState('overview');
  const [missionForm, setMissionForm] = useState(initialMission);
  const [messageText, setMessageText] = useState('');
  const [profileForm, setProfileForm] = useState(initialProfile);
  const [clientForm, setClientForm] = useState(initialClientProfile);
  const [freelanceForm, setFreelanceForm] = useState(initialFreelanceProfile);
  const [portfolioForm, setPortfolioForm] = useState(initialPortfolioForm);
  const [showPortfolioForm, setShowPortfolioForm] = useState(false);
  const [portfolioEditingItemId, setPortfolioEditingItemId] = useState(null);
  const [search, setSearch] = useState(initialSearch);
  const [missionSearch, setMissionSearch] = useState(initialMissionSearch);
  const [focusedFreelancer, setFocusedFreelancer] = useState(null);
  const [focusedFreelancerView, setFocusedFreelancerView] = useState('profile');
  const [portfolioFocusItemId, setPortfolioFocusItemId] = useState(null);
  const [selectedFreelancerReviews, setSelectedFreelancerReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState(initialReviewForm);
  const [walletData, setWalletData] = useState(null);
  const [payments, setPayments] = useState([]);
  const [cardOperationForm, setCardOperationForm] = useState(initialCardOperationForm);
  const [paymentFilters, setPaymentFilters] = useState(initialPaymentFilters);
  const [paymentForm, setPaymentForm] = useState(initialPaymentForm);
  const [followedFreelancers, setFollowedFreelancers] = useState([]);
  const [followedClients, setFollowedClients] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminFreelancers, setAdminFreelancers] = useState([]);
  const [adminClients, setAdminClients] = useState([]);
  const [adminMissions, setAdminMissions] = useState([]);
  const [adminConversations, setAdminConversations] = useState([]);
  const [adminStats, setAdminStats] = useState(null);
  const [adminFocus, setAdminFocus] = useState(null);
  const [adminReturnView, setAdminReturnView] = useState('admin-dashboard');
  const [loading, setLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [notificationState, setNotificationState] = useState({
    open: false,
    title: '',
    message: '',
    tone: 'primary',
  });
  const [confirmationState, setConfirmationState] = useState({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirmer',
    cancelLabel: 'Annuler',
    tone: 'danger',
    resolve: null,
  });

  function getFriendlyErrorMessage(error, fallback = 'Une erreur est survenue. Réessayez.') {
    const rawMessage = String(error?.message || '').trim();
    if (!rawMessage) return fallback;
    if (/^(Request failed|HTTP \d+|SyntaxError|ReferenceError|TypeError|RangeError|ValidationError)/i.test(rawMessage)) {
      return fallback;
    }
    if (/^ER_[A-Z_]+/i.test(rawMessage)) return fallback;
    if (rawMessage.length > 180) return fallback;
    return rawMessage;
  }

  function reportUiError(context, error, fallback) {
    console.error(context, error);
    setError(getFriendlyErrorMessage(error, fallback));
  }

  function openAdminFocus(kind, data) {
    setAdminReturnView((current) => (view === 'admin-focus' ? current : view));
    setAdminFocus({ kind, data });
    setView('admin-focus');
  }

  const workspaceKind = currentUser?.roles?.[0] || null;
  const allowedNavIds = useMemo(() => {
    if (workspaceKind === 'admin') return [...ADMIN_NAV_ITEMS.map((item) => item.id), ...(adminFocus ? ['admin-focus'] : [])];
    if (workspaceKind === 'freelance') return FREELANCE_NAV_ITEMS.map((item) => item.id);
    if (workspaceKind === 'client') return CLIENT_NAV_ITEMS.map((item) => item.id);
    return [];
  }, [workspaceKind, adminFocus]);

  const selectedConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === selectedConversationId) || null,
    [conversations, selectedConversationId]
  );
  const unreadMessageCount = useMemo(
    () => conversations.reduce((total, conversation) => total + Number(conversation.unreadCount || 0), 0),
    [conversations]
  );

  const existingFocusedReview = useMemo(
    () => selectedFreelancerReviews.find((item) => item.auteur_id === currentUser?.id) || null,
    [selectedFreelancerReviews, currentUser?.id]
  );

  async function bootstrap(activeToken) {
    setLoading(true);
    setError('');
  
    // ← safe déclarée ICI, avant le try
    const safe = (promise, fallback) => promise.catch((err) => {
      console.warn('bootstrap partial fail:', err.message);
      return fallback;
    });
  
    try {
      const [
        auth,
        user,
        userLocation,
        freelancerResult,
        clientResult,
        missionResult,
        conversationResult,
        newsResult,
        followResult,
        walletResult,
        transactionResult,
      ] = await Promise.all([
        api.me(activeToken),
        api.currentUser(activeToken),
        safe(api.getLocation(activeToken),        { ville: '', pays: 'Madagascar' }),
        safe(api.listFreelancers(activeToken),    { items: [] }),
        safe(api.listVisibleClients(activeToken), { items: [] }),
        safe(api.listMissions(activeToken),       { items: [] }),
        safe(api.listConversations(activeToken),  { items: [] }),
        safe(api.listNews(activeToken),           { items: [] }),
        safe(api.listMyFollows(activeToken),      { freelancers: [], clients: [] }),
        safe(api.getMyWallet(activeToken),        null),
        safe(api.listTransactions(activeToken),   { items: [] }),
      ]);

      const role = user.roles?.[0];
      let adminList = [];
      if (role === 'admin') {
        try {
          const res = await api.adminListUsers(activeToken);
          adminList = res.items || [];
        } catch {
          adminList = [];
        }
        await refreshAdminData(activeToken);
      }

      setSession(auth);
      setCurrentUser(user);
      setLocation(userLocation);
      setFreelancers(freelancerResult.items || []);
      setClients(clientResult.items || []);
      setMissions(missionResult.items || []);
      setConversations(conversationResult.items || []);
      setNews(newsResult.items || []);
      setWalletData(walletResult || null);
      setPayments(transactionResult.items || []);
      setFollowedFreelancers(followResult.freelancers || []);
      setFollowedClients(followResult.clients || []);
      setAdminUsers(adminList);
      setProfileForm({ fullName: buildFullName(user.nom, user.prenom), telephone: user.telephone || '', bio: user.bio || '', photoUrl: user.photo_profil_url || '' });
      setClientForm({
        nom_affichage: user.clientProfile?.nom_affichage || '',
        entreprise: user.clientProfile?.entreprise || '',
        visible_dans_actualites: Boolean(user.clientProfile?.visible_dans_actualites),
      });
      setFreelanceForm({
        titre_professionnel: user.freelanceProfile?.titre_professionnel || '',
        description: user.freelanceProfile?.description || '',
        disponibilite: user.freelanceProfile?.disponibilite || 'disponible',
        visible_dans_actualites: Boolean(user.freelanceProfile?.visible_dans_actualites),
        domaines: (user.freelanceProfile?.domaines || []).join(', '),
        competences: (user.freelanceProfile?.competences || []).join(', '),
        tarif_horaire_min: formatOptionalRateInput(user.freelanceProfile?.tarif_horaire_min),
        tarif_journalier_min: formatOptionalRateInput(user.freelanceProfile?.tarif_journalier_min),
        tarif_projet_min: formatOptionalRateInput(user.freelanceProfile?.tarif_projet_min),
        tarif_type: user.freelanceProfile?.tarif_type || 'heure',
        site_web: user.freelanceProfile?.site_web || '',
      });
      setFocusedFreelancer(null);
      setSelectedFreelancerReviews([]);
      setReviewForm(buildReviewForm([], user.id));
      setAdminFocus(null);
      setView(role === 'admin' ? 'admin-dashboard' : 'news');
      if (role === 'freelance') {
        const dashboardResult = await api.getMyFreelancerDashboard(activeToken, dashboardPeriod);
        setFreelanceDashboard(dashboardResult);
      }

      if ((conversationResult.items || []).length > 0) {
        setSelectedConversationId((current) => current || conversationResult.items[0].id);
      }
    } catch (requestError) {
      console.error('BOOTSTRAP ERROR DETAIL:', requestError.message, requestError);
      reportUiError('bootstrap failed', requestError);
      setToken('');
    } finally {
      setLoading(false);
    }
  }

  async function refreshFreelancers(activeToken = token, params = search) {
    const query = new URLSearchParams();
    if (params.keyword) query.set('keyword', params.keyword);
    if (params.minRating) query.set('minRating', params.minRating);
    if (params.minEngagement) query.set('minEngagement', params.minEngagement);
    if (params.minTarif) query.set('minTarif', params.minTarif);
    if (params.tarifType) query.set('tarifType', params.tarifType);
    const result = await api.listFreelancers(activeToken, query.toString() ? `?${query.toString()}` : '');
    setFreelancers(result.items || []);
  }

  async function refreshMissions(activeToken = token, params = missionSearch) {
    const query = new URLSearchParams();
    if (params.query) query.set('query', params.query);
    if (params.domain) query.set('domain', params.domain);
    if (params.city) query.set('city', params.city);
    if (params.country) query.set('country', params.country);
    if (params.status) query.set('status', params.status);
    if (params.dateFrom) query.set('dateFrom', params.dateFrom);
    const result = await api.listMissions(activeToken, query.toString() ? `?${query.toString()}` : '');
    setMissions(result.items || []);
  }

  async function refreshConversations(activeToken = token) {
    const result = await api.listConversations(activeToken);
    setConversations(result.items || []);
    if (!selectedConversationId && (result.items || []).length > 0) {
      setSelectedConversationId(result.items[0].id);
    }
  }

  async function refreshFollows(activeToken = token) {
    const result = await api.listMyFollows(activeToken);
    setFollowedFreelancers(result.freelancers || []);
    setFollowedClients(result.clients || []);
  }

  async function refreshWalletData(activeToken = token, filters = paymentFilters) {
    const query = new URLSearchParams();
    if (filters.from) query.set('from', filters.from);
    if (filters.to) query.set('to', filters.to);
    const [walletResult, transactionResult] = await Promise.all([
      api.getMyWallet(activeToken),
      api.listTransactions(activeToken, query.toString() ? `?${query.toString()}` : ''),
    ]);
    setWalletData(walletResult || null);
    setPayments(transactionResult.items || []);
  }

  function handleAdminOpenConversation(conversationId) {
    setSelectedConversationId(conversationId);
    setView('messages');
  }

  async function refreshAdminData(activeToken = token) {
    if (!activeToken) return;
    try {
      const [usersRes, freelancersRes, clientsRes, missionsRes, convRes, statsRes] = await Promise.all([
        api.adminListUsers(activeToken),
        api.adminListFreelancers(activeToken),
        api.adminListClients(activeToken),
        api.adminListMissions(activeToken),
        api.adminListConversations(activeToken),
        api.adminGetStats(activeToken),
      ]);
      setAdminUsers(usersRes.items || []);
      setAdminFreelancers(freelancersRes.items || []);
      setAdminClients(clientsRes.items || []);
      setAdminMissions(missionsRes.items || []);
      setAdminConversations(convRes.items || []);
      setAdminStats(statsRes || null);
    } catch (err) {
      console.error('Admin data refresh failed', err);
    }
  }

  async function handleAdminSetStatus(userId, statut) {
    const isArchive = statut === 'archive';
    const isSuspend = statut === 'suspendu';
    const confirmed = await confirmDangerousAction({
      title: isArchive ? 'Archiver le compte' : isSuspend ? 'Suspendre le compte' : 'Modifier le statut du compte',
      message: isArchive
        ? 'Ce compte sera archive et ne sera plus actif sur la plateforme. Continuer ?'
        : isSuspend
          ? 'Ce compte sera suspendu et ne pourra plus agir sur la plateforme. Continuer ?'
          : 'Le statut de ce compte va etre modifie. Confirmez-vous cette action ?',
      confirmLabel: isArchive ? 'Archiver' : isSuspend ? 'Suspendre' : 'Confirmer',
      tone: isArchive || isSuspend ? 'danger' : 'primary',
    });
    if (!confirmed) return;

    try {
      await api.adminUpdateUserStatus(token, userId, statut);
      await refreshAdminData();
      setFeedback(`Statut mis à jour (${statut}).`);
    } catch (err) {
      reportUiError('admin action failed', err);
    }
  }

  async function handleAdminDeleteUser(userId) {
    const confirmed = await confirmDangerousAction({
      title: 'Supprimer le profil',
      message: 'Ce profil sera supprime definitivement de la plateforme. Cette action est irreversible.',
      confirmLabel: 'Supprimer definitivement',
      tone: 'danger',
    });
    if (!confirmed) return;

    try {
      await api.adminDeleteUser(token, userId);
      await refreshAdminData();
      setFeedback('Profil supprim�.');
    } catch (err) {
      reportUiError('admin action failed', err);
    }
  }

  async function handleAdminOpenFreelancer(userId) {
    try {
      const detail = await api.adminGetFreelancer(token, userId);
      openAdminFocus('freelancer', detail);
    } catch (err) {
      reportUiError('admin action failed', err);
    }
  }

  async function handleAdminOpenClient(userId) {
    try {
      const detail = await api.adminGetClient(token, userId);
      openAdminFocus('client', detail);
    } catch (err) {
      reportUiError('admin action failed', err);
    }
  }

  async function handleAdminOpenMission(missionId) {
    try {
      const detail = await api.adminGetMission(token, missionId);
      openAdminFocus('mission', detail);
    } catch (err) {
      reportUiError('admin action failed', err);
    }
  }

  async function handleAdminOpenConversationDetail(conversationId) {
    try {
      const detail = await api.adminGetConversation(token, conversationId);
      openAdminFocus('conversation', detail);
    } catch (err) {
      reportUiError('admin action failed', err);
    }
  }

  async function handleAdminDeleteMission(missionId) {
    const confirmed = await confirmDangerousAction({
      title: 'Supprimer la mission',
      message: 'Cette mission sera supprimee definitivement. Cette action est irreversible.',
      confirmLabel: 'Supprimer definitivement',
      tone: 'danger',
    });
    if (!confirmed) return;

    try {
      await api.adminDeleteMission(token, missionId);
      await refreshAdminData();
      setFeedback('Mission supprim�e.');
    } catch (err) {
      reportUiError('admin action failed', err);
    }
  }

  async function handleAdminToggleConversationBlock(conversation) {
    if (!conversation?.id) return;
    const blocked = !Boolean(conversation.blocked || conversation.blocked_at);
    const confirmed = await confirmDangerousAction({
      title: blocked ? 'Bloquer la discussion' : 'Debloquer la discussion',
      message: blocked
        ? 'Les participants ne pourront plus echanger dans cette discussion tant qu elle est bloquee. Continuer ?'
        : 'La discussion sera debloquee et les participants pourront a nouveau envoyer des messages. Continuer ?',
      confirmLabel: blocked ? 'Bloquer' : 'Debloquer',
      tone: blocked ? 'danger' : 'primary',
    });
    if (!confirmed) return;

    try {
      await api.adminSetConversationBlock(token, conversation.id, blocked);
      await Promise.all([refreshAdminData(), refreshConversations()]);
      setFeedback(blocked ? 'Discussion bloqu�e.' : 'Discussion d�bloqu�e.');
    } catch (err) {
      reportUiError('admin action failed', err);
    }
  }

  async function handleAdminToggleConversationVisibility(conversation) {
    if (!conversation?.id) return;
    const hidden = !Boolean(conversation.hidden || conversation.hidden_at);
    const confirmed = await confirmDangerousAction({
      title: hidden ? 'Masquer la discussion' : 'Reafficher la discussion',
      message: hidden
        ? 'Cette discussion sera masquee pour la moderation et les vues listees. Continuer ?'
        : 'Cette discussion sera de nouveau visible dans les vues de moderation. Continuer ?',
      confirmLabel: hidden ? 'Masquer' : 'Reafficher',
      tone: hidden ? 'danger' : 'primary',
    });
    if (!confirmed) return;

    try {
      await api.adminSetConversationVisibility(token, conversation.id, hidden);
      await Promise.all([refreshAdminData(), refreshConversations()]);
      setFeedback(hidden ? 'Discussion masqu�e.' : 'Discussion r�affich�e.');
    } catch (err) {
      reportUiError('admin action failed', err);
    }
  }

  async function refreshFreelanceDashboard(activeToken = token, period = dashboardPeriod) {
    if (!activeToken || workspaceKind !== 'freelance') return;
    const result = await api.getMyFreelancerDashboard(activeToken, period);
    setFreelanceDashboard(result);
  }

  async function refreshCurrentUser(activeToken = token) {
    if (!activeToken) return null;
    const user = await api.currentUser(activeToken);
    setCurrentUser(user);
    return user;
  }

  async function handleCreatePortfolioItem(event) {
    event.preventDefault();
  if (workspaceKind !== 'freelance') return;

    if (!portfolioForm.image_url && !portfolioForm.image_file && !portfolioForm.external_url && !portfolioForm.lien_externe) {
      throw new Error("Ajoutez au moins une preuve visuelle ou un lien externe avant d'enregistrer.");
    }
    if (!portfolioForm.external_url && !portfolioForm.lien_externe && !portfolioForm.image_url && !portfolioForm.image_file) {
      throw new Error("Ajoutez un lien de preuve avant d'enregistrer.");
    }

    let imageUrl = portfolioForm.image_url || '';

    if (portfolioForm.image_file) {
      const uploadedImage = await api.uploadPortfolioEvidence(token, portfolioForm.image_file);
      imageUrl = uploadedImage.path || uploadedImage.url || '';
    }

    const period = [
      portfolioForm.date_debut ? new Date(portfolioForm.date_debut).toLocaleDateString('fr-FR') : '',
      portfolioForm.date_fin ? new Date(portfolioForm.date_fin).toLocaleDateString('fr-FR') : '',
    ].filter(Boolean).join(' - ');

    const proofType = imageUrl ? (portfolioForm.external_url || portfolioForm.lien_externe ? 'mix' : 'image') : 'lien';

    const payload = {
      ...portfolioForm,
      type_item: proofType,
      image_file: undefined,
      video_file: undefined,
      video_url: undefined,
      periode: portfolioForm.periode || period || null,
      image_url: imageUrl || null,
      media_url: imageUrl || null,
      external_url: portfolioForm.external_url || portfolioForm.lien_externe || null,
      description: portfolioForm.description || null,
      preuves_visuelles: portfolioForm.preuves_visuelles || null,
      lien_externe: portfolioForm.lien_externe || null,
    };

    if (portfolioEditingItemId) {
      await api.updatePortfolioItem(token, portfolioEditingItemId, payload);
    } else {
      await api.createPortfolioItem(token, payload);
    }

    const user = await refreshCurrentUser();
    setCurrentUser(user || currentUser);
    await refreshFreelancers();
    setPortfolioForm(initialPortfolioForm);
    setPortfolioEditingItemId(null);
    setShowPortfolioForm(false);
    setFeedback(portfolioEditingItemId ? 'Portfolio modifie.' : 'Portfolio ajoute.');
  }

  function handleEditPortfolioItem(item) {
    setPortfolioEditingItemId(item.id);
    setPortfolioForm(buildPortfolioFormFromItem(item));
    setShowPortfolioForm(true);
  }

  async function handleTogglePortfolioLike(itemId, ownerId) {
    if (!itemId) return;
    await api.togglePortfolioLike(token, itemId);
    await refreshFreelancers();

    if (Number(ownerId) === Number(currentUser?.id)) {
      const user = await refreshCurrentUser();
      setCurrentUser(user || currentUser);
      return;
    }

    if (focusedFreelancer && Number(focusedFreelancer.id) === Number(ownerId)) {
      const detail = await api.getFreelancerById(token, ownerId);
      setFocusedFreelancer(detail);
    }
  }

  function handleOpenPortfolioForm() {
    setPortfolioEditingItemId(null);
    setPortfolioForm(initialPortfolioForm);
    setShowPortfolioForm(true);
  }

  function handleClosePortfolioForm() {
    setPortfolioEditingItemId(null);
    setShowPortfolioForm(false);
  }

  function upsertConversation(nextConversation) {
    if (!nextConversation?.id) return;
    setConversations((current) => {
      const existing = current.find((conversation) => conversation.id === nextConversation.id);
      if (!existing) {
        return [nextConversation, ...current];
      }

      const existingLast = existing.lastMessage || null;
      const nextLast = nextConversation.lastMessage || null;
      const lastMessageChanged =
        (existingLast?.created_at || null) !== (nextLast?.created_at || null) ||
        (existingLast?.contenu || null) !== (nextLast?.contenu || null);

      // Do not treat "read/unread" changes as activity: clicking a conversation should not reorder it.
      const updatedAtChanged =
        existing.updated_at && nextConversation.updated_at
          ? String(existing.updated_at) !== String(nextConversation.updated_at)
          : false;

      const activity = lastMessageChanged || updatedAtChanged;

      if (!activity) {
        return current.map((conversation) =>
          conversation.id === nextConversation.id ? { ...conversation, ...nextConversation } : conversation
        );
      }

      const updated = current.map((conversation) =>
        conversation.id === nextConversation.id ? { ...conversation, ...nextConversation } : conversation
      );

      const freshConversation = updated.find((conversation) => conversation.id === nextConversation.id);
      return [freshConversation, ...updated.filter((conversation) => conversation.id !== nextConversation.id)];
    });
  }

  function upsertIncomingMessage(incomingMessage) {
    if (!incomingMessage?.id) return;
    setMessages((current) => {
      if (current.some((message) => message.id === incomingMessage.id)) {
        return current;
      }

      return [
        ...current,
        normalizeMessage(incomingMessage),
      ];
    });
  }

  function replaceMessage(nextMessage) {
    if (!nextMessage?.id) return;
    setMessages((current) =>
      current.map((message) => (message.id === nextMessage.id ? normalizeMessage({ ...message, ...nextMessage }) : message))
    );
  }

  function markMessagesSeen(lastReadMessageId, readerId, conversationId) {
    if (!lastReadMessageId || readerId === currentUser?.id || Number(selectedConversationId) !== Number(conversationId)) return;

    setMessages((current) =>
      current.map((message) =>
        message.author?.id === currentUser?.id && message.id <= lastReadMessageId
          ? { ...message, seenByOthers: true }
          : message
      )
    );
  }

  function confirmDangerousAction({
    title = 'Confirmation requise',
    message,
    confirmLabel = 'Confirmer',
    cancelLabel = 'Annuler',
    tone = 'danger',
  }) {
    return new Promise((resolve) => {
      setConfirmationState({
        open: true,
        title,
        message,
        confirmLabel,
        cancelLabel,
        tone,
        resolve,
      });
    });
  }

  function closeConfirmation(confirmed = false) {
    const resolveConfirmation = confirmationState.resolve;
    setConfirmationState({
      open: false,
      title: '',
      message: '',
      confirmLabel: 'Confirmer',
      cancelLabel: 'Annuler',
      tone: 'danger',
      resolve: null,
    });
    resolveConfirmation?.(confirmed);
  }

  function removeConversationLocally(conversationId) {
    const normalizedConversationId = Number(conversationId);
    let nextSelectedConversationId = null;

    setConversations((current) => {
      const remaining = current.filter((conversation) => Number(conversation.id) !== normalizedConversationId);
      nextSelectedConversationId = remaining[0]?.id || null;
      return remaining;
    });
    setMessages((current) => current.filter((message) => Number(message.conversation_id) !== normalizedConversationId));
    setSelectedConversationId((currentSelectedId) => {
      if (Number(currentSelectedId) !== normalizedConversationId) {
        return currentSelectedId;
      }

      return nextSelectedConversationId;
    });
  }

  useEffect(() => {
    if (token) bootstrap(token);
  }, [token]);

  useEffect(() => {
    if (!token || !workspaceKind || allowedNavIds.length === 0) return;
    if (!allowedNavIds.includes(view)) {
      setView(allowedNavIds[0]);
    }
  }, [token, workspaceKind, view, allowedNavIds]);

  useEffect(() => {
    if (!token || workspaceKind !== 'freelance' || view !== 'dashboard') return;
    refreshFreelanceDashboard(token, dashboardPeriod).catch((requestError) => reportUiError('freelance dashboard refresh failed', requestError));
  }, [token, workspaceKind, view, dashboardPeriod]);

  useEffect(() => {
    if (!token || !currentUser) return undefined;

    const refreshSnapshot = () => {
      refreshCurrentUser(token).catch(() => {});
      if (workspaceKind === 'freelance') {
        refreshFreelanceDashboard(token, dashboardPeriod).catch(() => {});
      }
    };

    const intervalId = window.setInterval(refreshSnapshot, 60000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') refreshSnapshot();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [token, currentUser, workspaceKind, dashboardPeriod]);

  useEffect(() => {
    if (!token || !selectedConversationId || view !== 'messages') return;

    api
      .listMessages(token, selectedConversationId)
      .then(async (result) => {
        setMessages((result.items || []).map(normalizeMessage));
        if (workspaceKind !== 'admin') {
          const summary = await api.markConversationRead(token, selectedConversationId);
          if (summary) {
            upsertConversation(summary);
          }
        }
      })
      .catch((requestError) => reportUiError('request failed', requestError));
  }, [token, selectedConversationId, view]);

  useEffect(() => {
    if (!token || !currentUser?.id) return undefined;

    const source = new EventSource(api.conversationStreamUrl(token));

    const handleMessageCreated = async (event) => {
      const incomingMessage = JSON.parse(event.data);

      if (Number(incomingMessage.conversation_id) === Number(selectedConversationId)) {
        upsertIncomingMessage(incomingMessage);

        if (incomingMessage.author?.id !== currentUser.id && view === 'messages') {
          try {
            const summary = await api.markConversationRead(token, incomingMessage.conversation_id);
            if (summary) upsertConversation(summary);
          } catch (requestError) {
            reportUiError('bootstrap failed', requestError);
          }
        }
      }
    };

    const handleMessageUpdated = (event) => {
      const updatedMessage = JSON.parse(event.data);
      if (Number(updatedMessage.conversation_id) === Number(selectedConversationId)) {
        replaceMessage(updatedMessage);
      }
    };

    const handleConversationSnapshot = (event) => {
      const snapshot = JSON.parse(event.data);
      upsertConversation(snapshot);
    };

    const handleConversationRead = (event) => {
      const payload = JSON.parse(event.data);
      markMessagesSeen(payload.lastReadMessageId, payload.readerId, payload.conversationId);
    };

    const handleConversationDeleted = (event) => {
      const payload = JSON.parse(event.data);
      removeConversationLocally(payload.conversationId);
    };

    source.addEventListener('message_created', handleMessageCreated);
    source.addEventListener('message_updated', handleMessageUpdated);
    source.addEventListener('conversation_snapshot', handleConversationSnapshot);
    source.addEventListener('conversation_read', handleConversationRead);
    source.addEventListener('conversation_deleted', handleConversationDeleted);
    source.onerror = () => {};

    return () => {
      source.removeEventListener('message_created', handleMessageCreated);
      source.removeEventListener('message_updated', handleMessageUpdated);
      source.removeEventListener('conversation_snapshot', handleConversationSnapshot);
      source.removeEventListener('conversation_read', handleConversationRead);
      source.removeEventListener('conversation_deleted', handleConversationDeleted);
      source.close();
    };
  }, [token, currentUser?.id, selectedConversationId, view]);

  useEffect(() => {
    const baseTitle = 'Bridge';
    if (unreadMessageCount > 0) {
      document.title = `(${unreadMessageCount > 99 ? '99+' : unreadMessageCount}) ${baseTitle}`;
      return () => {
        document.title = baseTitle;
      };
    }
    document.title = baseTitle;
    return undefined;
  }, [unreadMessageCount]);

  useEffect(() => {
    if (!feedback) return;
    setNotificationState({
      open: true,
      title: 'Information',
      message: feedback,
      tone: 'primary',
    });
    setFeedback('');
  }, [feedback]);

  useEffect(() => {
    if (!error) return;
    setNotificationState({
      open: true,
      title: 'Attention',
      message: error,
      tone: 'danger',
    });
    setError('');
  }, [error]);

  function closeNotification() {
    setNotificationState({
      open: false,
      title: '',
      message: '',
      tone: 'primary',
    });
  }

  // Remettre cette fonction (décommentée et corrigée)
  async function submitAuth(action, form) {
    setError('');
    setFeedback('');
    try {
      const result = await action(form);
      if (result?.accessToken || result?.token) {
        setToken(result.accessToken || result.token);
        // bootstrap() se déclenche automatiquement via useEffect([token])
      }
    } catch (requestError) {
      reportUiError('auth failed', requestError);
    }
  }

  function handleLogout() {
    setToken('');
    setCurrentUser(null);
    setSession(null);
    setAdminUsers([]);
    setAdminFocus(null);
    setFollowedFreelancers([]);
    setFollowedClients([]);
  }

  async function handleCreateMission(event) {
    event.preventDefault();
    await api.createMission(token, {
      ...missionForm,
      budget: Number(missionForm.budget || 0),
      date_fin_prevue: missionForm.date_fin_prevue || null,
      visible_dans_actualites: missionForm.visible_dans_actualites,
    });
    setMissionForm(initialMission);
    await refreshMissions();
    setFeedback('Mission publiee avec succes.');
    setView('missions');
  }

  async function handleSendMessage({ text = '', files = [] } = {}) {
    if (!selectedConversationId) return;
    if (!String(text || '').trim() && (!Array.isArray(files) || files.length === 0)) return;

    const created = await api.createMessage(token, {
      conversation_id: selectedConversationId,
      contenu: String(text || '').trim(),
    });

    if (Array.isArray(files) && files.length > 0) {
      await api.attachMessageFiles(token, created.id, files);
    }

    setMessageText('');
    const result = await api.listMessages(token, selectedConversationId);
    setMessages((result.items || []).map(normalizeMessage));
    await refreshConversations();
  }

  async function handleDownloadMessageAttachment(fileId, filename) {
    const { blob, filename: resolvedFilename } = await api.downloadMessageAttachment(token, fileId);
    const objectUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename || resolvedFilename || `attachment-${fileId}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1000);
  }

  async function handlePreviewMessageAttachment(fileId) {
    const { blob } = await api.downloadMessageAttachment(token, fileId);
    return window.URL.createObjectURL(blob);
  }

  async function handleEditMessage(messageId, contenu) {
    await api.updateMessage(token, messageId, { contenu });
  }

  async function handleDeleteMessage(messageId) {
    const confirmed = await confirmDangerousAction({
      title: 'Supprimer le message',
      message: 'Ce message sera supprime de la discussion et cette action est irreversible.',
      confirmLabel: 'Supprimer',
    });
    if (!confirmed) return;
    await api.deleteMessage(token, messageId);
  }

  async function handleDeleteConversation(conversationId) {
    const confirmed = await confirmDangerousAction({
      title: 'Supprimer la discussion',
      message: 'Cette discussion sera supprimee pour tous les participants. Cette action est irreversible.',
      confirmLabel: 'Supprimer la discussion',
    });
    if (!confirmed) return;
    await api.deleteConversation(token, conversationId);
    removeConversationLocally(conversationId);
    await refreshCurrentUser();
  }

  async function handleReportConversation(conversationId, description) {
    const cleanedDescription = String(description || '').trim();
    if (cleanedDescription.length < 10) {
      setError('La raison du signalement doit contenir au moins 10 caracteres.');
      return null;
    }

    try {
      const report = await api.reportConversation(token, conversationId, { description: cleanedDescription });
      setFeedback('Signalement transmis a notre equipe.');
      return report;
    } catch (requestError) {
      reportUiError('bootstrap failed', requestError);
      return null;
    }
  }

  async function handleReactMessage(messageId, emoji) {
    await api.toggleMessageReaction(token, messageId, emoji);
  }

  async function handleContactFreelancer(userId, name) {
    if (Number(userId) === Number(currentUser?.id)) {
      setError('Vous ne pouvez pas vous envoyer un message a vous-meme.');
      return;
    }
    const created = await api.createConversation(token, {
      type_conversation: 'directe',
      titre: `Discussion avec ${name}`,
      participants: [userId],
    });
    await refreshCurrentUser();
    await refreshConversations();
    setSelectedConversationId(created.id);
    setView('messages');
  }

  async function handleViewFreelancerProfile(userId) {
    if (Number(userId) === Number(currentUser?.id)) {
      setFocusedFreelancer(null);
      setFocusedFreelancerView('profile');
      setPortfolioFocusItemId(null);
      setSelectedFreelancerReviews([]);
      setReviewForm(buildReviewForm([], currentUser?.id));
      setView('profile');
      return;
    }
    const [detail, reviews] = await Promise.all([
      api.getFreelancerById(token, userId),
      api.listUserReviews(token, userId),
    ]);
    setFocusedFreelancer(detail);
    setFocusedFreelancerView('profile');
    setPortfolioFocusItemId(null);
    setSelectedFreelancerReviews(reviews.items || []);
    setReviewForm(buildReviewForm(reviews.items || [], currentUser?.id));
    setView('search');
  }

  async function handleViewPortfolio(userId, portfolioItemId = null) {
    if (workspaceKind === 'admin') {
      try {
        const detail = await api.adminGetFreelancer(token, userId);
        const portfolioItems = detail?.freelanceProfile?.portfolio || detail?.portfolio || [];
        const portfolioItem = portfolioItems.find((item) => Number(item.id) === Number(portfolioItemId)) || portfolioItems[0] || null;
        openAdminFocus('portfolio', { owner: detail, item: portfolioItem });
      } catch (err) {
        reportUiError('admin portfolio open failed', err);
      }
      return;
    }

    if (Number(userId) === Number(currentUser?.id)) {
      setFocusedFreelancer(null);
      setFocusedFreelancerView('profile');
      setPortfolioFocusItemId(portfolioItemId || null);
      setView('portfolio');
      return;
    }

    if (!focusedFreelancer || Number(focusedFreelancer.id) !== Number(userId)) {
      const detail = await api.getFreelancerById(token, userId);
      setFocusedFreelancer(detail);
    }

    setFocusedFreelancerView('portfolio');
    setPortfolioFocusItemId(portfolioItemId || null);
    setView('search');
  }

  function handleCloseFreelancerProfileSelection() {
    setFocusedFreelancer(null);
    setFocusedFreelancerView('profile');
    setPortfolioFocusItemId(null);
    setSelectedFreelancerReviews([]);
    setReviewForm(buildReviewForm([], currentUser?.id));
    setView('search');
  }

  async function handleToggleFollow(freelancer) {
    if (!freelancer?.id) return;
    await api.toggleMyFollow(token, Number(freelancer.id));
    await Promise.all([refreshFollows(), refreshCurrentUser()]);
  }

  async function handleToggleFollowClient(client) {
    if (!client?.id) return;
    await api.toggleMyFollow(token, Number(client.id));
    await Promise.all([refreshFollows(), refreshCurrentUser()]);
  }

  async function handleContactClient(userId, displayName) {
    if (Number(userId) === Number(currentUser?.id)) {
      setError('Vous ne pouvez pas vous envoyer un message � vous-m�me.');
      return;
    }
    const created = await api.createConversation(token, {
      type_conversation: 'directe',
      titre: `Discussion avec ${displayName || 'Client'}`,
      participants: [userId],
    });
    await refreshCurrentUser();
    await refreshConversations();
    setSelectedConversationId(created.id);
    setView('messages');
  }

  async function handleOpenMissionChat(mission) {
    if (!mission?.id) return;

    const existing = conversations.find(
      (conversation) =>
        conversation.type_conversation === 'mission' &&
        Number(conversation.mission_id) === Number(mission.id)
    );

    if (existing) {
      setSelectedConversationId(existing.id);
      setView('messages');
      return;
    }

    const participantIds = (mission.participants || [])
      .map((participant) => Number(participant.id))
      .filter((id) => Number.isFinite(id) && id !== Number(currentUser?.id));

    const created = await api.createConversation(token, {
      type_conversation: 'mission',
      mission_id: Number(mission.id),
      titre: `Mission: ${mission.titre || 'Discussion'}`,
      participants: participantIds,
    });

    await refreshCurrentUser();
    await refreshConversations();
    setSelectedConversationId(created.id);
    setView('messages');
  }

  async function handleApplyToMission(missionId) {
    setError('');
    setFeedback('');
    const confirmed = await confirmDangerousAction({
      title: 'Envoyer la candidature',
      message: 'Voulez-vous envoyer votre candidature pour cette mission ? Le client devra la valider.',
      confirmLabel: 'Envoyer',
      tone: 'primary',
    });
    if (!confirmed) return;
    try {
      await api.createApplication(token, { mission_id: Number(missionId) });
      setFeedback('Candidature envoyee.');
    } catch (requestError) {
      reportUiError('bootstrap failed', requestError);
    }
  }

  async function handleListMissionApplications(missionId) {
    setError('');
    try {
      return await api.listMissionApplications(token, missionId);
    } catch (requestError) {
      reportUiError('bootstrap failed', requestError);
      return { missionId: Number(missionId), items: [] };
    }
  }

  async function handleUpdateApplicationStatus(applicationId, statut) {
    const confirmed = await confirmDangerousAction({
      title: statut === 'retenue' ? 'Accepter la candidature' : 'Refuser la candidature',
      message: statut === 'retenue'
        ? 'Le freelance sera ajoute a la mission. Continuer ?'
        : 'Cette candidature sera refusee. Continuer ?',
      confirmLabel: statut === 'retenue' ? 'Accepter' : 'Refuser',
    });
    if (!confirmed) return null;

    setError('');
    setFeedback('');
    try {
      const updated = await api.updateApplication(token, applicationId, { statut });
      await refreshMissions();
      setFeedback(statut === 'retenue' ? 'Candidature acceptee.' : 'Candidature refusee.');
      return updated;
    } catch (requestError) {
      reportUiError('bootstrap failed', requestError);
      return null;
    }
  }

  async function handleSaveReview(event) {
    event.preventDefault();
    if (!focusedFreelancer) return;
    if (!reviewForm.note) {
      setError('Selectionnez une note.');
      return;
    }

    if (existingFocusedReview) {
      await api.updateReview(token, existingFocusedReview.id, {
        note: Number(reviewForm.note),
        commentaire: reviewForm.commentaire,
        is_anonymous: Boolean(reviewForm.is_anonymous),
      });
      setFeedback('Note modifiee avec succes.');
    } else {
      await api.createReview(token, {
        cible_id: focusedFreelancer.id,
        note: Number(reviewForm.note),
        commentaire: reviewForm.commentaire,
        is_anonymous: Boolean(reviewForm.is_anonymous),
      });
      setFeedback('Note enregistree avec succes.');
    }

    await refreshFreelancers();
    await handleViewFreelancerProfile(focusedFreelancer.id);
  }

  async function handleUploadAvatar(file) {
    if (!file) return;
    setError('');
    setAvatarUploading(true);
    try {
      const result = await api.uploadAvatar(token, file);
      const photoValue = result?.path || result?.url || '';
      if (photoValue) {
        const user = result?.user || await api.currentUser(token);
        setCurrentUser(user);
        setProfileForm((current) => ({ ...current, photoUrl: user.photo_profil_url || photoValue }));
        await Promise.all([
          refreshFreelancers(),
          refreshMissions(),
          refreshConversations(),
          refreshFollows(),
        ]);
        setFeedback('Photo de profil mise a jour.');
      }
    } catch (requestError) {
      reportUiError('bootstrap failed', requestError);
    } finally {
      setAvatarUploading(false);
    }
  }

  async function handleUpdateProfile(event) {
    event.preventDefault();
    await api.updateUser(token, {
      ...splitFullName(profileForm.fullName),
      telephone: profileForm.telephone,
      bio: profileForm.bio,
      photo_profil_url: profileForm.photoUrl || currentUser?.photo_profil_url || null,
    });
    const nextLocation = await api.updateLocation(token, { ...location, map_visible: false });
    if (workspaceKind === 'client') {
      await api.updateMyClientProfile(token, {
        nom_affichage: clientForm.nom_affichage || null,
        entreprise: clientForm.entreprise || null,
        visible_dans_actualites: clientForm.visible_dans_actualites,
      });
    }
    const [user, visibleClients] = await Promise.all([
      api.currentUser(token),
      api.listVisibleClients(token),
    ]);
    setCurrentUser(user);
    setLocation(nextLocation);
    setClients(visibleClients.items || []);
    setClientForm({
      nom_affichage: user.clientProfile?.nom_affichage || '',
      entreprise: user.clientProfile?.entreprise || '',
      visible_dans_actualites: Boolean(user.clientProfile?.visible_dans_actualites),
    });
    setProfileForm({ fullName: buildFullName(user.nom, user.prenom), telephone: user.telephone || '', bio: user.bio || '', photoUrl: user.photo_profil_url || '' });
    await Promise.all([refreshFreelancers(), refreshConversations(), refreshFollows(), refreshMissions()]);
    setFeedback('Profil general mis a jour.');
  }

  async function handleUpdateFreelanceProfile(event) {
    event.preventDefault();
    if (workspaceKind !== 'freelance') return;

    await api.updateUser(token, {
      ...splitFullName(profileForm.fullName),
      telephone: profileForm.telephone,
      bio: profileForm.bio,
      photo_profil_url: profileForm.photoUrl || currentUser?.photo_profil_url || null,
    });
    const nextLocation = await api.updateLocation(token, { pays: location.pays });
    setLocation(nextLocation);
    await api.updateMyFreelancerProfile(token, {
      titre_professionnel: freelanceForm.titre_professionnel,
      description: freelanceForm.description,
      disponibilite: freelanceForm.disponibilite,
      visible_dans_actualites: freelanceForm.visible_dans_actualites,
      tarif_horaire_min: normalizeOptionalNumber(freelanceForm.tarif_horaire_min),
      tarif_journalier_min: normalizeOptionalNumber(freelanceForm.tarif_journalier_min),
      tarif_projet_min: normalizeOptionalNumber(freelanceForm.tarif_projet_min),
      tarif_type: freelanceForm.tarif_type,
      site_web: freelanceForm.site_web || null,
    });
    const domaines = splitCsv(freelanceForm.domaines);
    const competences = splitCsv(freelanceForm.competences);
    if (domaines.length > 0) await api.addFreelanceDomains(token, domaines);
    if (competences.length > 0) await api.addFreelanceSkills(token, competences);
    const user = await api.currentUser(token);
    setCurrentUser(user);
    setProfileForm({ fullName: buildFullName(user.nom, user.prenom), telephone: user.telephone || '', bio: user.bio || '', photoUrl: user.photo_profil_url || '' });
    await Promise.all([refreshFreelancers(), refreshConversations(), refreshFollows(), refreshMissions()]);
    setFreelanceForm({
      titre_professionnel: user.freelanceProfile?.titre_professionnel || '',
      description: user.freelanceProfile?.description || '',
      disponibilite: user.freelanceProfile?.disponibilite || 'disponible',
      visible_dans_actualites: Boolean(user.freelanceProfile?.visible_dans_actualites),
      domaines: (user.freelanceProfile?.domaines || []).join(', '),
      competences: (user.freelanceProfile?.competences || []).join(', '),
      tarif_horaire_min: formatOptionalRateInput(user.freelanceProfile?.tarif_horaire_min),
      tarif_journalier_min: formatOptionalRateInput(user.freelanceProfile?.tarif_journalier_min),
      tarif_projet_min: formatOptionalRateInput(user.freelanceProfile?.tarif_projet_min),
      tarif_type: user.freelanceProfile?.tarif_type || 'heure',
      site_web: user.freelanceProfile?.site_web || '',
    });
    await refreshFreelancers();
  }

  async function handleUpdateMissionVisibility(missionId, visible) {
    await api.updateMission(token, missionId, { visible_dans_actualites: visible });
    await refreshMissions();
    setFeedback('Visibilite de la mission mise a jour.');
  }

  async function handleUpdateMission(missionId, payload) {
    await api.updateMission(token, missionId, payload);
    await refreshMissions();
    setFeedback('Mission mise a jour.');
  }

  async function handleDeleteMission(missionId) {
    const confirmed = await confirmDangerousAction({
      title: 'Supprimer la mission',
      message: 'Cette mission sera retirée et ne sera plus visible dans les actualités. Continuer ?',
      confirmLabel: 'Supprimer',
      tone: 'danger',
    });
    if (!confirmed) return;

    try {
      await api.deleteMission(token, missionId);
      await refreshMissions();
      setFeedback('Mission supprimée avec succès.');
    } catch (requestError) {
      reportUiError('delete mission failed', requestError, 'Suppression de mission impossible.');
    }
  }

  async function handleSubmitCardOperation() {
    setError('');
    setFeedback('');
    const confirmed = await confirmDangerousAction({
      title: cardOperationForm.operation === 'withdraw' ? 'Confirmer le retrait' : 'Confirmer la recharge',
      message: cardOperationForm.operation === 'withdraw'
        ? 'Voulez-vous confirmer ce retrait BridgeWallet ?'
        : 'Voulez-vous confirmer cette recharge BridgeWallet ?',
      confirmLabel: 'Confirmer',
      tone: 'primary',
    });
    if (!confirmed) return;

    const payload = {
      amount: Number(cardOperationForm.amount || 0),
      method: cardOperationForm.method,
      cardholder_name: cardOperationForm.cardholder_name,
      card_number: cardOperationForm.card_number,
      expiry_month: Number(cardOperationForm.expiry_month || 0),
      expiry_year: Number(cardOperationForm.expiry_year || 0),
      cvv: cardOperationForm.cvv,
      account_password: cardOperationForm.account_password,
    };

    try {
      if (cardOperationForm.operation === 'withdraw') {
        await api.withdrawWallet(token, payload);
        setFeedback('Retrait BridgeWallet confirmé.');
      } else {
        await api.topUpWallet(token, payload);
        setFeedback('Recharge BridgeWallet confirmée.');
      }
      await refreshWalletData();
    } catch (requestError) {
      reportUiError('card operation failed', requestError, 'Operation carte impossible. Vérifiez les informations saisies.');
    } finally {
      // Always clear sensitive card credentials after submit.
      setCardOperationForm((current) => ({
        ...initialCardOperationForm,
        operation: current.operation || 'topup',
      }));
    }
  }

  async function handleCreatePayment() {
    setError('');
    setFeedback('');
    const confirmed = await confirmDangerousAction({
      title: 'Confirmer le paiement',
      message: 'Cette action débitera le wallet client et générera un reçu PDF. Continuer ?',
      confirmLabel: 'Payer',
      tone: 'primary',
    });
    if (!confirmed) return;

    try {
      await api.createPayment(token, {
        mission_id: Number(paymentForm.mission_id),
        beneficiaire_id: Number(paymentForm.beneficiaire_id),
        montant: Number(paymentForm.montant || 0),
        methode: 'wallet_transfer',
        account_password: paymentForm.account_password,
      });
      await refreshWalletData();
      setFeedback('Paiement confirmé et commission appliquée.');
    } catch (requestError) {
      reportUiError('payment failed', requestError, 'Paiement impossible. Vérifiez votre solde et vos informations.');
    } finally {
      // Clear sensitive values after submit attempt.
      setPaymentForm((current) => ({
        ...current,
        montant: '',
        account_password: '',
      }));
    }
  }

  async function handleRefreshPayments() {
    await refreshWalletData(token, paymentFilters);
  }

  async function handleListMissionProposals(conversationId) {
    return api.listMissionProposals(token, conversationId);
  }

  async function handleCreateMissionProposal(conversationId, payload) {
    const result = await api.createMissionProposal(token, conversationId, payload);
    await refreshMissions();
    return result;
  }

  async function handleAcceptMissionProposal(proposalId) {
    const result = await api.acceptMissionProposal(token, proposalId);
    await refreshMissions();
    setFeedback('Proposition de mission acceptee.');
    return result;
  }

  async function handleDownloadReceipt(paymentId) {
    setError('');
    setFeedback('');
    const confirmed = await confirmDangerousAction({
      title: 'Télécharger le reçu PDF',
      message: 'Voulez-vous télécharger le reçu de cette transaction ?',
      confirmLabel: 'Télécharger',
      tone: 'primary',
    });
    if (!confirmed) return;

    try {
      const { blob, filename } = await api.downloadPaymentReceipt(token, paymentId);
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename || `receipt-${paymentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1000);
      setFeedback('Reçu PDF téléchargé avec succès.');
    } catch (requestError) {
      reportUiError('receipt download failed', requestError, 'Téléchargement du reçu impossible.');
    }
  }

  if (!token) {
    if (publicView === 'login') {
      return (
        <LoginPage
          form={loginForm}
          setForm={setLoginForm}
          api={api}
          setPublicView={setPublicView}
          submitAuth={(form) => submitAuth(api.login, form)}  
        />
      );
    }
    
    if (publicView === 'register') {
      return (
        <RegisterPage
          form={registerForm}
          setForm={setRegisterForm}
          api={api}
          setPublicView={setPublicView}
          submitAuth={(form) => submitAuth(api.register, form)}  
        />
      );
    }
  
    return <LandingPage setPublicView={setPublicView} />;
  }

  if (!currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <p className="text-center text-sm font-medium text-slate-600">{loading ? 'Chargement de votre espace...' : 'Impossible de charger la session.'}</p>
      </div>
    );
  }

  return (
    <>
      <AppWorkspace
        workspaceKind={workspaceKind}
        adminUsers={adminUsers}
        adminFreelancers={adminFreelancers}
        adminClients={adminClients}
        adminMissions={adminMissions}
        adminConversations={adminConversations}
        adminStats={adminStats}
        adminFocus={adminFocus}
        currentUser={currentUser}
        session={session}
        location={location}
        view={view}
        setView={setView}
        onLogout={handleLogout}
        loading={loading}
        unreadMessageCount={unreadMessageCount}
        freelancers={freelancers}
        clients={clients}
        missions={missions}
        conversations={conversations}
        selectedConversationId={selectedConversationId}
        setSelectedConversationId={setSelectedConversationId}
        selectedConversation={selectedConversation}
        messages={messages}
        messageText={messageText}
        setMessageText={setMessageText}
        missionForm={missionForm}
        setMissionForm={setMissionForm}
        profileForm={profileForm}
        setProfileForm={setProfileForm}
        clientForm={clientForm}
        setClientForm={setClientForm}
        freelanceForm={freelanceForm}
        setFreelanceForm={setFreelanceForm}
        portfolioForm={portfolioForm}
        setPortfolioForm={setPortfolioForm}
        showPortfolioForm={showPortfolioForm}
        setShowPortfolioForm={setShowPortfolioForm}
        portfolioEditingItemId={portfolioEditingItemId}
        handleCreatePortfolioItem={handleCreatePortfolioItem}
        handleEditPortfolioItem={handleEditPortfolioItem}
        handleTogglePortfolioLike={handleTogglePortfolioLike}
        portfolioFocusItemId={portfolioFocusItemId}
        handleOpenPortfolioForm={handleOpenPortfolioForm}
        handleClosePortfolioForm={handleClosePortfolioForm}
        handleUploadAvatar={handleUploadAvatar}
        avatarUploading={avatarUploading}
        freelanceDashboard={freelanceDashboard}
        dashboardPeriod={dashboardPeriod}
        setDashboardPeriod={setDashboardPeriod}
        dashboardSection={dashboardSection}
        setDashboardSection={setDashboardSection}
        refreshFreelanceDashboard={refreshFreelanceDashboard}
        setLocation={setLocation}
        handleCreateMission={handleCreateMission}
        handleSendMessage={handleSendMessage}
        handleDownloadMessageAttachment={handleDownloadMessageAttachment}
        handlePreviewMessageAttachment={handlePreviewMessageAttachment}
        handleEditMessage={handleEditMessage}
        handleDeleteMessage={handleDeleteMessage}
        handleDeleteConversation={handleDeleteConversation}
        handleReportConversation={handleReportConversation}
        handleReactMessage={handleReactMessage}
        handleContactFreelancer={handleContactFreelancer}
        handleContactClient={handleContactClient}
        handleViewFreelancerProfile={handleViewFreelancerProfile}
        handleViewPortfolio={handleViewPortfolio}
        handleCloseFreelancerProfileSelection={handleCloseFreelancerProfileSelection}
        handleToggleFollow={handleToggleFollow}
        handleToggleFollowClient={handleToggleFollowClient}
        handleSaveReview={handleSaveReview}
        handleUpdateProfile={handleUpdateProfile}
        handleUpdateFreelanceProfile={handleUpdateFreelanceProfile}
        handleUpdateMissionVisibility={handleUpdateMissionVisibility}
        handleUpdateMission={handleUpdateMission}
        handleDeleteMission={handleDeleteMission}
        walletData={walletData}
        payments={payments}
        cardOperationForm={cardOperationForm}
        setCardOperationForm={setCardOperationForm}
        paymentFilters={paymentFilters}
        setPaymentFilters={setPaymentFilters}
        paymentForm={paymentForm}
        setPaymentForm={setPaymentForm}
        handleRefreshPayments={handleRefreshPayments}
        handleSubmitCardOperation={handleSubmitCardOperation}
        handleCreatePayment={handleCreatePayment}
        handleDownloadReceipt={handleDownloadReceipt}
        handleListMissionProposals={handleListMissionProposals}
        handleCreateMissionProposal={handleCreateMissionProposal}
        handleAcceptMissionProposal={handleAcceptMissionProposal}
        handleOpenMissionChat={handleOpenMissionChat}
        handleApplyToMission={handleApplyToMission}
        handleListMissionApplications={handleListMissionApplications}
        handleUpdateApplicationStatus={handleUpdateApplicationStatus}
        search={search}
        setSearch={setSearch}
        missionSearch={missionSearch}
        setMissionSearch={setMissionSearch}
        refreshFreelancers={refreshFreelancers}
        refreshMissions={refreshMissions}
        focusedFreelancer={focusedFreelancer}
        focusedFreelancerView={focusedFreelancerView}
        setFocusedFreelancerView={setFocusedFreelancerView}
        selectedFreelancerReviews={selectedFreelancerReviews}
        reviewForm={reviewForm}
        setReviewForm={setReviewForm}
        existingFocusedReview={existingFocusedReview}
        followedFreelancers={followedFreelancers}
        followedClients={followedClients}
        news={news}
        refreshAdminData={refreshAdminData}
        onAdminOpenConversation={handleAdminOpenConversation}
        adminOpenFreelancer={handleAdminOpenFreelancer}
        adminOpenClient={handleAdminOpenClient}
        adminOpenMission={handleAdminOpenMission}
        adminOpenConversationDetail={handleAdminOpenConversationDetail}
        adminCloseFocus={() => {
          setView(adminReturnView || 'admin-dashboard');
          setAdminFocus(null);
        }}
        adminSetStatus={handleAdminSetStatus}
        adminDeleteUser={handleAdminDeleteUser}
        adminDeleteMission={handleAdminDeleteMission}
        adminToggleConversationBlock={handleAdminToggleConversationBlock}
        adminToggleConversationVisibility={handleAdminToggleConversationVisibility}
      >
      </AppWorkspace>

      <ConfirmDialog
        open={confirmationState.open}
        title={confirmationState.title}
        message={confirmationState.message}
        confirmLabel={confirmationState.confirmLabel}
        cancelLabel={confirmationState.cancelLabel}
        tone={confirmationState.tone}
        onCancel={() => closeConfirmation(false)}
        onConfirm={() => closeConfirmation(true)}
      />
      <ConfirmDialog
        open={notificationState.open}
        title={notificationState.title}
        message={notificationState.message}
        confirmLabel="OK"
        tone={notificationState.tone}
        hideCancel
        onCancel={closeNotification}
        onConfirm={closeNotification}
      />
    </>
  );
}



