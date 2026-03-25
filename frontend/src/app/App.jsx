import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import { LandingPage } from '../pages/LandingPage.jsx';
import { LoginPage } from '../pages/LoginPage.jsx';
import { RegisterPage } from '../pages/RegisterPage.jsx';
import { AppWorkspace } from '../features/app/AppWorkspace.jsx';
import { ADMIN_NAV_ITEMS, CLIENT_NAV_ITEMS, FREELANCE_NAV_ITEMS } from '../features/app/workspaceNav.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';

const TOKEN_KEY = 'bridge_token';
const initialLogin = { email: '', password: '', accountType: 'client' };
const initialRegister = { fullName: '', email: '', password: '', accountType: 'client' };
const initialMission = { titre: '', description: '', domaine: '', ville: '', code_postal: '', pays: 'Madagascar', budget: '', date_debut_prevue: '', date_fin_prevue: '', applications_open: true, visible_dans_actualites: true };
const initialProfile = { fullName: '', telephone: '', bio: '' };
const initialClientProfile = { nom_affichage: '', entreprise: '', visible_dans_actualites: true };
const initialFreelanceProfile = { titre_professionnel: '', description: '', disponibilite: '', domaines: '', competences: '', visible_dans_actualites: true };
const initialLocation = { ville: '', adresse: '', code_postal: '', pays: 'Madagascar', ville_publique: true, adresse_publique: false, map_visible: false };
const initialSearch = { query: '', domain: '', city: '', country: 'Madagascar', minRating: '' };
const initialMissionSearch = { query: '', domain: '', city: '', country: 'Madagascar', status: '', dateFrom: '' };
const initialReviewForm = { note: 0, commentaire: '' };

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
    location: freelancer.location || { ville: '', pays: 'Madagascar' },
  };
}

function normalizeMessage(message) {
  return {
    ...message,
    reactions: message.reactions || [],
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
  const [missionForm, setMissionForm] = useState(initialMission);
  const [messageText, setMessageText] = useState('');
  const [profileForm, setProfileForm] = useState(initialProfile);
  const [clientForm, setClientForm] = useState(initialClientProfile);
  const [freelanceForm, setFreelanceForm] = useState(initialFreelanceProfile);
  const [search, setSearch] = useState(initialSearch);
  const [missionSearch, setMissionSearch] = useState(initialMissionSearch);
  const [focusedFreelancer, setFocusedFreelancer] = useState(null);
  const [selectedFreelancerReviews, setSelectedFreelancerReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState(initialReviewForm);
  const [followedFreelancers, setFollowedFreelancers] = useState([]);
  const [followedClients, setFollowedClients] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [confirmationState, setConfirmationState] = useState({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirmer',
    cancelLabel: 'Annuler',
    tone: 'danger',
    resolve: null,
  });

  const workspaceKind = currentUser?.roles?.[0] || null;
  const allowedNavIds = useMemo(() => {
    if (workspaceKind === 'admin') return ADMIN_NAV_ITEMS.map((item) => item.id);
    if (workspaceKind === 'freelance') return FREELANCE_NAV_ITEMS.map((item) => item.id);
    if (workspaceKind === 'client') return CLIENT_NAV_ITEMS.map((item) => item.id);
    return [];
  }, [workspaceKind]);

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

    try {
      const [auth, user, userLocation, freelancerResult, clientResult, missionResult, conversationResult, newsResult, followResult] = await Promise.all([
        api.me(activeToken),
        api.currentUser(activeToken),
        api.getLocation(activeToken),
        api.listFreelancers(activeToken),
        api.listVisibleClients(activeToken),
        api.listMissions(activeToken),
        api.listConversations(activeToken),
        api.listNews(activeToken),
        api.listMyFollows(activeToken),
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
      }

      setSession(auth);
      setCurrentUser(user);
      setLocation(userLocation);
      setFreelancers(freelancerResult.items || []);
      setClients(clientResult.items || []);
      setMissions(missionResult.items || []);
      setConversations(conversationResult.items || []);
      setNews(newsResult.items || []);
      setFollowedFreelancers(followResult.freelancers || []);
      setFollowedClients(followResult.clients || []);
      setAdminUsers(adminList);
      setProfileForm({ fullName: buildFullName(user.nom, user.prenom), telephone: user.telephone || '', bio: user.bio || '' });
      setClientForm({
        nom_affichage: user.clientProfile?.nom_affichage || '',
        entreprise: user.clientProfile?.entreprise || '',
        visible_dans_actualites: Boolean(user.clientProfile?.visible_dans_actualites),
      });
      setFreelanceForm({
        titre_professionnel: user.freelanceProfile?.titre_professionnel || '',
        description: user.freelanceProfile?.description || '',
        disponibilite: user.freelanceProfile?.disponibilite || '',
        visible_dans_actualites: Boolean(user.freelanceProfile?.visible_dans_actualites),
        domaines: (user.freelanceProfile?.domaines || []).join(', '),
        competences: (user.freelanceProfile?.competences || []).join(', '),
      });
      setFocusedFreelancer(null);
      setSelectedFreelancerReviews([]);
      setReviewForm(buildReviewForm([], user.id));
      setView(role === 'admin' ? 'admin-dashboard' : 'news');

      if ((conversationResult.items || []).length > 0) {
        setSelectedConversationId((current) => current || conversationResult.items[0].id);
      }
    } catch (requestError) {
      setError(requestError.message);
      setToken('');
    } finally {
      setLoading(false);
    }
  }

  async function refreshFreelancers(activeToken = token, params = search) {
    const query = new URLSearchParams();
    if (params.query) query.set('query', params.query);
    if (params.domain) query.set('domain', params.domain);
    if (params.city) query.set('city', params.city);
    if (params.country) query.set('country', params.country);
    if (params.minRating) query.set('minRating', params.minRating);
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
    if (!token || !selectedConversationId) return;

    api
      .listMessages(token, selectedConversationId)
      .then(async (result) => {
        setMessages((result.items || []).map(normalizeMessage));
        const summary = await api.markConversationRead(token, selectedConversationId);
        if (summary) {
          upsertConversation(summary);
        }
      })
      .catch((requestError) => setError(requestError.message));
  }, [token, selectedConversationId]);

  useEffect(() => {
    if (!token || !currentUser?.id) return undefined;

    const source = new EventSource(api.conversationStreamUrl(token));

    const handleMessageCreated = async (event) => {
      const incomingMessage = JSON.parse(event.data);

      if (Number(incomingMessage.conversation_id) === Number(selectedConversationId)) {
        upsertIncomingMessage(incomingMessage);

        if (incomingMessage.author?.id !== currentUser.id) {
          try {
            const summary = await api.markConversationRead(token, incomingMessage.conversation_id);
            if (summary) upsertConversation(summary);
          } catch (requestError) {
            setError(requestError.message);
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
  }, [token, currentUser?.id, selectedConversationId]);

  async function submitAuth(action, form) {
    setError('');
    setFeedback('');
    const payload =
      action === api.register
        ? { ...form, ...splitFullName(form.fullName) }
        : form;
    const result = await action(payload).catch((requestError) => {
      setError(requestError.message);
      return null;
    });
    if (result) {
      setToken(result.token);
    }
  }

  function handleLogout() {
    setToken('');
    setCurrentUser(null);
    setSession(null);
    setAdminUsers([]);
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

  async function handleSendMessage(event) {
    event.preventDefault();
    if (!selectedConversationId || !messageText.trim()) return;
    await api.createMessage(token, { conversation_id: selectedConversationId, contenu: messageText.trim() });
    setMessageText('');
    const result = await api.listMessages(token, selectedConversationId);
    setMessages((result.items || []).map(normalizeMessage));
    await refreshConversations();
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
    await refreshConversations();
    setSelectedConversationId(created.id);
    setView('messages');
  }

  async function handleViewFreelancerProfile(userId) {
    const [detail, reviews] = await Promise.all([
      api.getFreelancerById(token, userId),
      api.listUserReviews(token, userId),
    ]);
    setFocusedFreelancer(detail);
    setSelectedFreelancerReviews(reviews.items || []);
    setReviewForm(buildReviewForm(reviews.items || [], currentUser?.id));
    setView('search');
  }

  async function handleToggleFollow(freelancer) {
    if (!freelancer?.id) return;
    await api.toggleMyFollow(token, Number(freelancer.id));
    await refreshFollows();
  }

  async function handleToggleFollowClient(client) {
    if (!client?.id) return;
    await api.toggleMyFollow(token, Number(client.id));
    await refreshFollows();
  }

  async function handleContactClient(userId, displayName) {
    if (Number(userId) === Number(currentUser?.id)) {
      setError('Vous ne pouvez pas vous envoyer un message a vous-meme.');
      return;
    }
    const created = await api.createConversation(token, {
      type_conversation: 'directe',
      titre: `Discussion avec ${displayName || 'Client'}`,
      participants: [userId],
    });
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
      setError(requestError.message);
    }
  }

  async function handleListMissionApplications(missionId) {
    setError('');
    try {
      return await api.listMissionApplications(token, missionId);
    } catch (requestError) {
      setError(requestError.message);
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
      setError(requestError.message);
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
      });
      setFeedback('Note modifiee avec succes.');
    } else {
      await api.createReview(token, {
        cible_id: focusedFreelancer.id,
        note: Number(reviewForm.note),
        commentaire: reviewForm.commentaire,
      });
      setFeedback('Note enregistree avec succes.');
    }

    await refreshFreelancers();
    await handleViewFreelancerProfile(focusedFreelancer.id);
  }

  async function handleUpdateProfile(event) {
    event.preventDefault();
    await api.updateUser(token, {
      ...splitFullName(profileForm.fullName),
      telephone: profileForm.telephone,
      bio: profileForm.bio,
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
    setFeedback('Profil general mis a jour.');
  }

  async function handleUpdateFreelanceProfile(event) {
    event.preventDefault();
    if (workspaceKind !== 'freelance') return;

    await api.updateUser(token, {
      ...splitFullName(profileForm.fullName),
      telephone: profileForm.telephone,
      bio: profileForm.bio,
    });
    const nextLocation = await api.updateLocation(token, { ...location, map_visible: false });
    setLocation(nextLocation);
    await api.updateMyFreelancerProfile(token, {
      titre_professionnel: freelanceForm.titre_professionnel,
      description: freelanceForm.description,
      disponibilite: freelanceForm.disponibilite,
      visible_dans_actualites: freelanceForm.visible_dans_actualites,
    });
    const domaines = splitCsv(freelanceForm.domaines);
    const competences = splitCsv(freelanceForm.competences);
    if (domaines.length > 0) await api.addFreelanceDomains(token, domaines);
    if (competences.length > 0) await api.addFreelanceSkills(token, competences);
    const user = await api.currentUser(token);
    setCurrentUser(user);
    setProfileForm({ fullName: buildFullName(user.nom, user.prenom), telephone: user.telephone || '', bio: user.bio || '' });
    setFreelanceForm({
      titre_professionnel: user.freelanceProfile?.titre_professionnel || '',
      description: user.freelanceProfile?.description || '',
      disponibilite: user.freelanceProfile?.disponibilite || '',
      visible_dans_actualites: Boolean(user.freelanceProfile?.visible_dans_actualites),
      domaines: (user.freelanceProfile?.domaines || []).join(', '),
      competences: (user.freelanceProfile?.competences || []).join(', '),
    });
    await refreshFreelancers();
    setFeedback('Profil freelance mis a jour.');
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

  if (!token) {
    if (publicView === 'login') {
      return <LoginPage form={loginForm} setForm={setLoginForm} submitAuth={submitAuth} api={api} error={error} setPublicView={setPublicView} />;
    }

    if (publicView === 'register') {
      return <RegisterPage form={registerForm} setForm={setRegisterForm} submitAuth={submitAuth} api={api} error={error} setPublicView={setPublicView} />;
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
        setLocation={setLocation}
        handleCreateMission={handleCreateMission}
        handleSendMessage={handleSendMessage}
        handleEditMessage={handleEditMessage}
        handleDeleteMessage={handleDeleteMessage}
        handleDeleteConversation={handleDeleteConversation}
        handleReactMessage={handleReactMessage}
        handleContactFreelancer={handleContactFreelancer}
        handleContactClient={handleContactClient}
        handleViewFreelancerProfile={handleViewFreelancerProfile}
        handleToggleFollow={handleToggleFollow}
        handleToggleFollowClient={handleToggleFollowClient}
        handleSaveReview={handleSaveReview}
        handleUpdateProfile={handleUpdateProfile}
        handleUpdateFreelanceProfile={handleUpdateFreelanceProfile}
        handleUpdateMissionVisibility={handleUpdateMissionVisibility}
        handleUpdateMission={handleUpdateMission}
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
        selectedFreelancerReviews={selectedFreelancerReviews}
        reviewForm={reviewForm}
        setReviewForm={setReviewForm}
        existingFocusedReview={existingFocusedReview}
        followedFreelancers={followedFreelancers}
        followedClients={followedClients}
        news={news}
      >
        {error ? <p className="text-sm font-semibold text-red-700">{error}</p> : null}
        {feedback ? <p className="text-sm font-semibold text-emerald-700">{feedback}</p> : null}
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
    </>
  );
}
