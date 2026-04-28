import { useMemo, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import {
  BookmarkIcon, BriefcaseIcon, CheckIcon, CoinIcon,
  LocationIcon, MessageIcon, ScaleIcon, SparkIcon,
  StarIcon, UserIcon
} from '../../components/ui/icons.jsx';
import { resolvePhotoUrl } from '../../utils/url.js';
import { getFreelanceRateLabel, getFreelanceRateValue } from '../../utils/freelanceRates.js';

/* ─── Avatar ───────────────────────────────────────── */

function AvatarBadge({ name, photoUrl, tone = 'blue', onClick }) {
  const [avatarError, setAvatarError] = useState(false);

  const initials = useMemo(() => {
    const trimmed = String(name || '').trim();
    if (!trimmed) return 'ME';
    return trimmed.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0]?.toUpperCase() || '')
      .join('');
  }, [name]);

  const toneClass =
    tone === 'violet'
      ? 'border-violet-200 bg-violet-50 text-violet-700'
      : 'border-blue-200 bg-blue-50 text-blue-700';

  const resolvedUrl = resolvePhotoUrl(photoUrl || '');

  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex h-12 w-12 items-center justify-center overflow-hidden
        rounded-2xl border ${toneClass}
        ring-2 ring-white shadow-sm
        transition-all duration-300 cursor-pointer
        hover:scale-105 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2
      `}
    >
      {resolvedUrl && !avatarError ? (
        <img
          src={resolvedUrl}
          alt={name || 'Avatar'}
          className="h-full w-full object-cover"
          onError={() => setAvatarError(true)}
        />
      ) : (
        <span className="text-sm font-semibold">{initials}</span>
      )}
    </button>
  );
}

/* ─── Buttons ─────────────────────────────────────── */

const getFollowBtnClass = (isFollowed) => `
  inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl
  transition-all duration-200 ease-out
  hover:shadow-md hover:-translate-y-[1px] active:scale-[0.98]
  ${isFollowed 
    ? 'border border-emerald-300/60 bg-emerald-50 text-emerald-700 hover:bg-emerald-100' 
    : 'border border-slate-300/60 bg-white text-slate-700 hover:bg-slate-50'
  }
`;

/* ─── Actions ─────────────────────────────────────── */

function ProfileActions({ freelancer, currentUserId, isFollowed, handleContactFreelancer, handleViewFreelancerProfile, handleToggleFollow }) {
  const isSelf = Number(freelancer.id) === Number(currentUserId);

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {!isSelf && (
        <IconButton
          onClick={() => handleContactFreelancer(freelancer.id, freelancer.prenom || freelancer.nom)}
          className="transition-all duration-200 hover:scale-110 hover:bg-blue-50 hover:text-blue-600"
        >
          <MessageIcon className="h-5 w-5" />
        </IconButton>
      )}

      <IconButton 
        onClick={() => handleViewFreelancerProfile(freelancer.id)}
        className="transition-all duration-200 hover:scale-110 hover:bg-slate-100"
      >
        <UserIcon className="h-5 w-5" />
      </IconButton>

      {!isSelf && (
        <button onClick={() => handleToggleFollow(freelancer)} className={getFollowBtnClass(isFollowed)}>
          {isFollowed ? (
            <>
              <CheckIcon className="h-3.5 w-3.5" />
              Suivi
            </>
          ) : (
            <>
              <BookmarkIcon className="h-3.5 w-3.5" />
              Suivre
            </>
          )}
        </button>
      )}
    </div>
  );
}

function ClientActions({ client, isFollowed, handleContactClient, handleToggleFollowClient, currentUserId }) {
  const isSelf = Number(client.id) === Number(currentUserId);
  const displayName = client.clientProfile?.nom_affichage || `${client.prenom || ''} ${client.nom || ''}`.trim();

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {!isSelf && (
        <IconButton 
          onClick={() => handleContactClient(client.id, displayName)}
          className="transition-all duration-200 hover:scale-110 hover:bg-violet-50 hover:text-violet-600"
        >
          <MessageIcon className="h-5 w-5" />
        </IconButton>
      )}

      {!isSelf && (
        <button onClick={() => handleToggleFollowClient(client)} className={getFollowBtnClass(isFollowed)}>
          {isFollowed ? (
            <>
              <CheckIcon className="h-3.5 w-3.5" />
              Suivi
            </>
          ) : (
            <>
              <BookmarkIcon className="h-3.5 w-3.5" />
              Suivre
            </>
          )}
        </button>
      )}
    </div>
  );
}

/* ─── Chip ───────────────────────────────────────── */

function EngagementChip({ score = 0 }) {
  return (
    <span className="
      inline-flex items-center gap-2
      rounded-full border border-emerald-200/70
      bg-white px-3 py-1 text-[11px] font-semibold text-emerald-700
      shadow-sm transition-all duration-200 hover:bg-emerald-50
    ">
      <ScaleIcon className="h-3.5 w-3.5" />
      {score}
    </span>
  );
}

/* ─── MAIN VIEW ───────────────────────────────────── */

export function FollowingView({
  followedFreelancers = [],
  followedClients = [],
  currentUser,
  handleContactFreelancer,
  handleContactClient,
  handleViewFreelancerProfile,
  handleToggleFollow,
  handleToggleFollowClient
}) {
  // Créer un Set des IDs suivis pour une recherche rapide (bien que dans cette vue ils sont tous suivis)
  // Mais on garde pour la cohérence et pour le toggle

  return (
    <PageSection title="Profils suivis">
      {followedFreelancers.length === 0 && followedClients.length === 0 ? (
        <Panel className="p-6 border border-slate-200 shadow-sm">
          <EmptyState
            title="Aucun profil suivi"
            text="Utilisez les boutons de suivi pour remplir cet espace."
          />
        </Panel>
      ) : (
        <div className="grid gap-5 md:gap-6 md:grid-cols-2 xl:grid-cols-3">

          {/* ─── CLIENTS ─── */}
          {followedClients.map((client) => {
            const displayName = client.clientProfile?.nom_affichage || `${client.prenom || ''} ${client.nom || ''}`.trim();
            const totalMissions = client.missions?.length || client.missions_created?.length || 0;

            return (
              <Panel key={client.id} className="
                group overflow-hidden p-0
                border border-slate-200/60 bg-white/80 backdrop-blur
                shadow-sm transition-all duration-300 ease-out
                hover:shadow-xl hover:-translate-y-1
              ">
                <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-br from-white to-violet-50/30">
                  <div className="flex items-start gap-3">
                    <AvatarBadge 
                      name={displayName} 
                      photoUrl={client.photo_profil_url} 
                      tone="violet"
                      onClick={() => handleViewFreelancerProfile(client.id)}
                    />

                    <div className="flex-1 min-w-0">
                      <h3 className="text-[17px] font-bold tracking-tight text-slate-900">
                        {displayName || 'Client'}
                      </h3>
                      <p className="text-[13px] text-slate-500">Client professionnel</p>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <p className="text-[13px] leading-relaxed text-slate-600">
                    {client.bio || 'Client recherchant des freelances qualifiés.'}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm hover:shadow-md transition">
                      <BriefcaseIcon className="mx-auto h-5 w-5 text-violet-500" />
                      <p className="text-xs text-slate-500">Missions</p>
                      <p className="font-bold text-violet-600">{totalMissions}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm hover:shadow-md transition">
                      <LocationIcon className="mx-auto h-5 w-5 text-violet-500" />
                      <p className="text-xs text-slate-500">Localisation</p>
                      <p className="font-bold text-violet-600">✓</p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-[11px] text-slate-600">
                      <LocationIcon className="h-3.5 w-3.5" />
                      {client.location?.pays || 'Madagascar'}
                    </span>
                  </div>

                  <ClientActions
                    client={client}
                    isFollowed={true}
                    handleContactClient={handleContactClient}
                    handleToggleFollowClient={handleToggleFollowClient}
                    currentUserId={currentUser?.id}
                  />
                </div>
              </Panel>
            );
          })}

          {/* ─── FREELANCERS ─── */}
          {followedFreelancers.map((freelancer) => {
            const profile = freelancer.freelanceProfile || {};
            const displayName = `${freelancer.prenom || ''} ${freelancer.nom || ''}`.trim();
            const rateMin = getFreelanceRateValue(profile, profile.tarif_type || 'heure');
            const ratePeriodLabel = getFreelanceRateLabel(profile.tarif_type || 'heure');
            const note = profile.note_moyenne || 0;

            return (
              <Panel key={freelancer.id} className="
                group overflow-hidden p-0
                border border-slate-200/60 bg-white/80 backdrop-blur
                shadow-sm transition-all duration-300 ease-out
                hover:shadow-xl hover:-translate-y-1
              ">
                <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-br from-white to-blue-50/30">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3">
                      <AvatarBadge 
                        name={displayName} 
                        photoUrl={freelancer.photo_profil_url}
                        onClick={() => handleViewFreelancerProfile(freelancer.id)}
                      />

                      <div>
                        <button
                          type="button"
                          onClick={() => handleViewFreelancerProfile(freelancer.id)}
                          className="text-left hover:opacity-80 transition"
                        >
                          <h3 className="text-[17px] font-bold text-slate-900 hover:text-blue-600 transition-colors">
                            {displayName}
                          </h3>
                        </button>
                        <p className="text-[13px] text-slate-500">
                          {profile.titre_professionnel}
                        </p>
                      </div>
                    </div>

                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                      <StarIcon className="h-3 w-3" />
                      {note}/5
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <p className="text-[13px] text-slate-600 leading-relaxed line-clamp-2">
                    {profile.description || 'Freelance disponible pour de nouvelles missions.'}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <span className="inline-flex items-center gap-1 text-slate-700">
                      <CoinIcon className="h-4 w-4 text-amber-500" />
                      {rateMin > 0 ? `${rateMin.toLocaleString()} Ar / ${ratePeriodLabel}` : 'Tarif non renseigné'}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {(freelancer.domaines || []).slice(0, 2).map((domaine, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                        <SparkIcon className="h-2.5 w-2.5" />
                        {domaine}
                      </span>
                    ))}
                    <EngagementChip score={profile.engagement_score || 0} />
                  </div>

                  <ProfileActions
                    freelancer={freelancer}
                    currentUserId={currentUser?.id}
                    isFollowed={true}
                    handleContactFreelancer={handleContactFreelancer}
                    handleViewFreelancerProfile={handleViewFreelancerProfile}
                    handleToggleFollow={handleToggleFollow}
                  />
                </div>
              </Panel>
            );
          })}

        </div>
      )}
    </PageSection>
  );
}