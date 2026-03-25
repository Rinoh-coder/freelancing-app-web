import { useMemo, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { CheckDoubleIcon, CheckIcon, CloseIcon, DotsIcon, PencilIcon, SearchIcon, SendIcon, SmileIcon, TrashIcon } from '../../components/ui/icons.jsx';

const QUICK_REACTIONS = ['\u{2764}\u{FE0F}', '\u{1F62E}', '\u{1F602}', '\u{1F91D}', '\u{1F44E}'];

function Avatar({ label, className = '' }) {
  const initials = String(label || 'B').split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  return <div className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-500 text-sm font-bold text-white ${className}`}>{initials || 'B'}</div>;
}

function ConversationItem({ conversation, isActive, onSelect }) {
  const preview = conversation.lastMessage?.contenu || 'Aucun message';
  const unreadCount = Number(conversation.unreadCount || 0);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={
        isActive
          ? 'flex h-16 items-center gap-3 bg-blue-50 px-4 text-left'
          : 'flex h-16 items-center gap-3 px-4 text-left transition hover:bg-slate-100'
      }
    >
      <Avatar label={conversation.titre} className="h-10 w-10 text-[11px]" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-slate-900">{conversation.titre}</p>
          {unreadCount > 0 ? (
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          ) : null}
        </div>
        <p className="mt-1 truncate text-xs text-slate-500">{preview}</p>
      </div>
    </button>
  );
}

function MessageBubble({ message, currentUser, onStartEdit, onDelete, onReact, editingMessageId, openMenuId, setOpenMenuId, openReactionId, setOpenReactionId }) {
  const isOwn = message.author?.id === currentUser?.id;
  const reactions = message.reactions || [];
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
    <div className={isOwn ? 'group flex justify-end' : 'group flex justify-start'}>
      <div className="relative flex max-w-[min(92%,28rem)] items-end gap-2 sm:max-w-[82%]">
        {!isOwn ? <Avatar label={`${message.author?.prenom || ''} ${message.author?.nom || ''}`} className="h-8 w-8 text-[10px]" /> : null}

        <div>
          {!isOwn ? <p className="mb-1 ml-2 text-xs font-medium text-slate-500">{message.author ? `${message.author.prenom} ${message.author.nom}` : 'Auteur'}</p> : null}
          <div className={isOwn ? 'rounded-[20px] rounded-br-md bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-white shadow-sm' : 'rounded-[20px] rounded-bl-md bg-slate-100 px-4 py-3 text-slate-900 shadow-sm'}>
            {message.deleted ? (
              <div className={isOwn ? 'flex items-center gap-2 text-blue-100' : 'flex items-center gap-2 text-slate-500'}>
                <TrashIcon className="h-4 w-4" />
                <p className="text-sm italic">Message supprime</p>
              </div>
            ) : (
              <p className="text-sm leading-6">{message.contenu}</p>
            )}
            {message.edited ? <p className={isOwn ? 'mt-1 text-[11px] text-blue-100' : 'mt-1 text-[11px] text-slate-400'}>Modifie</p> : null}
          </div>
          <div className={isOwn ? 'mt-1 flex items-center justify-end gap-2 pr-1' : 'mt-1 flex items-center gap-2 pl-1'}>
            {reactions.length > 0 ? (
              <div className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-xs shadow-sm ring-1 ring-slate-200">
                {reactions.map((reaction) => (
                  <button
                    key={`${message.id}-${reaction.emoji}`}
                    type="button"
                    onClick={() => handleReactionBadgeClick(reaction.emoji, reaction.byCurrentUser)}
                    className={reaction.byCurrentUser ? 'rounded-full bg-blue-50 px-1.5 py-0.5 font-semibold text-blue-700 transition hover:bg-blue-100' : 'cursor-default rounded-full px-1.5 py-0.5 text-slate-600'}
                    title={reaction.byCurrentUser ? `Retirer ${reaction.emoji}` : `${reaction.emoji} ${reaction.count}`}
                    aria-label={reaction.byCurrentUser ? `Retirer ${reaction.emoji}` : `${reaction.emoji} ${reaction.count}`}
                  >
                    {reaction.emoji} {reaction.count > 1 ? reaction.count : ''}
                  </button>
                ))}
              </div>
            ) : null}
            {isOwn ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                {message.seenByOthers ? <CheckDoubleIcon className="h-3.5 w-3.5 text-blue-400" /> : <CheckIcon className="h-3.5 w-3.5" />}
                {message.deleted ? 'Supprime' : message.seenByOthers ? null : 'Envoye'}
              </span>
            ) : null}
          </div>
        </div>

        <div className={isOwn ? 'flex items-center gap-1 opacity-0 transition group-hover:opacity-100' : 'flex items-center gap-1 opacity-0 transition group-hover:opacity-100'}>
          {canReact ? (
            <div className="relative">
              <button type="button" title="Reagir au message" aria-label="Reagir au message" onClick={toggleReactions} className={showReactions ? 'flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700 shadow-sm ring-1 ring-blue-200' : 'flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50'}>
                <SmileIcon className="h-4 w-4" />
              </button>
              {showReactions ? (
                <div className="absolute bottom-10 right-0 z-10 flex items-center gap-1 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200">
                  {QUICK_REACTIONS.map((emoji) => (
                    <button key={emoji} type="button" title={`Reagir avec ${emoji}`} aria-label={`Reagir avec ${emoji}`} onClick={() => handleReactionClick(emoji)} className="flex h-9 w-9 items-center justify-center rounded-full text-lg transition hover:bg-slate-100">
                      {emoji}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {canManage ? (
            <div className="relative">
              <button type="button" title="Actions du message" aria-label="Actions du message" onClick={toggleMenu} className={showMenu ? 'flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700 shadow-sm ring-1 ring-blue-200' : 'flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50'}>
                <DotsIcon className="h-4 w-4" />
              </button>
              {showMenu ? (
                <div className="absolute right-0 top-10 z-10 min-w-40 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200">
                  <button type="button" onClick={() => { onStartEdit(message); setOpenMenuId(null); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100">
                    <PencilIcon className="h-4 w-4" />
                    Modifier
                  </button>
                  <button type="button" onClick={() => { onDelete(message.id); setOpenMenuId(null); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50">
                    <TrashIcon className="h-4 w-4" />
                    Supprimer
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function MessagesView({ conversations, selectedConversationId, setSelectedConversationId, selectedConversation, messages, currentUser, messageText, setMessageText, handleSendMessage, handleEditMessage, handleDeleteMessage, handleDeleteConversation, handleReactMessage }) {
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [openReactionId, setOpenReactionId] = useState(null);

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

  async function submitEdit() {
    if (!editingMessageId || !editingText.trim()) return;
    await handleEditMessage(editingMessageId, editingText.trim());
    cancelEdit();
  }

  return (
    <section className="h-[calc(100dvh-5.5rem-2rem)] min-h-0">
      <div className="grid h-full min-h-0 grid-rows-[minmax(0,1fr)_minmax(0,1fr)] gap-4 xl:grid-cols-[340px_minmax(0,1fr)] xl:grid-rows-1">
        <Panel className="flex h-full min-h-0 flex-col overflow-hidden p-0 shadow-sm">
          <div className="border-b border-slate-200 px-4 py-4">
            <h3 className="text-lg font-bold text-slate-900 sm:text-xl">Discussions</h3>
            <div className="mt-4 flex items-center gap-3 rounded-full bg-slate-100 px-4 py-3 text-slate-500">
              <SearchIcon className="h-4 w-4" />
              <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Rechercher une conversation" className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400" />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-auto">
            {filteredConversations.length > 0 ? (
              <div className="flex flex-col divide-y divide-slate-200/80">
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
              <div className="p-3"><EmptyState title="Aucune conversation" text="Les discussions apparaitront ici." /></div>
            )}
          </div>
        </Panel>

        <Panel className="grid h-full min-h-0 grid-rows-[auto_1fr_auto] overflow-hidden p-0 shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-4 sm:px-5">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar label={selectedConversation?.titre || 'Bridge'} />
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold text-slate-900 sm:text-lg">{selectedConversation?.titre || 'Selectionnez une conversation'}</h3>
                <p className="truncate text-sm text-slate-500">{selectedConversation?.type_conversation || 'Messagerie'}</p>
              </div>
            </div>
            {selectedConversation ? (
              <button
                type="button"
                onClick={() => handleDeleteConversation(selectedConversation.id)}
                title="Supprimer la discussion"
                aria-label="Supprimer la discussion"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600 transition hover:bg-red-100"
              >
                <TrashIcon className="h-4.5 w-4.5" />
              </button>
            ) : null}
          </div>

          <div className="grid min-h-0 content-start gap-3 overflow-auto bg-[linear-gradient(180deg,#f8fbff_0%,#f4f7fb_100%)] px-3 py-4 sm:px-4 sm:py-5">
            {messages.length > 0 ? messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                currentUser={currentUser}
                onStartEdit={startEdit}
                onDelete={handleDeleteMessage}
                onReact={handleReactMessage}
                editingMessageId={editingMessageId}
                openMenuId={openMenuId}
                setOpenMenuId={setOpenMenuId}
                openReactionId={openReactionId}
                setOpenReactionId={setOpenReactionId}
              />
            )) : <EmptyState title="Aucun message" text="Choisissez une conversation pour commencer." />}
          </div>

          <div className="border-t border-slate-200 bg-white px-3 py-3 sm:px-4 sm:py-4">
            {editingMessageId ? (
              <div className="mb-3 rounded-2xl border border-blue-200 bg-blue-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Modification du message</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                  <input value={editingText} onChange={(event) => setEditingText(event.target.value)} className="min-w-0 w-full rounded-xl border border-blue-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 sm:col-span-2 lg:col-span-1" />
                  <IconButton type="button" title="Mettre a jour" aria-label="Mettre a jour" tone="primary" onClick={submitEdit}>
                    <CheckIcon className="h-4.5 w-4.5" />
                  </IconButton>
                  <IconButton type="button" title="Annuler" aria-label="Annuler" onClick={cancelEdit}>
                    <CloseIcon className="h-4.5 w-4.5" />
                  </IconButton>
                </div>
              </div>
            ) : null}

            <form className="flex flex-wrap items-end gap-2 sm:flex-nowrap sm:gap-3" onSubmit={handleSendMessage}>
              <div className="min-w-0 flex-1 rounded-[28px] bg-slate-100 px-3 py-3 sm:px-4">
                <input value={messageText} onChange={(event) => setMessageText(event.target.value)} placeholder="Ecrire un message" className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" />
              </div>
              <IconButton type="submit" tone="primary" size="lg" title="Envoyer" aria-label="Envoyer">
                <SendIcon className="h-5 w-5" />
              </IconButton>
            </form>
          </div>
        </Panel>
      </div>
    </section>
  );
}
