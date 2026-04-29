import { useEffect, useMemo, useRef, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { TextArea } from '../../components/ui/TextArea.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { CountrySelect } from '../../components/ui/CountrySelect.jsx';
import {
  CheckDoubleIcon, CheckIcon, CloseIcon, DotsIcon, DownloadIcon,
  EyeIcon, EyeOffIcon, FileIcon, FlagIcon, LockIcon, MicIcon,
  PaperclipIcon, PencilIcon, SearchIcon, SendIcon, SmileIcon,
  StopIcon, TrashIcon, UnlockIcon, UserIcon,
  BriefcaseIcon,
} from '../../components/ui/icons.jsx';
import { resolvePhotoUrl } from '../../utils/url.js';

const QUICK_REACTIONS = ['\u{2764}\u{FE0F}', '\u{1F62E}', '\u{1F602}', '\u{1F91D}', '\u{1F44E}'];

/* ─── Avatar ──────────────────────────────────────────────── */

function Avatar({ label, photoUrl, className = '', online = false }) {
  const [avatarError, setAvatarError] = useState(false);
  const initials = String(label || 'B')
    .split(' ').filter(Boolean).slice(0, 2)
    .map((p) => p[0]).join('').toUpperCase();
  const resolvedUrl = resolvePhotoUrl(photoUrl || '');

  return (
    <div className="relative shrink-0">
      <div className={`flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 via-violet-500 to-fuchsia-500 font-bold text-white shadow-sm ring-2 ring-white transition-all duration-200 hover:shadow-md hover:ring-blue-100 ${className}`}>
        {resolvedUrl && !avatarError ? (
          <img
            src={resolvedUrl}
            alt={label || 'Conversation'}
            className="h-full w-full object-cover"
            onError={() => setAvatarError(true)}
          />
        ) : (
          <span>{initials || 'B'}</span>
        )}
      </div>
      {online && (
        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 shadow-sm" />
      )}
    </div>
  );
}

/* ─── PresenceDot ─────────────────────────────────────────── */

function PresenceDot({ online }) {
  return (
    <span
      className={`inline-flex h-2 w-2 shrink-0 rounded-full transition-all duration-500 ${
        online
          ? 'bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.15)]'
          : 'bg-slate-300'
      }`}
      title={online ? 'En ligne' : 'Hors ligne'}
      aria-label={online ? 'En ligne' : 'Hors ligne'}
    />
  );
}

/* ─── ReportDialog ────────────────────────────────────────── */

function ReportDialog({ open, conversationTitle, description, setDescription, onCancel, onConfirm, submitting }) {
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-dialog-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity"
        aria-label="Fermer le signalement"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-br from-rose-50/60 to-white px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 text-white shadow-sm">
              <FlagIcon className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 id="report-dialog-title" className="text-[15px] font-bold text-slate-900">
                Signaler la discussion
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Décris brièvement le problème pour nous aider à intervenir.
              </p>
              {conversationTitle && (
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  {conversationTitle}
                </p>
              )}
            </div>
          </div>
          <IconButton type="button" onClick={onCancel} aria-label="Fermer" title="Fermer">
            <CloseIcon className="h-4 w-4" />
          </IconButton>
        </div>

        {/* Body */}
        <div className="space-y-3 px-5 py-5 sm:px-6">
          <label className="block text-sm font-semibold text-slate-700">
            Raison du signalement
          </label>
          <TextArea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="5"
            placeholder="Décrivez le problème (spam, comportement inapproprié, etc.)"
          />
          <p className="text-[12px] leading-5 text-slate-400">
            Votre signalement sera transmis à notre équipe. Minimum 10 caractères.
          </p>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <SecondaryButton type="button" className="w-full sm:w-auto" onClick={onCancel}>
            Annuler
          </SecondaryButton>
          <PrimaryButton
            type="button"
            onClick={onConfirm}
            disabled={submitting || String(description || '').trim().length < 10}
            className="w-full !bg-rose-600 hover:!bg-rose-700 sm:w-auto"
          >
            {submitting ? 'Envoi…' : 'Envoyer le signalement'}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

/* ─── ConversationItem ────────────────────────────────────── */

function ConversationItem({ conversation, isActive, onSelect }) {
  const preview     = conversation.lastMessage?.contenu || 'Aucun message';
  const unreadCount = Number(conversation.unreadCount || 0);
  const isDirect    = conversation.type_conversation === 'directe';

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex w-full items-center gap-3 px-4 py-3.5 text-left transition-all duration-150 ${
        isActive
          ? 'bg-blue-50/80 ring-inset ring-1 ring-blue-100'
          : 'hover:bg-slate-50/80 active:bg-slate-100/80'
      }`}
    >
      <Avatar
        label={conversation.titre}
        photoUrl={conversation.avatar_url}
        online={conversation.other_online}
        className="h-10 w-10 text-[11px]"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            {isDirect && <PresenceDot online={Boolean(conversation.other_online)} />}
            <p className={`truncate text-[13px] font-semibold transition-colors ${
              isActive ? 'text-blue-700' : 'text-slate-900 group-hover:text-slate-800'
            }`}>
              {conversation.titre}
            </p>
          </div>
          {unreadCount > 0 && (
            <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-blue-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </div>
        <p className={`mt-0.5 truncate text-[12px] transition-colors ${
          isActive ? 'text-blue-500/70' : 'text-slate-400'
        }`}>
          {preview}
        </p>
      </div>
    </button>
  );
}

/* ─── ActionButton (header de conversation) ───────────────── */

function HeaderActionButton({ onClick, title, tone = 'slate', children }) {
  const toneClass =
    tone === 'emerald' ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:shadow-emerald-100' :
    tone === 'amber'   ? 'bg-amber-50   text-amber-600   hover:bg-amber-100   hover:shadow-amber-100'   :
    tone === 'blue'    ? 'bg-blue-50    text-blue-600    hover:bg-blue-100    hover:shadow-blue-100'     :
    tone === 'rose'    ? 'bg-rose-50    text-rose-600    hover:bg-rose-100    hover:shadow-rose-100'     :
    tone === 'red'     ? 'bg-red-50     text-red-600     hover:bg-red-100     hover:shadow-red-100'      :
                         'bg-slate-100  text-slate-600   hover:bg-slate-200   hover:shadow-slate-100';

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-150 hover:shadow-md active:scale-95 ${toneClass}`}
    >
      {children}
    </button>
  );
}

/* ─── MessageBubble ───────────────────────────────────────── */

function MessageBubble({
  message, currentUser, onStartEdit, onDelete, onReact,
  onDownloadAttachment, onPreviewAttachment,
  editingMessageId, openMenuId, setOpenMenuId, openReactionId, setOpenReactionId,
}) {
  const isOwn        = message.author?.id === currentUser?.id;
  const reactions    = message.reactions || [];
  const attachments  = message.attachments || [];
  const canReact     = !isOwn && !message.deleted;
  const canManage    = isOwn && !message.deleted;
  const showMenu     = openMenuId === message.id;
  const showReactions= openReactionId === message.id;

  function toggleMenu() {
    setOpenReactionId(null);
    setOpenMenuId(showMenu ? null : message.id);
  }
  function toggleReactions() {
    setOpenMenuId(null);
    setOpenReactionId(showReactions ? null : message.id);
  }
  function handleReactionClick(emoji) {
    onReact(message.id, emoji);
    setOpenReactionId(null);
  }
  function handleReactionBadgeClick(emoji, byCurrentUser) {
    if (!byCurrentUser) return;
    onReact(message.id, emoji);
  }

  return (
    <div className={`group flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`relative flex max-w-[min(88%,26rem)] items-end gap-2 sm:max-w-[78%] ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>

        {/* Avatar */}
        {!isOwn && (
          <Avatar
            label={`${message.author?.prenom || ''} ${message.author?.nom || ''}`}
            photoUrl={message.author?.photo_profil_url}
            className="h-8 w-8 text-[10px]"
          />
        )}

        <div className="min-w-0">
          {/* Auteur */}
          {!isOwn && (
            <p className="mb-1.5 ml-1 text-[11px] font-semibold text-slate-400">
              {message.author ? `${message.author.prenom} ${message.author.nom}` : 'Auteur'}
            </p>
          )}

          {/* Bulle */}
          <div className={`relative overflow-hidden transition-all duration-200 ${
            isOwn
              ? 'rounded-[18px] rounded-br-[4px] bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/25'
              : 'rounded-[18px] rounded-bl-[4px] bg-white text-slate-800 shadow-sm ring-1 ring-slate-200/80 hover:shadow-md hover:ring-slate-300/60'
          }`}>
            {message.deleted ? (
              <div className={`flex items-center gap-2 px-4 py-3 ${isOwn ? 'text-blue-200' : 'text-slate-400'}`}>
                <TrashIcon className="h-3.5 w-3.5" />
                <p className="text-sm italic">Message supprimé</p>
              </div>
            ) : (
              <>
                {message.contenu && (
                  <p className="px-4 py-3 text-sm leading-relaxed">{message.contenu}</p>
                )}
                {attachments.length > 0 && (
                  <div className="mt-1 grid gap-2 px-3 pb-3">
                    {attachments.map((attachment) =>
                      attachment.mime_type?.startsWith('audio/') ? (
                        <AudioAttachment
                          key={attachment.id}
                          attachment={attachment}
                          onPreviewAttachment={onPreviewAttachment}
                        />
                      ) : (
                        <button
                          key={attachment.id}
                          type="button"
                          disabled={!attachment.available}
                          onClick={() => attachment.available && onDownloadAttachment?.(attachment.id, attachment.nom_original)}
                          className={`group/att flex items-center gap-3 rounded-xl text-left transition-all duration-150 ${
                            attachment.available
                              ? 'bg-white/90 px-3 py-2.5 shadow-sm hover:bg-white hover:shadow-md active:scale-[0.98]'
                              : 'bg-white/40 px-3 py-2.5 opacity-60'
                          }`}
                        >
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            attachment.available
                              ? 'bg-emerald-100 text-emerald-600'
                              : 'bg-slate-100 text-slate-400'
                          }`}>
                            <FileIcon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-semibold text-slate-800">{attachment.nom_original}</span>
                            <span className="block text-[11px] text-slate-400">
                              {attachment.available ? 'Télécharger' : 'Indisponible'}
                            </span>
                          </span>
                          {attachment.available && (
                            <DownloadIcon className="h-3.5 w-3.5 shrink-0 text-emerald-500 transition-transform duration-150 group-hover/att:translate-y-0.5" />
                          )}
                        </button>
                      )
                    )}
                  </div>
                )}
              </>
            )}
            {message.edited && (
              <p className={`px-4 pb-2 text-[10px] ${isOwn ? 'text-blue-200' : 'text-slate-400'}`}>
                Modifié
              </p>
            )}
          </div>

          {/* Meta : reactions + lu */}
          <div className={`mt-1.5 flex items-center gap-2 ${isOwn ? 'justify-end pr-1' : 'pl-1'}`}>
            {reactions.length > 0 && (
              <div className="inline-flex items-center gap-0.5 rounded-full bg-white px-2 py-1 text-xs shadow-sm ring-1 ring-slate-200/80">
                {reactions.map((reaction) => (
                  <button
                    key={`${message.id}-${reaction.emoji}`}
                    type="button"
                    onClick={() => handleReactionBadgeClick(reaction.emoji, reaction.byCurrentUser)}
                    className={`rounded-full px-1 py-0.5 transition-all duration-150 ${
                      reaction.byCurrentUser
                        ? 'bg-blue-50 font-semibold text-blue-700 hover:bg-blue-100 hover:scale-110'
                        : 'text-slate-600 hover:scale-110'
                    }`}
                    title={reaction.byCurrentUser ? `Retirer ${reaction.emoji}` : `${reaction.emoji}`}
                  >
                    {reaction.emoji}{reaction.count > 1 ? ` ${reaction.count}` : ''}
                  </button>
                ))}
              </div>
            )}
            {isOwn && (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                {message.seenByOthers
                  ? <CheckDoubleIcon className="h-3.5 w-3.5 text-blue-400" />
                  : <CheckIcon className="h-3.5 w-3.5" />
                }
                {!message.deleted && !message.seenByOthers && <span>Envoyé</span>}
              </span>
            )}
          </div>
        </div>

        {/* Actions (hover) */}
        <div className={`flex shrink-0 items-center gap-1 opacity-0 transition-all duration-150 group-hover:opacity-100 ${isOwn ? 'flex-row-reverse' : ''}`}>
          {canReact && (
            <div className="relative">
              <button
                type="button"
                title="Réagir"
                onClick={toggleReactions}
                className={`flex h-7 w-7 items-center justify-center rounded-full transition-all duration-150 hover:scale-110 ${
                  showReactions
                    ? 'bg-blue-100 text-blue-700 shadow-sm ring-1 ring-blue-200'
                    : 'bg-white text-slate-400 shadow-sm ring-1 ring-slate-200 hover:text-slate-600'
                }`}
              >
                <SmileIcon className="h-3.5 w-3.5" />
              </button>
              {showReactions && (
                <div className="absolute bottom-9 right-0 z-20 flex items-center gap-1 rounded-2xl bg-white px-2 py-2 shadow-xl ring-1 ring-slate-200/80">
                  {QUICK_REACTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handleReactionClick(emoji)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-base transition-all duration-150 hover:scale-125 hover:bg-slate-100"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {canManage && (
            <div className="relative">
              <button
                type="button"
                title="Actions"
                onClick={toggleMenu}
                className={`flex h-7 w-7 items-center justify-center rounded-full transition-all duration-150 hover:scale-110 ${
                  showMenu
                    ? 'bg-blue-100 text-blue-700 shadow-sm ring-1 ring-blue-200'
                    : 'bg-white text-slate-400 shadow-sm ring-1 ring-slate-200 hover:text-slate-600'
                }`}
              >
                <DotsIcon className="h-3.5 w-3.5" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-9 z-20 min-w-[148px] overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-slate-200/80">
                  <button
                    type="button"
                    onClick={() => { onStartEdit(message); setOpenMenuId(null); }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-[13px] font-medium text-slate-700 transition-all duration-150 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <PencilIcon className="h-3.5 w-3.5 text-slate-400" />
                    Modifier
                  </button>
                  <div className="h-px bg-slate-100" />
                  <button
                    type="button"
                    onClick={() => { onDelete(message.id); setOpenMenuId(null); }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-[13px] font-medium text-red-600 transition-all duration-150 hover:bg-red-50"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                    Supprimer
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── AudioAttachment ─────────────────────────────────────── */

function AudioAttachment({ attachment, onPreviewAttachment }) {
  const [audioUrl, setAudioUrl] = useState('');
  const [loading, setLoading]   = useState(true);
  const objectUrlRef            = useRef('');

  useEffect(() => {
    let cancelled = false;
    async function loadAudio() {
      if (!attachment.available) { setLoading(false); return; }
      try {
        const url = await onPreviewAttachment?.(attachment.id, attachment.nom_original);
        if (cancelled) { if (url) URL.revokeObjectURL(url); return; }
        objectUrlRef.current = url || '';
        setAudioUrl(url || '');
      } catch {
        if (!cancelled) setAudioUrl('');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadAudio();
    return () => {
      cancelled = true;
      if (objectUrlRef.current) { URL.revokeObjectURL(objectUrlRef.current); objectUrlRef.current = ''; }
    };
  }, [attachment.available, attachment.id, attachment.nom_original, onPreviewAttachment]);

  return (
    <div className={`rounded-xl transition-all duration-150 ${
      attachment.available ? 'bg-white/90 p-3 shadow-sm hover:shadow-md' : 'bg-white/40 p-3 opacity-60'
    }`}>
      <div className="flex items-center gap-3">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
          attachment.available ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'
        }`}>
          <MicIcon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-slate-800">{attachment.nom_original}</p>
          <p className="text-[11px] text-slate-400">
            {attachment.available ? 'Message vocal' : 'Audio indisponible'}
          </p>
        </div>
      </div>
      <div className="mt-2.5">
        {loading
          ? <p className="text-[12px] text-slate-400">Chargement…</p>
          : audioUrl
            ? <audio controls src={audioUrl} className="w-full rounded-lg" />
            : null
        }
      </div>
    </div>
  );
}

/* ─── MessagesView ────────────────────────────────────────── */

export function MessagesView({
  conversations, selectedConversationId, setSelectedConversationId,
  selectedConversation, messages, workspaceKind, currentUser,
  messageText, setMessageText, handleSendMessage,
  handleDownloadMessageAttachment, handlePreviewMessageAttachment,
  handleEditMessage, handleDeleteMessage, handleDeleteConversation,
  handleReportConversation, handleReactMessage, handleViewFreelancerProfile,
  handleToggleConversationBlock, handleToggleConversationVisibility,
  handleListMissionProposals, handleCreateMissionProposal, handleAcceptMissionProposal,
}) {
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingText, setEditingText]           = useState('');
  const [searchQuery, setSearchQuery]           = useState('');
  const [openMenuId, setOpenMenuId]             = useState(null);
  const [openReactionId, setOpenReactionId]     = useState(null);
  const [reportOpen, setReportOpen]             = useState(false);
  const [reportReason, setReportReason]         = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [selectedFiles, setSelectedFiles]       = useState([]);
  const [filePickerKey, setFilePickerKey]       = useState(0);
  const [isRecording, setIsRecording]           = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordingStatus, setRecordingStatus]   = useState('');
  const [proposalOpen, setProposalOpen]         = useState(false);
  const [proposals, setProposals]               = useState([]);
  const [proposalForm, setProposalForm]         = useState({
    titre: '', description: '', budget: '', pays: 'Madagascar', date_debut_prevue: '', date_fin_prevue: '',
  });
  const recorderRef = useRef(null);
  const chunksRef   = useRef([]);
  const timerRef    = useRef(null);
  const streamRef   = useRef(null);

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    return conversations.filter((c) =>
      String(c.titre || '').toLowerCase().includes(searchQuery.trim().toLowerCase())
    );
  }, [conversations, searchQuery]);

  function startEdit(message) {
    setEditingMessageId(message.id);
    setEditingText(message.contenu);
  }
  function cancelEdit() {
    setEditingMessageId(null);
    setEditingText('');
  }
  function openReportDialog() {
    setOpenMenuId(null);
    setReportReason('');
    setReportOpen(true);
  }
  function cancelReportDialog() {
    if (reportSubmitting) return;
    setReportOpen(false);
    setReportReason('');
  }
  async function submitReportDialog() {
    const cleaned = String(reportReason || '').trim();
    if (cleaned.length < 10 || reportSubmitting) return;
    setReportSubmitting(true);
    try {
      await handleReportConversation?.(selectedConversation?.id, cleaned);
      setReportOpen(false);
      setReportReason('');
    } finally {
      setReportSubmitting(false);
    }
  }
  async function submitEdit() {
    if (!editingMessageId || !editingText.trim()) return;
    await handleEditMessage(editingMessageId, editingText.trim());
    cancelEdit();
  }
  function handleFilePick(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setSelectedFiles((cur) => [...cur, ...files].slice(0, 5));
    setFilePickerKey((cur) => cur + 1);
  }
  function removeSelectedFile(idx) {
    setSelectedFiles((cur) => cur.filter((_, i) => i !== idx));
  }
  function clearRecordingTimer() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }
  function stopRecordingStream() {
    if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
  }
  async function startRecording() {
    if (isRecording) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecordingStatus('Enregistrement audio indisponible sur ce navigateur.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime =
        MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' :
        MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' :
        MediaRecorder.isTypeSupported('audio/ogg;codecs=opus') ? 'audio/ogg;codecs=opus' : '';
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current   = [];
      streamRef.current   = stream;
      setRecordingSeconds(0);
      setRecordingStatus('Enregistrement en cours…');
      setIsRecording(true);
      recorder.ondataavailable = (e) => { if (e.data?.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = async () => {
        clearRecordingTimer();
        stopRecordingStream();
        setIsRecording(false);
        const mimeType  = recorder.mimeType || 'audio/webm';
        const extension = mimeType.includes('ogg') ? 'ogg' : 'webm';
        const blob      = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size > 0) {
          const file = new File([blob], `message-audio-${Date.now()}.${extension}`, { type: mimeType });
          setSelectedFiles((cur) => [...cur, file].slice(0, 5));
        }
        chunksRef.current = [];
        setRecordingStatus('');
      };
      recorder.start();
      timerRef.current = setInterval(() => {
        setRecordingSeconds((cur) => {
          const next = cur + 1;
          if (next >= 30) { stopRecording(); return 30; }
          return next;
        });
      }, 1000);
    } catch (err) {
      setIsRecording(false);
      stopRecordingStream();
      clearRecordingTimer();
      setRecordingStatus(err?.message || "Impossible de démarrer l'enregistrement.");
    }
  }
  function stopRecording() {
    if (!isRecording) return;
    clearRecordingTimer();
    try { recorderRef.current?.stop(); } catch { stopRecordingStream(); setIsRecording(false); }
  }
  useEffect(() => () => {
    clearRecordingTimer();
    stopRecordingStream();
    try { recorderRef.current?.stop?.(); } catch { /* noop */ }
  }, []);
  async function submitMessage(e) {
    e.preventDefault();
    await handleSendMessage({ text: messageText, files: selectedFiles });
    setSelectedFiles([]);
    setFilePickerKey((cur) => cur + 1);
  }

  useEffect(() => {
    if (!selectedConversationId) return;
    handleListMissionProposals?.(selectedConversationId)
      .then((result) => setProposals(result?.items || []))
      .catch(() => setProposals([]));
  }, [selectedConversationId, handleListMissionProposals]);

  return (
    <section className="h-[calc(100dvh-5rem)] min-h-0">
      <div className="grid h-full min-h-0 gap-3 grid-rows-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)] xl:grid-rows-1">

        {/* ── Sidebar conversations ── */}
        <Panel className="flex h-full min-h-0 flex-col overflow-hidden p-0 shadow-sm">
          {/* Search header */}
          <div className="shrink-0 border-b border-slate-100 px-4 pt-5 pb-4">
            <h3 className="text-[15px] font-bold tracking-tight text-slate-900">Discussions</h3>
            <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-slate-100/80 px-3.5 py-2.5 transition-all duration-200 focus-within:bg-white focus-within:shadow-sm focus-within:ring-1 focus-within:ring-slate-200">
              <SearchIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher…"
                className="w-full bg-transparent text-[13px] text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* List */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {filteredConversations.length > 0 ? (
              <div className="flex flex-col divide-y divide-slate-100">
                {filteredConversations.map((conversation) => (
                  <ConversationItem
                    key={conversation.id}
                    conversation={conversation}
                    isActive={selectedConversationId === conversation.id}
                    onSelect={() => setSelectedConversationId(conversation.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="p-6">
                <EmptyState title="Aucune conversation" text="Les discussions apparaîtront ici." />
              </div>
            )}
          </div>
        </Panel>

        {/* ── Conversation principale ── */}
        <Panel className="grid h-full min-h-0 grid-rows-[auto_1fr_auto] overflow-hidden p-0 shadow-sm">

          {/* Header */}
          <div className="flex shrink-0 items-center gap-3 border-b border-slate-100 bg-white px-5 py-3.5">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar
                label={selectedConversation?.titre || 'Bridge'}
                photoUrl={selectedConversation?.avatar_url}
                online={selectedConversation?.other_online}
                className="h-9 w-9 text-[10px]"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {selectedConversation?.type_conversation === 'directe' && (
                    <PresenceDot online={Boolean(selectedConversation?.other_online)} />
                  )}
                  <h3 className="truncate text-[15px] font-bold text-slate-900">
                    {selectedConversation?.titre || 'Sélectionnez une conversation'}
                  </h3>
                </div>
                <p className="truncate text-[12px] text-slate-400">
                  {selectedConversation?.type_conversation === 'directe'
                    ? selectedConversation?.other_online ? 'En ligne' : 'Hors ligne'
                    : selectedConversation?.type_conversation || 'Messagerie'}
                </p>
              </div>
            </div>

            {selectedConversation && (
              <div className="flex shrink-0 items-center gap-1.5">
                {workspaceKind === 'admin' && (
                  <>
                    <HeaderActionButton
                      onClick={() => handleToggleConversationBlock?.(selectedConversation)}
                      title={selectedConversation.blocked ? 'Débloquer' : 'Bloquer'}
                      tone={selectedConversation.blocked ? 'emerald' : 'amber'}
                    >
                      {selectedConversation.blocked
                        ? <UnlockIcon className="h-4 w-4" />
                        : <LockIcon className="h-4 w-4" />}
                    </HeaderActionButton>
                    <HeaderActionButton
                      onClick={() => handleToggleConversationVisibility?.(selectedConversation)}
                      title={selectedConversation.hidden ? 'Réafficher' : 'Masquer'}
                      tone={selectedConversation.hidden ? 'blue' : 'slate'}
                    >
                      {selectedConversation.hidden
                        ? <EyeIcon className="h-4 w-4" />
                        : <EyeOffIcon className="h-4 w-4" />}
                    </HeaderActionButton>
                  </>
                )}
                {selectedConversation.type_conversation === 'directe' &&
                  selectedConversation.other_role_code === 'freelance' &&
                  selectedConversation.other_user_id && (
                  <HeaderActionButton
                    onClick={() => handleViewFreelancerProfile?.(selectedConversation.other_user_id)}
                    title="Voir profil"
                    tone="slate"
                  >
                    <UserIcon className="h-4 w-4" />
                  </HeaderActionButton>
                )}
                {workspaceKind === 'client' &&
                selectedConversation?.type_conversation === 'directe' &&
                selectedConversation?.other_role_code === 'freelance' ? (
                  <HeaderActionButton onClick={() => setProposalOpen(true)} title="Proposer mission" tone="blue">
                    <BriefcaseIcon className="h-4 w-4" />
                  </HeaderActionButton>
                ) : null}
                {workspaceKind === 'freelance' &&
                selectedConversation?.type_conversation === 'directe' ? (
                  <HeaderActionButton onClick={() => setProposalOpen(true)} title="Voir propositions" tone="blue">
                    <BriefcaseIcon className="h-4 w-4" />
                  </HeaderActionButton>
                ) : null}
                <HeaderActionButton onClick={openReportDialog} title="Signaler" tone="rose">
                  <FlagIcon className="h-4 w-4" />
                </HeaderActionButton>
                <HeaderActionButton
                  onClick={() => handleDeleteConversation(selectedConversation.id)}
                  title="Supprimer"
                  tone="red"
                >
                  <TrashIcon className="h-4 w-4" />
                </HeaderActionButton>
              </div>
            )}
          </div>

          {/* Messages feed */}
          <div className="flex min-h-0 flex-col gap-3 overflow-y-auto bg-slate-50/40 px-4 py-5">
            {messages.length > 0 ? (
              messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  currentUser={currentUser}
                  onStartEdit={startEdit}
                  onDelete={handleDeleteMessage}
                  onReact={handleReactMessage}
                  onDownloadAttachment={handleDownloadMessageAttachment}
                  onPreviewAttachment={handlePreviewMessageAttachment}
                  editingMessageId={editingMessageId}
                  openMenuId={openMenuId}
                  setOpenMenuId={setOpenMenuId}
                  openReactionId={openReactionId}
                  setOpenReactionId={setOpenReactionId}
                />
              ))
            ) : (
              <div className="flex h-full items-center justify-center">
                <EmptyState title="Aucun message" text="Choisissez une conversation pour commencer." />
              </div>
            )}
          </div>

          {/* Zone de saisie */}
          <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-3.5">
            {/* Édition en cours */}
            {editingMessageId && (
              <div className="mb-3 rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-3">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-blue-500">
                  Modification
                </p>
                <div className="flex items-center gap-2">
                  <input
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-all duration-150 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
                  />
                  <IconButton type="button" title="Valider" tone="primary" onClick={submitEdit}>
                    <CheckIcon className="h-4 w-4" />
                  </IconButton>
                  <IconButton type="button" title="Annuler" onClick={cancelEdit}>
                    <CloseIcon className="h-4 w-4" />
                  </IconButton>
                </div>
              </div>
            )}

            <form className="grid gap-2.5" onSubmit={submitMessage}>
              {/* Input row */}
              <div className="flex items-end gap-2">
                {/* Message input pill */}
                <div className="flex min-w-0 flex-1 items-center rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm transition-all duration-150 focus-within:border-slate-300 focus-within:shadow-md">
                  <input
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Écrire un message…"
                    className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                  />
                </div>

                {/* Attach */}
                <label
                  className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700 active:scale-95"
                  title="Joindre des fichiers"
                >
                  <PaperclipIcon className="h-4 w-4" />
                  <input key={filePickerKey} type="file" multiple className="hidden" onChange={handleFilePick} />
                </label>

                {/* Record */}
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  title={isRecording ? "Arrêter l'enregistrement" : 'Enregistrer un message audio'}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm transition-all duration-150 active:scale-95 ${
                    isRecording
                      ? 'bg-rose-500 text-white hover:bg-rose-600'
                      : 'border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700'
                  }`}
                >
                  {isRecording
                    ? <StopIcon className="h-4 w-4" />
                    : <MicIcon className="h-4 w-4" />}
                </button>

                {/* Send */}
                <button
                  type="submit"
                  title="Envoyer"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition-all duration-150 hover:bg-slate-800 active:scale-95 active:bg-slate-950"
                >
                  <SendIcon className="h-4 w-4" />
                </button>
              </div>

              {/* Recording status */}
              {recordingStatus && (
                <p className={`text-[12px] font-medium ${isRecording ? 'text-rose-500' : 'text-slate-400'}`}>
                  {recordingStatus}{isRecording ? ` · ${recordingSeconds}/30s` : ''}
                </p>
              )}

              {/* Fichiers sélectionnés */}
              {selectedFiles.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedFiles.map((file, idx) => (
                    <span
                      key={`${file.name}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-medium text-slate-600 shadow-sm"
                    >
                      <FileIcon className="h-3 w-3 text-blue-500" />
                      <span className="max-w-[120px] truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeSelectedFile(idx)}
                        className="ml-0.5 rounded-full p-0.5 text-slate-400 transition-all duration-150 hover:bg-slate-100 hover:text-slate-600 active:scale-95"
                      >
                        <CloseIcon className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </form>
          </div>
        </Panel>
      </div>

      <ReportDialog
        open={reportOpen}
        conversationTitle={selectedConversation?.titre || ''}
        description={reportReason}
        setDescription={setReportReason}
        onCancel={cancelReportDialog}
        onConfirm={submitReportDialog}
        submitting={reportSubmitting}
      />
      {proposalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 bg-slate-900/40" onClick={() => setProposalOpen(false)} aria-label="Fermer" />
          <Panel className="relative z-10 w-full max-w-xl space-y-3">
            {workspaceKind === 'client' ? (
              <>
                <h3 className="text-lg font-semibold text-slate-900">Proposer une mission directe</h3>
                <TextInput value={proposalForm.titre} onChange={(e) => setProposalForm((c) => ({ ...c, titre: e.target.value }))} placeholder="Titre" />
                <TextArea value={proposalForm.description} onChange={(e) => setProposalForm((c) => ({ ...c, description: e.target.value }))} rows="4" placeholder="Description" />
                <TextInput value={proposalForm.budget} onChange={(e) => setProposalForm((c) => ({ ...c, budget: e.target.value }))} placeholder="Budget (MGA)" />
                <CountrySelect value={proposalForm.pays} onChange={(e) => setProposalForm((c) => ({ ...c, pays: e.target.value }))} />
                <div className="grid gap-2 sm:grid-cols-2">
                  <TextInput type="date" value={proposalForm.date_debut_prevue} onChange={(e) => setProposalForm((c) => ({ ...c, date_debut_prevue: e.target.value }))} />
                  <TextInput type="date" value={proposalForm.date_fin_prevue} onChange={(e) => setProposalForm((c) => ({ ...c, date_fin_prevue: e.target.value }))} />
                </div>
                <div className="flex justify-end gap-2">
                  <SecondaryButton type="button" onClick={() => setProposalOpen(false)}>Annuler</SecondaryButton>
                  <PrimaryButton
                    type="button"
                    onClick={async () => {
                      await handleCreateMissionProposal?.(selectedConversationId, {
                        ...proposalForm,
                        budget: Number(proposalForm.budget || 0),
                        date_debut_prevue: proposalForm.date_debut_prevue || null,
                        date_fin_prevue: proposalForm.date_fin_prevue || null,
                      });
                      const result = await handleListMissionProposals?.(selectedConversationId);
                      setProposals(result?.items || []);
                      setProposalOpen(false);
                    }}
                  >
                    Envoyer proposition
                  </PrimaryButton>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-lg font-semibold text-slate-900">Propositions de mission</h3>
                <div className="grid gap-2">
                  {proposals.filter((proposal) => proposal.statut === 'en_attente').length === 0 ? (
                    <p className="text-sm text-slate-500">Aucune proposition en attente.</p>
                  ) : proposals.filter((proposal) => proposal.statut === 'en_attente').map((proposal) => (
                    <div key={proposal.id} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                      <p className="font-semibold text-slate-800">{proposal.titre} - {Number(proposal.budget || 0).toFixed(2)} Ar</p>
                      <p>{proposal.description}</p>
                      <PrimaryButton
                        type="button"
                        className="mt-2"
                        onClick={async () => {
                          await handleAcceptMissionProposal?.(proposal.id);
                          const result = await handleListMissionProposals?.(selectedConversationId);
                          setProposals(result?.items || []);
                          setProposalOpen(false);
                        }}
                      >
                        Confirmer et démarrer la mission
                      </PrimaryButton>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end">
                  <SecondaryButton type="button" onClick={() => setProposalOpen(false)}>Fermer</SecondaryButton>
                </div>
              </>
            )}
          </Panel>
        </div>
      ) : null}
    </section>
  );
}