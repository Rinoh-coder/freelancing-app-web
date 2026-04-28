import { useEffect, useMemo, useRef, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { TextArea } from '../../components/ui/TextArea.jsx';
import { CheckDoubleIcon, CheckIcon, CloseIcon, DotsIcon, DownloadIcon, EyeIcon, EyeOffIcon, FileIcon, FlagIcon, LockIcon, MicIcon, PaperclipIcon, PencilIcon, SearchIcon, SendIcon, SmileIcon, StopIcon, TrashIcon, UnlockIcon, UserIcon } from '../../components/ui/icons.jsx';
import { resolvePhotoUrl } from '../../utils/url.js';

const QUICK_REACTIONS = ['\u{2764}\u{FE0F}', '\u{1F62E}', '\u{1F602}', '\u{1F91D}', '\u{1F44E}'];

function Avatar({ label, photoUrl, className = '', online = false }) {
  const [avatarError, setAvatarError] = useState(false);
  const initials = String(label || 'B').split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const resolvedUrl = resolvePhotoUrl(photoUrl || '');

  return (
    <div className="relative">
      <div className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 to-violet-500 text-sm font-bold text-white shadow-md transition-transform hover:scale-105 ${className}`}>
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
        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500"></span>
      )}
    </div>
  );
}

function PresenceDot({ online }) {
  return (
    <span
      className={`inline-flex h-2.5 w-2.5 shrink-0 rounded-full transition-all duration-300 ${online ? 'bg-emerald-500 shadow-lg shadow-emerald-500/30' : 'bg-rose-400'}`}
      title={online ? 'En ligne' : 'Hors ligne'}
      aria-label={online ? 'En ligne' : 'Hors ligne'}
    />
  );
}

function ReportDialog({ open, conversationTitle, description, setDescription, onCancel, onConfirm, submitting }) {
  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200" role="dialog" aria-modal="true" aria-labelledby="report-dialog-title">
      <button type="button" className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" aria-label="Fermer le signalement" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between gap-3 bg-gradient-to-r from-rose-50 to-white px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 text-white shadow-md">
              <FlagIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 id="report-dialog-title" className="text-lg font-semibold text-slate-950">Signaler la discussion</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">Explique brievement ce qui se passe pour nous aider à intervenir.</p>
              {conversationTitle ? <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">{conversationTitle}</p> : null}
            </div>
          </div>
          <IconButton type="button" onClick={onCancel} aria-label="Fermer" title="Fermer">
            <CloseIcon className="h-4.5 w-4.5" />
          </IconButton>
        </div>

        <div className="space-y-4 px-5 py-5 sm:px-6">
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Raison du signalement</label>
            <TextArea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows="5"
              placeholder="Décrivez le problème (spam, comportement inapproprié, etc.)"
              className="focus:ring-2 focus:ring-rose-500/20"
            />
          </div>
          <p className="text-xs leading-5 text-slate-500">Votre signalement sera transmis à notre équipe avec ce message. Minimum 10 caractères.</p>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200/70 bg-slate-50/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <SecondaryButton type="button" className="w-full sm:w-auto" onClick={onCancel}>
            Annuler
          </SecondaryButton>
          <PrimaryButton
            type="button"
            onClick={onConfirm}
            disabled={submitting || String(description || '').trim().length < 10}
            className="w-full !bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 sm:w-auto"
          >
            {submitting ? 'Envoi...' : 'Envoyer'}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

function ConversationItem({ conversation, isActive, onSelect }) {
  const preview = conversation.lastMessage?.contenu || 'Aucun message';
  const unreadCount = Number(conversation.unreadCount || 0);
  const isDirect = conversation.type_conversation === 'directe';

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`
        group flex h-16 items-center gap-3 px-4 text-left transition-all duration-200
        ${isActive 
          ? 'bg-gradient-to-r from-blue-50 to-white border-l-4 border-blue-500 shadow-inner' 
          : 'hover:bg-gradient-to-r hover:from-slate-50 hover:to-white'
        }
      `}
    >
      <Avatar label={conversation.titre} photoUrl={conversation.avatar_url} online={conversation.other_online} className="h-10 w-10 text-[11px]" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            {isDirect ? <PresenceDot online={Boolean(conversation.other_online)} /> : null}
            <p className={`truncate text-sm font-semibold ${isActive ? 'text-blue-700' : 'text-slate-900'}`}>{conversation.titre}</p>
          </div>
          {unreadCount > 0 ? (
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-blue-600 px-1.5 py-0.5 text-[11px] font-bold text-white shadow-sm animate-pulse">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          ) : null}
        </div>
        <p className="mt-1 truncate text-xs text-slate-500">{preview}</p>
      </div>
    </button>
  );
}

function MessageBubble({ message, currentUser, onStartEdit, onDelete, onReact, onDownloadAttachment, onPreviewAttachment, editingMessageId, openMenuId, setOpenMenuId, openReactionId, setOpenReactionId }) {
  const isOwn = message.author?.id === currentUser?.id;
  const reactions = message.reactions || [];
  const attachments = message.attachments || [];
  const canReact = !isOwn && !message.deleted;
  const canManage = isOwn && !message.deleted;
  const showMenu = openMenuId === message.id;
  const showReactions = openReactionId === message.id;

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
    <div className={`group flex ${isOwn ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
      <div className="relative flex max-w-[min(92%,28rem)] items-end gap-2 sm:max-w-[82%]">
        {!isOwn && (
          <div className="transition-transform hover:scale-105">
            <Avatar label={`${message.author?.prenom || ''} ${message.author?.nom || ''}`} photoUrl={message.author?.photo_profil_url} className="h-8 w-8 text-[10px]" />
          </div>
        )}

        <div>
          {!isOwn && <p className="mb-1 ml-2 text-xs font-medium text-slate-500">{message.author ? `${message.author.prenom} ${message.author.nom}` : 'Auteur'}</p>}
          <div className={`
            relative overflow-hidden transition-all duration-200
            ${isOwn 
              ? 'rounded-[20px] rounded-br-md bg-gradient-to-r from-blue-500 to-violet-600 text-white shadow-md hover:shadow-lg' 
              : 'rounded-[20px] rounded-bl-md bg-white shadow-md ring-1 ring-slate-200 hover:shadow-lg'
            }
          `}>
            {message.deleted ? (
              <div className={isOwn ? 'flex items-center gap-2 px-4 py-3 text-blue-100' : 'flex items-center gap-2 px-4 py-3 text-slate-500'}>
                <TrashIcon className="h-4 w-4" />
                <p className="text-sm italic">Message supprimé</p>
              </div>
            ) : (
              <>
                {message.contenu && <p className="px-4 py-3 text-sm leading-6">{message.contenu}</p>}
                {attachments.length > 0 && (
                  <div className="mt-2 grid gap-2 px-4 pb-3">
                    {attachments.map((attachment) => (
                      attachment.mime_type?.startsWith('audio/')
                        ? (
                          <AudioAttachment
                            key={attachment.id}
                            attachment={attachment}
                            onPreviewAttachment={onPreviewAttachment}
                          />
                        )
                        : (
                          <button
                            key={attachment.id}
                            type="button"
                            disabled={!attachment.available}
                            onClick={() => attachment.available ? onDownloadAttachment?.(attachment.id, attachment.nom_original) : null}
                            className={`group/attach flex items-center gap-3 rounded-xl transition-all duration-200 ${
                              attachment.available 
                                ? 'bg-white/90 px-3 py-2 text-left shadow-sm hover:shadow-md hover:scale-[1.02]' 
                                : 'bg-white/50 px-3 py-2 text-left opacity-70'
                            }`}
                          >
                            <span className={attachment.available ? 'flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-700' : 'flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-700'}>
                              <FileIcon className="h-4.5 w-4.5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold">{attachment.nom_original}</span>
                              <span className="block text-[11px] text-slate-500">
                                {attachment.available ? 'Disponible' : 'Indisponible'}
                              </span>
                            </span>
                            <span className={attachment.available ? 'text-emerald-600 group-hover/attach:translate-x-0.5 transition-transform' : 'text-rose-500'}>
                              <DownloadIcon className="h-4 w-4" />
                            </span>
                          </button>
                        )
                    ))}
                  </div>
                )}
              </>
            )}
            {message.edited && <p className={isOwn ? 'px-4 pb-2 text-[11px] text-blue-100' : 'px-4 pb-2 text-[11px] text-slate-400'}>Modifié</p>}
          </div>
          <div className={isOwn ? 'mt-1 flex items-center justify-end gap-2 pr-1' : 'mt-1 flex items-center gap-2 pl-1'}>
            {reactions.length > 0 && (
              <div className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-xs shadow-md ring-1 ring-slate-200 animate-in fade-in duration-200">
                {reactions.map((reaction) => (
                  <button
                    key={`${message.id}-${reaction.emoji}`}
                    type="button"
                    onClick={() => handleReactionBadgeClick(reaction.emoji, reaction.byCurrentUser)}
                    className={`transition-all duration-200 ${
                      reaction.byCurrentUser 
                        ? 'rounded-full bg-gradient-to-r from-blue-50 to-blue-100 px-1.5 py-0.5 font-semibold text-blue-700 hover:scale-110' 
                        : 'cursor-default rounded-full px-1.5 py-0.5 text-slate-600 hover:scale-110'
                    }`}
                    title={reaction.byCurrentUser ? `Retirer ${reaction.emoji}` : `${reaction.emoji} ${reaction.count}`}
                  >
                    {reaction.emoji} {reaction.count > 1 ? reaction.count : ''}
                  </button>
                ))}
              </div>
            )}
            {isOwn && (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                {message.seenByOthers ? <CheckDoubleIcon className="h-3.5 w-3.5 text-blue-400 animate-in fade-in" /> : <CheckIcon className="h-3.5 w-3.5" />}
                {message.deleted ? 'Supprimé' : message.seenByOthers ? null : 'Envoyé'}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 transition-all duration-200 group-hover:opacity-100">
          {canReact && (
            <div className="relative">
              <button 
                type="button" 
                title="Réagir au message" 
                onClick={toggleReactions} 
                className={`transition-all duration-200 hover:scale-110 ${
                  showReactions 
                    ? 'flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-blue-100 to-blue-200 text-blue-700 shadow-md ring-1 ring-blue-300' 
                    : 'flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 shadow-md ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                <SmileIcon className="h-4 w-4" />
              </button>
              {showReactions && (
                <div className="absolute bottom-10 right-0 z-10 flex items-center gap-1 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-slate-200 animate-in zoom-in-95 duration-150">
                  {QUICK_REACTIONS.map((emoji) => (
                    <button 
                      key={emoji} 
                      type="button" 
                      onClick={() => handleReactionClick(emoji)} 
                      className="flex h-9 w-9 items-center justify-center rounded-full text-lg transition-all duration-200 hover:scale-125 hover:bg-gradient-to-br hover:from-slate-100 hover:to-slate-200"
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
                title="Actions du message" 
                onClick={toggleMenu} 
                className={`transition-all duration-200 hover:scale-110 ${
                  showMenu 
                    ? 'flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-blue-100 to-blue-200 text-blue-700 shadow-md ring-1 ring-blue-300' 
                    : 'flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 shadow-md ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                <DotsIcon className="h-4 w-4" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-10 z-10 min-w-40 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-slate-200 animate-in slide-in-from-top-2 duration-150">
                  <button type="button" onClick={() => { onStartEdit(message); setOpenMenuId(null); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-all duration-200 hover:bg-gradient-to-r hover:from-slate-50 hover:to-slate-100 hover:translate-x-0.5">
                    <PencilIcon className="h-4 w-4" />
                    Modifier
                  </button>
                  <button type="button" onClick={() => { onDelete(message.id); setOpenMenuId(null); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 transition-all duration-200 hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 hover:translate-x-0.5">
                    <TrashIcon className="h-4 w-4" />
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

function AudioAttachment({ attachment, onPreviewAttachment }) {
  const [audioUrl, setAudioUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const objectUrlRef = useRef('');

  useEffect(() => {
    let cancelled = false;

    async function loadAudio() {
        if (!attachment.available) {
          setLoading(false);
          return;
        }

        try {
        const url = await onPreviewAttachment?.(attachment.id, attachment.nom_original);
        if (cancelled) {
          if (url) window.URL.revokeObjectURL(url);
          return;
        }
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
      if (objectUrlRef.current) {
        window.URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = '';
      }
    };
  }, [attachment.available, attachment.id, attachment.nom_original, onPreviewAttachment]);

  return (
    <div className={`rounded-xl transition-all duration-200 ${
      attachment.available 
        ? 'bg-white/90 p-3 shadow-sm hover:shadow-md' 
        : 'bg-white/50 p-3 opacity-70'
    }`}>
      <div className="flex items-center gap-3">
        <span className={attachment.available ? 'flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700' : 'flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-700'}>
          <MicIcon className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{attachment.nom_original}</p>
          <p className="text-[11px] text-slate-500">{attachment.available ? 'Audio disponible' : 'Audio indisponible'}</p>
        </div>
      </div>
      <div className="mt-3">
        {loading ? (
          <p className="text-xs text-slate-500">Chargement de l'audio...</p>
        ) : audioUrl ? (
          <audio controls src={audioUrl} className="w-full rounded-lg" />
        ) : null}
      </div>
    </div>
  );
}

export function MessagesView({ conversations, selectedConversationId, setSelectedConversationId, selectedConversation, messages, workspaceKind, currentUser, messageText, setMessageText, handleSendMessage, handleDownloadMessageAttachment, handlePreviewMessageAttachment, handleEditMessage, handleDeleteMessage, handleDeleteConversation, handleReportConversation, handleReactMessage, handleViewFreelancerProfile, handleToggleConversationBlock, handleToggleConversationVisibility }) {
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [openReactionId, setOpenReactionId] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePickerKey, setFilePickerKey] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordingStatus, setRecordingStatus] = useState('');
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    return conversations.filter((conversation) => String(conversation.titre || '').toLowerCase().includes(searchQuery.trim().toLowerCase()));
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

  function handleFilePick(event) {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    setSelectedFiles((current) => [...current, ...files].slice(0, 5));
    setFilePickerKey((current) => current + 1);
  }

  function removeSelectedFile(index) {
    setSelectedFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
  }

  function clearRecordingTimer() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function stopRecordingStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }

  async function startRecording() {
    if (isRecording) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecordingStatus('Enregistrement audio indisponible sur ce navigateur.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMimeType =
        MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' :
        MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' :
        MediaRecorder.isTypeSupported('audio/ogg;codecs=opus') ? 'audio/ogg;codecs=opus' :
        '';

      const recorder = preferredMimeType ? new MediaRecorder(stream, { mimeType: preferredMimeType }) : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      streamRef.current = stream;
      setRecordingSeconds(0);
      setRecordingStatus('Enregistrement en cours...');
      setIsRecording(true);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        clearRecordingTimer();
        stopRecordingStream();
        setIsRecording(false);

        const mimeType = recorder.mimeType || 'audio/webm';
        const extension = mimeType.includes('ogg') ? 'ogg' : 'webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size > 0) {
          const file = new File([blob], `message-audio-${Date.now()}.${extension}`, { type: mimeType });
          setSelectedFiles((current) => [...current, file].slice(0, 5));
        }
        chunksRef.current = [];
        setRecordingStatus('');
      };

      recorder.start();
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((current) => {
          const next = current + 1;
          if (next >= 30) {
            stopRecording();
            return 30;
          }
          return next;
        });
      }, 1000);
    } catch (error) {
      setIsRecording(false);
      stopRecordingStream();
      clearRecordingTimer();
      setRecordingStatus(error?.message || "Impossible de démarrer l'enregistrement.");
    }
  }

  function stopRecording() {
    if (!isRecording) return;
    clearRecordingTimer();
    try {
      recorderRef.current?.stop();
    } catch {
      stopRecordingStream();
      setIsRecording(false);
    }
  }

  useEffect(() => () => {
    clearRecordingTimer();
    stopRecordingStream();
    try {
      recorderRef.current?.stop?.();
    } catch {
      // noop
    }
  }, []);

  async function submitMessage(event) {
    event.preventDefault();
    await handleSendMessage({ text: messageText, files: selectedFiles });
    setSelectedFiles([]);
    setFilePickerKey((current) => current + 1);
  }

  return (
    <section className="h-[calc(100dvh-5rem)] min-h-0">
      <div className="grid h-full min-h-0 grid-rows-[minmax(0,1fr)_minmax(0,1fr)] gap-4 xl:grid-cols-[360px_minmax(0,1fr)] xl:grid-rows-1">
        {/* Liste des conversations - Style amélioré */}
        <Panel className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl">
          <div className="border-b border-slate-200/80 bg-gradient-to-r from-white to-slate-50/50 px-4 py-5">
            <h3 className="text-xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">Discussions</h3>
            <div className="mt-4 flex items-center gap-3 rounded-full bg-slate-100 px-4 py-3 text-slate-500 transition-all duration-200 focus-within:bg-white focus-within:shadow-md">
              <SearchIcon className="h-4 w-4" />
              <input 
                value={searchQuery} 
                onChange={(event) => setSearchQuery(event.target.value)} 
                placeholder="Rechercher une conversation..." 
                className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-auto custom-scrollbar">
            {filteredConversations.length > 0 ? (
              <div className="flex flex-col divide-y divide-slate-200/60">
                {filteredConversations.map((conversation, index) => (
                  <div key={conversation.id} className="animate-in slide-in-from-left duration-300" style={{ animationDelay: `${index * 50}ms` }}>
                    <ConversationItem
                      conversation={conversation}
                      isActive={selectedConversationId === conversation.id}
                      onSelect={() => setSelectedConversationId(conversation.id)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6"><EmptyState title="Aucune conversation" text="Les discussions apparaitront ici." /></div>
            )}
          </div>
        </Panel>

        {/* Zone de conversation principale */}
        <Panel className="grid h-full min-h-0 grid-rows-[auto_1fr_auto] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl">
          {/* En-tête de conversation */}
          <div className="flex items-center gap-3 border-b border-slate-200/80 bg-gradient-to-r from-white to-slate-50/30 px-5 py-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar 
                label={selectedConversation?.titre || 'Bridge'} 
                photoUrl={selectedConversation?.avatar_url} 
                online={selectedConversation?.other_online}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {selectedConversation?.type_conversation === 'directe' && <PresenceDot online={Boolean(selectedConversation?.other_online)} />}
                  <h3 className="truncate text-lg font-bold text-slate-900">{selectedConversation?.titre || 'Sélectionnez une conversation'}</h3>
                </div>
                <p className="truncate text-sm text-slate-500">
                  {selectedConversation?.type_conversation || 'Messagerie'}
                  {selectedConversation?.type_conversation === 'directe' && (selectedConversation?.other_online ? ' · En ligne' : ' · Hors ligne')}
                </p>
              </div>
            </div>
            {selectedConversation && (
              <div className="flex items-center gap-2">
                {workspaceKind === 'admin' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleToggleConversationBlock?.(selectedConversation)}
                      title={selectedConversation.blocked ? 'Débloquer la discussion' : 'Bloquer la discussion'}
                      className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 hover:scale-110 ${
                        selectedConversation.blocked 
                          ? 'bg-gradient-to-r from-emerald-100 to-emerald-200 text-emerald-700 hover:shadow-md' 
                          : 'bg-gradient-to-r from-amber-50 to-amber-100 text-amber-600 hover:shadow-md'
                      }`}
                    >
                      {selectedConversation.blocked ? <UnlockIcon className="h-4.5 w-4.5" /> : <LockIcon className="h-4.5 w-4.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleConversationVisibility?.(selectedConversation)}
                      title={selectedConversation.hidden ? 'Réafficher la discussion' : 'Masquer la discussion'}
                      className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 hover:scale-110 ${
                        selectedConversation.hidden 
                          ? 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-700 hover:shadow-md' 
                          : 'bg-gradient-to-r from-slate-100 to-slate-200 text-slate-700 hover:shadow-md'
                      }`}
                    >
                      {selectedConversation.hidden ? <EyeIcon className="h-4.5 w-4.5" /> : <EyeOffIcon className="h-4.5 w-4.5" />}
                    </button>
                  </>
                )}
                {selectedConversation.type_conversation === 'directe' && selectedConversation.other_role_code === 'freelance' && selectedConversation.other_user_id && (
                  <button
                    type="button"
                    onClick={() => handleViewFreelancerProfile?.(selectedConversation.other_user_id)}
                    title="Voir profil"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-slate-100 to-slate-200 text-slate-700 transition-all duration-200 hover:scale-110 hover:shadow-md"
                  >
                    <UserIcon className="h-4.5 w-4.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={openReportDialog}
                  title="Signaler la discussion"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-rose-50 to-rose-100 text-rose-600 transition-all duration-200 hover:scale-110 hover:shadow-md"
                >
                  <FlagIcon className="h-4.5 w-4.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteConversation(selectedConversation.id)}
                  title="Supprimer la discussion"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-red-50 to-red-100 text-red-600 transition-all duration-200 hover:scale-110 hover:shadow-md"
                >
                  <TrashIcon className="h-4.5 w-4.5" />
                </button>
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="grid min-h-0 content-start gap-3 overflow-auto bg-gradient-to-b from-slate-50 via-white to-slate-50 px-4 py-5 custom-scrollbar">
            {messages.length > 0 ? (
              messages.map((message, index) => (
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
          <div className="border-t border-slate-200/80 bg-white px-4 py-4">
            {editingMessageId ? (
              <div className="mb-3 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-white p-3 animate-in slide-in-from-top duration-200">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Modification du message</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                  <input 
                    value={editingText} 
                    onChange={(event) => setEditingText(event.target.value)} 
                    className="min-w-0 w-full rounded-xl border border-blue-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" 
                  />
                  <IconButton type="button" title="Mettre à jour" tone="primary" onClick={submitEdit} className="hover:scale-105 transition-transform">
                    <CheckIcon className="h-4.5 w-4.5" />
                  </IconButton>
                  <IconButton type="button" title="Annuler" onClick={cancelEdit} className="hover:scale-105 transition-transform">
                    <CloseIcon className="h-4.5 w-4.5" />
                  </IconButton>
                </div>
              </div>
            ) : null}

            <form className="grid gap-3" onSubmit={submitMessage}>
              <div className="flex flex-wrap items-end gap-2 sm:flex-nowrap sm:gap-3">
                <div className="min-w-0 flex-1 rounded-full bg-slate-100 px-4 py-3 transition-all duration-200 focus-within:bg-white focus-within:shadow-md">
                  <input 
                    value={messageText} 
                    onChange={(event) => setMessageText(event.target.value)} 
                    placeholder="Écrire un message..." 
                    className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" 
                  />
                </div>
                <label className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-all duration-200 hover:scale-110 hover:bg-slate-200 hover:shadow-md" title="Joindre des fichiers">
                  <PaperclipIcon className="h-4.5 w-4.5" />
                  <input key={filePickerKey} type="file" multiple className="hidden" onChange={handleFilePick} />
                </label>
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  title={isRecording ? "Arrêter l'enregistrement" : 'Enregistrer un message audio'}
                  className={`flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 hover:scale-110 hover:shadow-md ${
                    isRecording 
                      ? 'bg-gradient-to-r from-rose-500 to-rose-600 text-white animate-pulse' 
                      : 'bg-gradient-to-r from-blue-500 to-violet-500 text-white'
                  }`}
                >
                  {isRecording ? <StopIcon className="h-4.5 w-4.5" /> : <MicIcon className="h-4.5 w-4.5" />}
                </button>
                <IconButton type="submit" tone="primary" size="lg" title="Envoyer" className="hover:scale-105 transition-transform">
                  <SendIcon className="h-5 w-5" />
                </IconButton>
              </div>
              {recordingStatus && (
                <p className={`text-xs font-semibold transition-all duration-200 ${
                  isRecording ? 'text-rose-500 animate-pulse' : 'text-slate-500'
                }`}>
                  {recordingStatus}{isRecording ? ` (${recordingSeconds}/30s)` : ''}
                </p>
              )}
              {selectedFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 animate-in slide-in-from-top duration-200">
                  {selectedFiles.map((file, index) => (
                    <span key={`${file.name}-${index}`} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-gradient-to-r from-slate-50 to-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
                      <FileIcon className="h-3.5 w-3.5 text-blue-500" />
                      <span className="max-w-40 truncate">{file.name}</span>
                      <button type="button" onClick={() => removeSelectedFile(index)} className="rounded-full p-0.5 text-slate-400 transition-all duration-200 hover:scale-110 hover:bg-slate-200 hover:text-slate-700">
                        <CloseIcon className="h-3.5 w-3.5" />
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
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(135deg, #2563eb, #7c3aed);
        }
      `}</style>
    </section>
  );
}