import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { BookmarkIcon, BriefcaseIcon, CheckIcon, LocationIcon, MessageIcon, ScrollIcon, SendIcon, SparkIcon, StarIcon, SwordIcon, UserIcon } from '../../components/ui/icons.jsx';
import { formatDate, formatDateRange, formatDateTime } from '../../utils/date.js';

function StatChip({ icon, label, value, tone = 'slate' }) {
  const toneClass =
    tone === 'blue' ? 'border-blue-200/80 bg-blue-50/90 text-blue-700' :
    tone === 'violet' ? 'border-violet-200/80 bg-violet-50/90 text-violet-700' :
    tone === 'rose' ? 'border-rose-200/80 bg-rose-50/90 text-rose-700' :
    'border-slate-200/80 bg-white/80 text-slate-700';

  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${toneClass}`}>
      {icon}
      <span>{label}</span>
      <span className="text-slate-900">{value}</span>
    </span>
  );
}

function ProfileActions({ freelancer, isFollowed, handleContactFreelancer, handleViewFreelancerProfile, handleToggleFollow }) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <button
        type="button"
        title="Message"
        aria-label="Message"
        onClick={() => handleContactFreelancer(freelancer.id, freelancer.prenom || freelancer.nom)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700"
      >
        <MessageIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        title="Voir profil"
        aria-label="Voir profil"
        onClick={() => handleViewFreelancerProfile(freelancer.id)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
      >
        <UserIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        title={isFollowed ? 'Ne plus suivre' : 'Suivre'}
        aria-label={isFollowed ? 'Ne plus suivre' : 'Suivre'}
        onClick={() => handleToggleFollow(freelancer)}
        className={isFollowed ? 'flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition hover:bg-emerald-200' : 'flex h-11 w-11 items-center justify-center rounded-full bg-rose-100 text-rose-700 transition hover:bg-rose-200'}
      >
        <BookmarkIcon className="h-5 w-5" />
      </button>
    </div>
  );
}

function FreelancerCard({ freelancer, handleContactFreelancer, handleViewFreelancerProfile, isFollowed, handleToggleFollow }) {
  const domainsPreview = (freelancer.domaines || []).slice(0, 2).join(', ');
  const skillsPreview = (freelancer.competences || []).slice(0, 3).join(', ');

  return (
    <Panel className="border-blue-300/90 bg-[linear-gradient(145deg,rgba(219,234,254,0.85),rgba(255,255,255,0.98))] p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/75 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-blue-700">
            <SparkIcon className="h-3.5 w-3.5" />
            Freelance
          </div>
          <h3 className="mt-1 break-words text-lg font-semibold text-slate-900">{freelancer.prenom} {freelancer.nom}</h3>
          <p className="mt-1 text-sm text-slate-500">{freelancer.titre_professionnel}</p>
        </div>
        <StatChip icon={<StarIcon className="h-3.5 w-3.5 text-blue-500" />} label="Note" value={`${freelancer.note_moyenne || 0}/5`} tone="blue" />
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{freelancer.description}</p>
      <div className="mt-4 grid gap-2 text-sm text-slate-700">
        <p className="inline-flex items-center gap-2">
          <SparkIcon className="h-4 w-4 text-blue-600" />
          <span className="font-semibold text-slate-900">Domaines :</span> {domainsPreview || 'Non renseigne'}
        </p>
        <p className="inline-flex items-center gap-2">
          <CheckIcon className="h-4 w-4 text-emerald-600" />
          <span className="font-semibold text-slate-900">Competences :</span> {skillsPreview || 'Non renseigne'}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <StatChip icon={<SparkIcon className="h-3.5 w-3.5" />} label="Domaines" value={freelancer.domaines.length || 0} tone="blue" />
        <StatChip icon={<LocationIcon className="h-3.5 w-3.5" />} label="Ville" value={freelancer.location.ville || 'Privee'} tone="blue" />
      </div>
      <ProfileActions
        freelancer={freelancer}
        isFollowed={isFollowed}
        handleContactFreelancer={handleContactFreelancer}
        handleViewFreelancerProfile={handleViewFreelancerProfile}
        handleToggleFollow={handleToggleFollow}
      />
    </Panel>
  );
}

function ClientCard({ client, isFollowed, handleToggleFollowClient, handleContactClient }) {
  const displayName = client.clientProfile?.nom_affichage || `${client.prenom || ''} ${client.nom || ''}`.trim();

  return (
    <Panel className="border-violet-300/90 bg-[linear-gradient(145deg,rgba(245,243,255,0.88),rgba(255,255,255,0.98))] p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/75 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-violet-700">
            <UserIcon className="h-3.5 w-3.5" />
            Client
          </div>
          <h3 className="mt-1 break-words text-lg font-semibold text-slate-900">{displayName || 'Profil client'}</h3>
          <p className="mt-1 text-sm text-slate-500">{client.clientProfile?.entreprise || 'Client Bridge'}</p>
        </div>
        <StatChip icon={<SparkIcon className="h-3.5 w-3.5" />} label="Statut" value="Visible" tone="violet" />
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{client.bio || 'Ce client est disponible pour presenter ses besoins et publier de nouvelles missions.'}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <StatChip icon={<LocationIcon className="h-3.5 w-3.5" />} label="Ville" value={client.location?.ville || 'Privee'} tone="violet" />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          title="Message"
          aria-label="Message"
          onClick={() => handleContactClient(client.id, displayName)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700"
        >
          <MessageIcon className="h-5 w-5" />
        </button>
        <button
          type="button"
          title={isFollowed ? 'Ne plus suivre' : 'Suivre'}
          aria-label={isFollowed ? 'Ne plus suivre' : 'Suivre'}
          onClick={() => handleToggleFollowClient(client)}
          className={isFollowed ? 'flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition hover:bg-emerald-200' : 'flex h-11 w-11 items-center justify-center rounded-full bg-rose-100 text-rose-700 transition hover:bg-rose-200'}
        >
          <BookmarkIcon className="h-5 w-5" />
        </button>
      </div>
    </Panel>
  );
}

function NewsArticleCard({ article }) {
  const published = article.published_at ? formatDateTime(article.published_at) : '';
  return (
    <Panel className="p-5 shadow-sm ring-1 ring-amber-100">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-amber-700">Actualite</p>
          <h3 className="mt-1 break-words text-lg font-semibold text-slate-900">{article.titre}</h3>
        </div>
        {published ? <span className="shrink-0 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600">{published}</span> : null}
      </div>
      <p className="mt-3 line-clamp-6 whitespace-pre-wrap text-sm leading-6 text-slate-600">{article.contenu}</p>
    </Panel>
  );
}

function MissionCard({ mission, setView, currentUser, workspaceKind, handleApplyToMission }) {
  return (
    <Panel className="relative overflow-hidden border-rose-300/90 bg-[linear-gradient(145deg,rgba(255,241,242,0.96),rgba(255,255,255,0.98))] shadow-sm">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(244,63,94,0.14),transparent_40%)]" />
      <div className="relative border-b border-rose-200/70 bg-[linear-gradient(135deg,rgba(30,41,59,0.72),rgba(51,65,85,0.72))] px-5 py-4 text-white">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-rose-100">
              <ScrollIcon className="h-3.5 w-3.5 text-rose-200" />
              Quete
            </div>
            <h3 className="mt-2 break-words text-lg font-semibold">{mission.titre}</h3>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-300/30 bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-100">
              <SwordIcon className="h-3.5 w-3.5 text-rose-200" />
              {mission.statut}
            </span>
            {workspaceKind === 'freelance' &&
            mission.statut === 'ouverte' &&
            Number(mission.owner?.id) !== Number(currentUser?.id) &&
            !(mission.participants || []).some((participant) => Number(participant.id) === Number(currentUser?.id)) ? (
              <IconButton
                type="button"
                title="Candidater"
                aria-label="Candidater"
                tone="primary"
                onClick={async () => {
                  await handleApplyToMission?.(mission.id);
                }}
              >
                <SendIcon className="h-4.5 w-4.5" />
              </IconButton>
            ) : null}
          </div>
        </div>
      </div>

      <div className="relative p-5">
        <p className="text-sm leading-6 text-slate-700">{mission.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatChip icon={<BriefcaseIcon className="h-3.5 w-3.5" />} label="Domaine" value={mission.domaine || 'N/A'} tone="rose" />
          <StatChip icon={<LocationIcon className="h-3.5 w-3.5" />} label="Zone" value={mission.ville || mission.pays || 'Madagascar'} tone="rose" />
        </div>
        <div className="mt-4 text-sm text-slate-700">
          <p><span className="font-semibold text-slate-900">Publication :</span> {formatDate(mission.date_publication, 'Date non definie')}</p>
          <p className="mt-1"><span className="font-semibold text-slate-900">Periode :</span> {formatDateRange(mission.date_debut_prevue, mission.date_fin_prevue)}</p>
        </div>
        <div className="mt-5">
          <IconButton type="button" onClick={() => setView('missions')} title="Ouvrir les missions" aria-label="Ouvrir les missions">
            <BriefcaseIcon className="h-4.5 w-4.5" />
          </IconButton>
        </div>
      </div>
    </Panel>
  );
}

export function NewsView({ news = [], freelancers, clients = [], missions, currentUser, workspaceKind, handleContactFreelancer, handleContactClient, handleViewFreelancerProfile, handleToggleFollow, handleToggleFollowClient, followedFreelancers, followedClients = [], handleApplyToMission, setView }) {
  const feedItems = [];
  const visibleFreelancers = freelancers.filter((item) => item.visible_dans_actualites);
  const visibleMissions = missions.filter((item) => item.visible_dans_actualites);

  for (const article of news) {
    feedItems.push({ type: 'news', data: article });
  }

  const maxLength = Math.max(visibleFreelancers.length, clients.length, visibleMissions.length);
  for (let index = 0; index < maxLength; index += 1) {
    if (visibleFreelancers[index]) feedItems.push({ type: 'freelancer', data: visibleFreelancers[index] });
    if (clients[index]) feedItems.push({ type: 'client', data: clients[index] });
    if (visibleMissions[index]) feedItems.push({ type: 'mission', data: visibleMissions[index] });
  }

  return (
    <PageSection title="Actualites">
      <div className="grid gap-4">
        {feedItems.length > 0 ? feedItems.map((item, index) => {
          if (item.type === 'news') {
            return <NewsArticleCard key={`news-${item.data.id}-${index}`} article={item.data} />;
          }
          if (item.type === 'freelancer') {
            return (
              <FreelancerCard
                key={`freelancer-${item.data.id}-${index}`}
                freelancer={item.data}
                handleContactFreelancer={handleContactFreelancer}
                handleViewFreelancerProfile={handleViewFreelancerProfile}
                handleToggleFollow={handleToggleFollow}
                isFollowed={followedFreelancers.some((followed) => followed.id === item.data.id)}
              />
            );
          }
          if (item.type === 'client') {
            return (
              <ClientCard
                key={`client-${item.data.id}-${index}`}
                client={item.data}
                handleContactClient={handleContactClient}
                handleToggleFollowClient={handleToggleFollowClient}
                isFollowed={followedClients.some((followed) => followed.id === item.data.id)}
              />
            );
          }
          return (
            <MissionCard
              key={`mission-${item.data.id}-${index}`}
              mission={item.data}
              setView={setView}
              currentUser={currentUser}
              workspaceKind={workspaceKind}
              handleApplyToMission={handleApplyToMission}
            />
          );
        }) : <EmptyState title="Aucun contenu" text="Aucune actualite, profil ou mission a afficher." />}
      </div>
    </PageSection>
  );
}
