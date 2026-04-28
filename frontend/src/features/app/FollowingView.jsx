import { useMemo, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { BookmarkIcon, BriefcaseIcon, CheckIcon, CoinIcon, LocationIcon, MessageIcon, ScaleIcon, SparkIcon, StarIcon, UserIcon } from '../../components/ui/icons.jsx';
import { resolvePhotoUrl } from '../../utils/url.js';
import { getFreelanceRateLabel, getFreelanceRateValue } from '../../utils/freelanceRates.js';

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

function ProfileActions({ freelancer, currentUserId, handleContactFreelancer, handleViewFreelancerProfile, handleToggleFollow }) {
  const isSelf = Number(freelancer.id) === Number(currentUserId);
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {isSelf ? null : (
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
      {isSelf ? null : (
        <button
          type="button"
          title="Ne plus suivre"
          aria-label="Ne plus suivre"
          onClick={() => handleToggleFollow(freelancer)}
          className="px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 border-2 border-emerald-500 bg-white text-emerald-600 hover:bg-emerald-50"
        >
          Suivi
        </button>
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

function ClientActions({ client, handleContactClient, handleToggleFollowClient, currentUserId }) {
  const isSelf = Number(client.id) === Number(currentUserId);
  const displayName = client.clientProfile?.nom_affichage || `${client.prenom || ''} ${client.nom || ''}`.trim();

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {isSelf ? null : (
        <IconButton
          type="button"
          title="Message"
          aria-label="Message"
          onClick={() => handleContactClient(client.id, displayName)}
        >
          <MessageIcon className="h-5 w-5" />
        </IconButton>
      )}
      {isSelf ? null : (
        <button
          type="button"
          title="Ne plus suivre"
          aria-label="Ne plus suivre"
          onClick={() => handleToggleFollowClient(client)}
          className="px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 border-2 border-emerald-500 bg-white text-emerald-600 hover:bg-emerald-50"
        >
          Suivi
        </button>
      )}
    </div>
  );
}

export function FollowingView({ followedFreelancers = [], followedClients = [], currentUser, handleContactFreelancer, handleContactClient, handleViewFreelancerProfile, handleToggleFollow, handleToggleFollowClient }) {
  return (
    <PageSection title="Profils suivis">
      {followedFreelancers.length === 0 && followedClients.length === 0 ? (
        <Panel className="p-6 shadow-sm">
          <EmptyState title="Aucun profil suivi" text="Utilisez les boutons de suivi depuis la page d'actualités ou la recherche pour remplir cet espace." />
        </Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {/* Cartes Clients - Style premium violet/émeraude */}
          {followedClients.map((client) => {
            const displayName = client.clientProfile?.nom_affichage || `${client.prenom || ''} ${client.nom || ''}`.trim();
            const totalMissions = client.missions?.length || client.missions_created?.length || 0;
            const missionsEnCours = client.missions?.filter(mission => mission.statut === 'en_cours' || mission.statut === 'ouverte').length || 
                                    client.missions_created?.filter(mission => mission.statut === 'en_cours' || mission.statut === 'ouverte').length || 0;

            return (
              <Panel key={`client-${client.id}`} className="overflow-hidden p-0 border-2 border-violet-400/40 shadow-lg shadow-violet-500/10 transition-all duration-300 hover:shadow-violet-200/50 hover:shadow-xl">
                <div className="border-b border-violet-200/50 bg-gradient-to-br from-white via-white to-violet-50/20 px-5 py-4 backdrop-blur">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <AvatarBadge name={displayName} photoUrl={client.photo_profil_url} tone="violet" />
                      <div className="min-w-0 flex-1">
                        <div className="inline-flex items-center gap-2 rounded-full border border-violet-200/70 bg-violet-50/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-700 backdrop-blur">
                          <UserIcon className="h-3.5 w-3.5" />
                          Client
                        </div>
                        <h3 className="mt-1 break-words text-lg font-semibold text-slate-950">{displayName || 'Profil client'}</h3>
                        <p className="mt-1 text-sm text-slate-600">Client professionnel</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <p className="text-sm leading-6 text-slate-700">{client.bio || 'Client recherchant des freelances qualifiés pour ses projets.'}</p>
                  
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-violet-200/60 bg-gradient-to-br from-violet-50/40 to-white p-3 text-center">
                      <BriefcaseIcon className="mx-auto h-5 w-5 text-violet-500" />
                      <p className="mt-1 text-xs font-medium text-slate-600">Missions totales</p>
                      <p className="text-xl font-bold text-violet-600">{totalMissions}</p>
                    </div>
                    <div className="rounded-xl border border-emerald-200/60 bg-gradient-to-br from-emerald-50/40 to-white p-3 text-center">
                      <div className="mx-auto text-lg">📋</div>
                      <p className="mt-1 text-xs font-medium text-slate-600">Missions en cours</p>
                      <p className="text-xl font-bold text-emerald-600">{missionsEnCours}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/80 px-3 py-1 text-xs font-semibold text-violet-700">
                      <LocationIcon className="h-3.5 w-3.5" />
                      {client.location?.pays || 'Madagascar'}
                    </span>
                  </div>
                  <ClientActions client={client} handleContactClient={handleContactClient} handleToggleFollowClient={handleToggleFollowClient} currentUserId={currentUser?.id} />
                </div>
              </Panel>
            );
          })}

          {/* Cartes Freelances - Style premium bleu */}
          {followedFreelancers.map((freelancer) => {
            const profile = freelancer.freelanceProfile || {};
            const displayName = `${freelancer.prenom || profile.prenom || ''} ${freelancer.nom || profile.nom || ''}`.trim();
            const domains = profile.domaines || freelancer.domaines || [];
            const skills = profile.competences || freelancer.competences || [];
            const rateType = profile.tarif_type || freelancer.tarif_type || 'heure';
            const rateMin = getFreelanceRateValue(profile, rateType) || getFreelanceRateValue(freelancer, rateType);
            const rateLabel = getFreelanceRateLabel(rateType);
            const note = profile.note_moyenne || freelancer.note_moyenne || 0;

            return (
              <Panel key={freelancer.id} className="overflow-hidden p-0 border-2 border-blue-400/40 shadow-lg shadow-blue-500/10 transition-all duration-300 hover:shadow-blue-200/50 hover:shadow-xl">
                <div className="border-b border-blue-200/50 bg-gradient-to-br from-white via-white to-blue-50/20 px-5 py-4 backdrop-blur">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <AvatarBadge name={displayName} photoUrl={freelancer.photo_profil_url || profile.photo_profil_url} tone="blue" />
                      <div className="min-w-0 flex-1">
                        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-700 backdrop-blur">
                          <SparkIcon className="h-3.5 w-3.5" />
                          Freelance
                        </div>
                        <h3 className="mt-1 break-words text-lg font-semibold text-slate-950">{displayName || 'Freelance'}</h3>
                        <p className="mt-1 text-sm text-slate-600">{profile.titre_professionnel || freelancer.titre_professionnel}</p>
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-3 py-1 text-xs font-semibold text-blue-700">
                      <StarIcon className="h-3.5 w-3.5 text-amber-500" />
                      {note}/5
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <p className="text-sm leading-6 text-slate-700">{profile.description || freelancer.description || 'Freelance professionnel prêt à collaborer sur vos projets.'}</p>
                  
                  <p className="mt-3 inline-flex items-center gap-2 text-sm text-slate-700">
                    <CoinIcon className="h-4 w-4 text-amber-500" />
                    <span className="font-semibold text-slate-900">Tarif min :</span> {rateMin > 0 ? `${rateMin} Ar / ${rateLabel}` : 'Non renseigné'}
                  </p>
                  
                  <div className="mt-4 grid gap-2 text-sm text-slate-700">
                    <p className="inline-flex items-center gap-2">
                      <SparkIcon className="h-4 w-4 text-blue-500" />
                      <span className="font-semibold text-slate-900">Domaines :</span> {domains.slice(0, 2).join(', ') || 'Non renseigné'}
                    </p>
                    <p className="inline-flex items-center gap-2">
                      <CheckIcon className="h-4 w-4 text-emerald-500" />
                      <span className="font-semibold text-slate-900">Compétences :</span> {skills.slice(0, 3).join(', ') || 'Non renseigné'}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3 py-1 text-xs font-semibold text-blue-700">
                      <LocationIcon className="h-3.5 w-3.5" />
                      {freelancer.location?.pays || profile.location?.pays || 'Madagascar'}
                    </span>
                    <EngagementChip score={profile.engagement_score || freelancer.engagement_score || 0} />
                  </div>
                  
                  <ProfileActions
                    freelancer={freelancer}
                    currentUserId={currentUser?.id}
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