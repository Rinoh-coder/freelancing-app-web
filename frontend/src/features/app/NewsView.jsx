//src/features/app/NewsView.jsx

import { useMemo, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { BookmarkIcon, BriefcaseIcon, CheckIcon, CoinIcon, EyeIcon, LocationIcon, MessageIcon, ScaleIcon, ScrollIcon, SendIcon, SparkIcon, StarIcon, SwordIcon, UserIcon } from '../../components/ui/icons.jsx';
import { formatDate, formatDateRange, formatDateTime } from '../../utils/date.js';
import { resolvePhotoUrl } from '../../utils/url.js';
import { getFreelanceRateLabel, getFreelanceRateValue } from '../../utils/freelanceRates.js';

function formatUserName(person) {
  return [person?.prenom, person?.nom].filter(Boolean).join(' ').trim();
}

function excerpt(value, maxLength = 50) {
  const normalized = String(value || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return 'Non renseigné';
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength).trimEnd()}...`;
}

function StatChip({ icon, label, value, tone = 'slate' }) {
  const toneClass =
    tone === 'blue' ? 'border-blue-200/80 bg-blue-50/90 text-blue-700' :
    tone === 'violet' ? 'border-violet-200/80 bg-violet-50/90 text-violet-700' :
    tone === 'rose' ? 'border-rose-200/80 bg-rose-50/90 text-rose-700' :
    'border-slate-200/80 bg-white/80 text-slate-700';

  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${toneClass}`}>
      {icon}
      <span>{label}</span>
      <span className="text-slate-900">{value}</span>
    </span>
  );
}

function ProfileActions({ freelancer, currentUserId, isFollowed, handleContactFreelancer, handleViewFreelancerProfile, handleToggleFollow, workspaceKind }) {
  const isSelf = Number(freelancer.id) === Number(currentUserId);
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {isSelf || workspaceKind === 'admin' ? null : (
        <IconButton
          type="button"
          title="Message"
          aria-label="Message"
          onClick={() => handleContactFreelancer(freelancer.id, freelancer.prenom || freelancer.nom)}
        >
          <MessageIcon className="h-5 w-5" />
        </IconButton>
      )}
      <IconButton
        type="button"
        title="Voir profil"
        aria-label="Voir profil"
        onClick={() => handleViewFreelancerProfile(freelancer.id)}
      >
        <UserIcon className="h-5 w-5" />
      </IconButton>
      {isSelf || workspaceKind === 'admin' ? null : (
        <button
          type="button"
          title={isFollowed ? 'Ne plus suivre' : 'Suivre'}
          aria-label={isFollowed ? 'Ne plus suivre' : 'Suivre'}
          onClick={() => handleToggleFollow(freelancer)}
          className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 ${
            isFollowed 
              ? 'border-2 border-emerald-500 bg-white text-emerald-600 hover:bg-emerald-50' 
              : 'border-2 border-rose-400 bg-white text-amber-600 hover:bg-rose-50'
          }`}
        >
          {isFollowed ? 'Suivi' : 'Suivre'}
        </button>
      )}
    </div>
  );
}

function AvatarBadge({ name, photoUrl, tone = 'blue' }) {
  const [avatarError, setAvatarError] = useState(false);
  const initials = useMemo(() => {
    const trimmed = String(name || '').trim();
    if (!trimmed) return 'ME';
    return trimmed
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  }, [name]);

  const toneClass =
    tone === 'violet' ? 'border-violet-200/80 bg-violet-50/80 text-violet-700' :
    'border-blue-200/80 bg-blue-50/80 text-blue-700';

  const resolvedUrl = resolvePhotoUrl(photoUrl || '');
  return (
    <div className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border ${toneClass}`}>
      {resolvedUrl && !avatarError ? (
        <img
          src={resolvedUrl}
          alt={name || 'Photo de profil'}
          className="h-full w-full object-cover"
          onError={() => setAvatarError(true)}
        />
      ) : (
        <span className="text-sm font-semibold">{initials}</span>
      )}
    </div>
  );
}

function EngagementChip({ score = 0 }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-700" title="Score">
      <ScaleIcon className="h-3.5 w-3.5" />
      {score}
    </span>
  );
}

function FreelancerCard({ freelancer, currentUserId, handleContactFreelancer, handleViewFreelancerProfile, isFollowed, handleToggleFollow, workspaceKind }) {
  const domainsPreview = (freelancer.domaines || []).slice(0, 2).join(', ');
  const skillsPreview = (freelancer.competences || []).slice(0, 3).join(', ');
  const fullName = `${freelancer.prenom || ''} ${freelancer.nom || ''}`.trim();
  const ratePeriodLabel = getFreelanceRateLabel(freelancer.tarif_type || freelancer.freelanceProfile?.tarif_type);
  const rateValue = getFreelanceRateValue(freelancer.freelanceProfile || freelancer, freelancer.tarif_type || freelancer.freelanceProfile?.tarif_type);

  return (
    <Panel className="overflow-hidden p-0">
      <div className="border-b border-slate-200/70 bg-white/60 px-5 py-4 backdrop-blur">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <AvatarBadge name={fullName} photoUrl={freelancer.photo_profil_url} tone="blue" />
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-700 backdrop-blur">
                <SparkIcon className="h-3.5 w-3.5" />
                Freelance
              </div>
              <h3 className="mt-1 break-words text-lg font-semibold text-slate-950">{fullName || 'Freelance'}</h3>
              <p className="mt-1 text-sm text-slate-600">{freelancer.titre_professionnel}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatChip icon={<StarIcon className="h-3.5 w-3.5 text-blue-600" />} label="Note" value={`${freelancer.note_moyenne || 0}/5`} tone="blue" />
            <EngagementChip score={freelancer.freelanceProfile?.engagement_score || freelancer.engagement_score || 0} />
          </div>
        </div>
      </div>

      <div className="p-5">
        <p className="text-sm leading-6 text-slate-700">{freelancer.description}</p>
        <div className="mt-4 grid gap-2 text-sm text-slate-700">
          <p className="inline-flex items-center gap-2">
            <SparkIcon className="h-4 w-4 text-blue-600" />
            <span className="font-semibold text-slate-900">Domaines :</span> {domainsPreview || 'Non renseigné'}
          </p>
          <p className="inline-flex items-center gap-2">
            <CheckIcon className="h-4 w-4 text-emerald-600" />
            <span className="font-semibold text-slate-900">Compétences :</span> {skillsPreview || 'Non renseigné'}
          </p>
          <p className="inline-flex items-center gap-2">
            <CoinIcon className="h-4 w-4 text-amber-600" />
            <span className="font-semibold text-slate-900">Tarif min :</span> {rateValue > 0 ? `${rateValue} Ar / ${ratePeriodLabel}` : 'Non renseigné'}
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatChip icon={<LocationIcon className="h-3.5 w-3.5" />} label="Pays" value={freelancer.location?.pays || 'Madagascar'} tone="blue" />
        </div>
        <ProfileActions
          freelancer={freelancer}
          currentUserId={currentUserId}
          isFollowed={isFollowed}
          handleContactFreelancer={handleContactFreelancer}
          handleViewFreelancerProfile={handleViewFreelancerProfile}
          handleToggleFollow={handleToggleFollow}
          workspaceKind={workspaceKind}
        />
      </div>
    </Panel>
  );
}

function ClientCard({ client, isFollowed, handleToggleFollowClient, handleContactClient, workspaceKind }) {
  const displayName = client.clientProfile?.nom_affichage || `${client.prenom || ''} ${client.nom || ''}`.trim();
  
  // Calculer les statistiques des missions
  const totalMissions = client.missions?.length || 0;
  const missionsEnCours = client.missions?.filter(mission => mission.statut === 'en_cours' || mission.statut === 'ouverte').length || 0;

  return (
    <Panel className="overflow-hidden p-0 border-2 border-emerald-400/40 shadow-lg shadow-emerald-500/10 transition-all duration-300 hover:shadow-emerald-200/50 hover:shadow-xl">
      <div className="border-b border-slate-200/70 bg-gradient-to-br from-white via-white to-emerald-50/20 px-5 py-4 backdrop-blur">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <AvatarBadge name={displayName} photoUrl={client.photo_profil_url} tone="violet" />
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-700 backdrop-blur">
                <UserIcon className="h-3.5 w-3.5" />
                Client
              </div>
              <h3 className="mt-1 break-words text-lg font-semibold text-slate-950">{displayName || 'Profil client'}</h3>
              <p className="mt-1 text-sm text-slate-600">{'Client'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5">
        <p className="text-sm leading-6 text-slate-700">{client.bio || 'Ce client est disponible pour présenter ses besoins et publier de nouvelles missions.'}</p>
        
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-200/60 bg-gradient-to-br from-emerald-50/40 to-white p-3 text-center">
            <BriefcaseIcon className="mx-auto h-5 w-5 text-emerald-600" />
            <p className="mt-1 text-xs font-medium text-slate-600">Missions totales</p>
            <p className="text-xl font-bold text-emerald-700">{totalMissions}</p>
          </div>
          <div className="rounded-xl border border-emerald-200/60 bg-gradient-to-br from-emerald-50/40 to-white p-3 text-center">
            <div className="mx-auto h-5 w-5 text-emerald-600">📋</div>
            <p className="mt-1 text-xs font-medium text-slate-600">Missions en cours</p>
            <p className="text-xl font-bold text-emerald-700">{missionsEnCours}</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <StatChip icon={<LocationIcon className="h-3.5 w-3.5" />} label="Pays" value={client.location?.pays || 'Madagascar'} tone="violet" />
        </div>

        {workspaceKind === 'admin' ? null : (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <IconButton type="button" title="Message" aria-label="Message" tone="primary" onClick={() => handleContactClient(client.id, displayName)}>
              <MessageIcon className="h-5 w-5" />
            </IconButton>
            <button
              type="button"
              title={isFollowed ? 'Ne plus suivre' : 'Suivre'}
              aria-label={isFollowed ? 'Ne plus suivre' : 'Suivre'}
              onClick={() => handleToggleFollowClient(client)}
              className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 ${
                isFollowed 
                  ? 'border-2 border-emerald-500 bg-white text-emerald-600 hover:bg-emerald-50' 
                  : 'border-2 border-rose-400 bg-white text-amber-600 hover:bg-rose-50'
              }`}
            >
              {isFollowed ? 'Suivi' : 'Suivre'}
            </button>
          </div>
        )}
      </div>
    </Panel>
  );
}

function NewsArticleCard({ article }) {
  const published = article.published_at ? formatDateTime(article.published_at) : '';
  return (
    <Panel className="overflow-hidden p-0">
      <div className="border-b border-slate-200/70 bg-white/60 px-5 py-4 backdrop-blur">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-700 backdrop-blur">
              <ScrollIcon className="h-3.5 w-3.5" />
              Actualite
            </div>
            <h3 className="mt-2 break-words text-lg font-semibold text-slate-950">{article.titre}</h3>
          </div>
          {published ? <span className="shrink-0 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 text-xs font-medium text-slate-600 backdrop-blur">{published}</span> : null}
        </div>
      </div>
      <div className="p-5">
        <p className="line-clamp-6 whitespace-pre-wrap text-sm leading-6 text-slate-700">{article.contenu}</p>
      </div>
    </Panel>
  );
}

function PortfolioNewsCard({ item, owner, handleViewPortfolio, handleTogglePortfolioLike, handleViewFreelancerProfile }) {
  const fullName = formatUserName(owner);
  const imageUrl = resolvePhotoUrl(item.image_url || item.media_url || '');
  const liked = Boolean(item.liked_by_me);

  return (
    <Panel className="overflow-hidden p-0">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 bg-white/60 px-4 py-4 backdrop-blur sm:px-5">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-700 backdrop-blur">
            <EyeIcon className="h-3.5 w-3.5" />
            Portfolio
          </div>
          <h3 className="mt-2 break-words text-lg font-semibold text-slate-950">{item.titre || 'Projet sans titre'}</h3>
          <p className="mt-1 text-sm text-slate-600">{fullName || 'Freelance'}</p>
        </div>
        <button
          type="button"
          title="Voir profil"
          aria-label="Voir profil"
          onClick={() => handleViewFreelancerProfile?.(owner.id)}
          className="rounded-xl transition hover:opacity-90"
        >
          <AvatarBadge name={fullName} photoUrl={owner.photo_profil_url} />
        </button>
      </div>

      <div className="relative h-56 bg-slate-100 p-3 sm:h-60 sm:p-4">
        {imageUrl ? (
          <img src={imageUrl} alt={item.titre} className="h-full w-full rounded-xl object-contain" />
        ) : (
          <div className="flex h-full items-center justify-center rounded-xl bg-[linear-gradient(145deg,rgba(254,226,226,0.6),rgba(255,255,255,0.95))] px-6 text-center text-sm text-slate-500">
            Aucune image disponible pour cette réalisation.
          </div>
        )}
      </div>

      <div className="grid gap-3 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
          {item.periode ? <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-semibold">Période : {item.periode}</span> : null}
          {item.domaine ? <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-semibold">Domaine : {item.domaine}</span> : null}
        </div>
        <div className="grid gap-1 text-xs text-slate-600">
          <p><span className="font-semibold text-slate-800">Contexte:</span> {excerpt(item.contexte, 50)}</p>
          <p><span className="font-semibold text-slate-800">Compétences :</span> {excerpt(item.outils_competences, 50)}</p>
          <p><span className="font-semibold text-slate-800">Rôle précis :</span> {excerpt(item.role_precis, 50)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              title={liked ? 'Retirer le feu' : 'Envoyer le feu'}
              aria-label={liked ? 'Retirer le feu' : 'Envoyer le feu'}
              aria-pressed={liked}
              onClick={() => handleTogglePortfolioLike?.(item.id, owner.id)}
              className={liked ? 'inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2 py-1 text-sm font-semibold text-slate-700 transition hover:bg-blue-200' : 'inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-1 text-sm font-semibold text-slate-700 transition hover:bg-slate-200'}
            >
              <span className={liked ? 'text-lg leading-none' : 'text-lg leading-none opacity-60'}>🔥</span>
              <span className={liked ? 'text-blue-700' : 'text-slate-600'}>{Number(item.likes_count || 0)}</span>
            </button>
            <button
              type="button"
              onClick={() => handleViewPortfolio?.(owner.id, item.id)}
              className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <EyeIcon className="h-3.5 w-3.5" />
              Voir le projet
            </button>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function MissionCard({ mission, setView, currentUser, workspaceKind, handleApplyToMission, handleOpenMission }) {
  return (
    <Panel className="overflow-hidden p-0">
      <div className="border-b border-slate-200/70 bg-white/60 px-5 py-4 backdrop-blur">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-700 backdrop-blur">
              <ScrollIcon className="h-3.5 w-3.5 text-slate-600" />
              Mission
            </div>
            <h3 className="mt-2 break-words text-lg font-semibold tracking-tight text-slate-950">{mission.titre}</h3>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 text-xs font-semibold text-slate-700 backdrop-blur">
              <SwordIcon className="h-3.5 w-3.5 text-slate-600" />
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
            {workspaceKind === 'admin' ? (
              <IconButton
                type="button"
                title="Voir la mission"
                aria-label="Voir la mission"
                tone="neutral"
                onClick={() => handleOpenMission?.(mission.id) || setView('missions')}
              >
                <EyeIcon className="h-4.5 w-4.5" />
              </IconButton>
            ) : null}
          </div>
        </div>
      </div>

      <div className="p-5">
        <p className="text-sm leading-6 text-slate-700">{mission.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatChip icon={<BriefcaseIcon className="h-3.5 w-3.5" />} label="Domaine" value={mission.domaine || 'N/A'} tone="blue" />
          <StatChip icon={<LocationIcon className="h-3.5 w-3.5" />} label="Zone" value={mission.pays || 'Madagascar'} tone="violet" />
        </div>
        <div className="mt-4 text-sm text-slate-700">
          <p><span className="font-semibold text-slate-900">Publication :</span> {formatDate(mission.date_publication, 'Date non definie')}</p>
          <p className="mt-1"><span className="font-semibold text-slate-900">Période :</span> {formatDateRange(mission.date_debut_prevue, mission.date_fin_prevue)}</p>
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

export function NewsView({ news = [], freelancers, clients = [], missions, currentUser, workspaceKind, handleContactFreelancer, handleContactClient, handleViewFreelancerProfile, handleToggleFollow, handleToggleFollowClient, followedFreelancers, followedClients = [], handleApplyToMission, handleViewPortfolio, handleTogglePortfolioLike, handleOpenMission, setView }) {
  const visibleFreelances = freelancers.filter((item) => item.visible_dans_actualites);
  const allFreelances = Array.isArray(freelancers) ? freelancers : [];
  const visibleMissions = missions.filter((item) => item.visible_dans_actualites);
  const portfolioOwners = [
    ...allFreelances,
    ...(currentUser?.freelanceProfile
      ? [{
          ...currentUser,
          freelanceProfile: currentUser.freelanceProfile,
          photo_profil_url: currentUser.photo_profil_url,
          nom: currentUser.nom,
          prenom: currentUser.prenom,
        }]
      : []),
  ];

  const portfolioItemMap = new Map();
  for (const freelancer of portfolioOwners) {
    const portfolioItems = freelancer.freelanceProfile?.portfolio || freelancer.portfolio || [];
    for (const item of portfolioItems) {
      if (!item?.id) continue;
      portfolioItemMap.set(String(item.id), {
        owner: freelancer,
        item,
      });
    }
  }

  const portfolioItems = [...portfolioItemMap.values()].sort((left, right) => new Date(right.item.created_at || 0) - new Date(left.item.created_at || 0));

  const feedItems = [];
  for (const article of news) feedItems.push({ type: 'news', data: article });
  for (const entry of portfolioItems) feedItems.push({ type: 'portfolio', data: entry });

  const maxLength = Math.max(visibleFreelances.length, clients.length, visibleMissions.length);
  for (let index = 0; index < maxLength; index += 1) {
    if (visibleFreelances[index]) feedItems.push({ type: 'freelancer', data: visibleFreelances[index] });
    if (clients[index]) feedItems.push({ type: 'client', data: clients[index] });
    if (visibleMissions[index]) feedItems.push({ type: 'mission', data: visibleMissions[index] });
  }

  return (
    <PageSection title="Accueil">
      <div className="mx-auto grid w-full max-w-3xl gap-4 px-2 sm:px-4">
        {feedItems.length > 0 ? feedItems.map((item, index) => {
          if (item.type === 'news') {
            return <NewsArticleCard key={`news-${item.data.id}-${index}`} article={item.data} />;
          }
          if (item.type === 'portfolio') {
            return (
              <PortfolioNewsCard
                key={`portfolio-${item.data.item.id}-${index}`}
                item={item.data.item}
                owner={item.data.owner}
                handleViewPortfolio={handleViewPortfolio}
                handleTogglePortfolioLike={handleTogglePortfolioLike}
                handleViewFreelancerProfile={handleViewFreelancerProfile}
              />
            );
          }
          if (item.type === 'freelancer') {
            return (
              <FreelancerCard
                key={`freelancer-${item.data.id}-${index}`}
                freelancer={item.data}
                currentUserId={currentUser?.id}
                handleContactFreelancer={handleContactFreelancer}
                handleViewFreelancerProfile={handleViewFreelancerProfile}
                handleToggleFollow={handleToggleFollow}
                workspaceKind={workspaceKind}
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
                workspaceKind={workspaceKind}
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
              handleOpenMission={handleOpenMission}
            />
          );
        }) : <EmptyState title="Aucun contenu" text="Aucun profil ou mission à afficher." />}
      </div>
    </PageSection>
  );
}
