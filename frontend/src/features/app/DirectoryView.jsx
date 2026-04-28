//src/features/app/DirectoryView.jsx
import { useMemo, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { CountrySelect } from '../../components/ui/CountrySelect.jsx';
import { TextArea } from '../../components/ui/TextArea.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { BookmarkIcon, BriefcaseIcon, CheckIcon, CoinIcon, CloseIcon, LocationIcon, MessageIcon, ScaleIcon, ScrollIcon, SearchIcon, SendIcon, SparkIcon, StarIcon, SwordIcon, UserIcon } from '../../components/ui/icons.jsx';
import { formatDate, formatDateRange } from '../../utils/date.js';
import { resolvePhotoUrl } from '../../utils/url.js';
import { getFreelanceRateLabel, getFreelanceRateValue } from '../../utils/freelanceRates.js';
import { PortfolioView } from './PortfolioView.jsx';

function SelectedFreelancerPanel({
  focusedFreelancer,
  currentUser,
  focusedFreelancerView,
  selectedFreelancerReviews = [],
  reviewForm,
  setReviewForm,
  existingFocusedReview,
  handleSaveReview,
  followedFreelancers = [],
  handleContactFreelancer,
  handleToggleFollow,
  handleViewFreelancerProfile,
  handleViewPortfolio,
  handleTogglePortfolioLike,
  portfolioFocusItemId,
  setFocusedFreelancerView,
  onClose,
}) {
  const freelancer = focusedFreelancer || null;
  const isSelf = Number(freelancer?.id) === Number(currentUser?.id);
  const isFollowed = followedFreelancers.some((item) => Number(item?.id) === Number(freelancer?.id));
  const fullName = formatUserName(freelancer || {});
  const { rateLabel, rateValue } = getRateInfo(freelancer || {});

  if (!freelancer) return null;

  return (
    <div className="animate-fade-in-up">
      <Panel className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 shadow-xl shadow-slate-200/30 backdrop-blur-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/70 bg-gradient-to-br from-white via-white to-blue-50/30 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <button
              type="button"
              onClick={() => handleViewFreelancerProfile?.(freelancer.id)}
              className="shrink-0 rounded-2xl transition hover:opacity-90"
              title="Voir le profil"
              aria-label="Voir le profil"
            >
              <AvatarBadge name={fullName} photoUrl={freelancer.photo_profil_url} className="h-14 w-14" roundedClass="rounded-2xl" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-700">
                <SparkIcon className="h-3.5 w-3.5" />
                Freelance
              </div>
              <h3 className="mt-2 break-words text-xl font-semibold text-slate-950">{fullName || 'Freelance'}</h3>
              <p className="mt-1 text-sm text-slate-600">{freelancer.titre_professionnel || freelancer.freelanceProfile?.titre_professionnel}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <IconButton type="button" title="Fermer" aria-label="Fermer" onClick={() => onClose?.()}>
              <CloseIcon className="h-4.5 w-4.5" />
            </IconButton>
          </div>
        </div>

        <div className="px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFocusedFreelancerView?.('profile')}
                className={focusedFreelancerView !== 'portfolio'
                  ? 'rounded-full border border-slate-200 bg-slate-900 px-4 py-2 text-xs font-semibold text-white'
                  : 'rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50'}
              >
                Profil
              </button>
              <button
                type="button"
                onClick={() => setFocusedFreelancerView?.('portfolio')}
                className={focusedFreelancerView === 'portfolio'
                  ? 'rounded-full border border-slate-200 bg-slate-900 px-4 py-2 text-xs font-semibold text-white'
                  : 'rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50'}
              >
                Portfolio
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isSelf ? null : (
                <IconButton
                  type="button"
                  title="Message"
                  aria-label="Message"
                  tone="primary"
                  onClick={() => handleContactFreelancer?.(freelancer.id, freelancer.prenom || freelancer.nom)}
                >
                  <MessageIcon className="h-4.5 w-4.5" />
                </IconButton>
              )}
              <IconButton type="button" title="Voir profil" aria-label="Voir profil" onClick={() => handleViewFreelancerProfile?.(freelancer.id)}>
                <UserIcon className="h-4.5 w-4.5" />
              </IconButton>
              <IconButton type="button" title="Voir projet" aria-label="Voir projet" onClick={() => handleViewPortfolio?.(freelancer.id)}>
                <ScrollIcon className="h-4.5 w-4.5" />
              </IconButton>
              {isSelf ? null : (
                <button
                  type="button"
                  title={isFollowed ? 'Ne plus suivre' : 'Suivre'}
                  aria-label={isFollowed ? 'Ne plus suivre' : 'Suivre'}
                  onClick={() => handleToggleFollow?.(freelancer)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition hover:shadow-sm ${
                    isFollowed ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'
                  }`}
                >
                  {isFollowed ? 'Suivi' : 'Suivre'}
                </button>
              )}
            </div>
          </div>

          {focusedFreelancerView === 'portfolio' ? (
            <div className="mt-6">
              <PortfolioView
                currentUser={currentUser}
                portfolioOwner={freelancer}
                portfolioFocusItemId={portfolioFocusItemId}
                handleTogglePortfolioLike={handleTogglePortfolioLike}
              />
            </div>
          ) : (
            <div className="mt-6 grid gap-5">
              <Panel className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm">
                <p className="text-sm leading-7 text-slate-700">
                  {freelancer.description || freelancer.freelanceProfile?.description || 'Description non renseignée.'}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
                    <CoinIcon className="h-3.5 w-3.5 text-amber-600" />
                    {rateValue > 0 ? `${rateValue.toLocaleString()} Ar / ${rateLabel}` : 'Tarif non renseigné'}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
                    <LocationIcon className="h-3.5 w-3.5" />
                    {freelancer.location?.pays || freelancer.freelanceProfile?.location?.pays || 'Madagascar'}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
                    <StarIcon className="h-3.5 w-3.5 text-amber-500" />
                    {freelancer.note_moyenne || freelancer.freelanceProfile?.note_moyenne || 0}/5
                  </span>
                </div>
              </Panel>

              <Panel className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm">
                <h4 className="text-sm font-semibold text-slate-900">Avis</h4>
                {isSelf ? (
                  <p className="mt-2 text-sm text-slate-600">Vous ne pouvez pas vous noter vous-même.</p>
                ) : (
                  <form className="mt-4 grid gap-4" onSubmit={(event) => handleSaveReview?.(event)}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <RatingSelector value={Number(reviewForm?.note || 0)} onChange={(note) => setReviewForm?.({ ...reviewForm, note })} />
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={Boolean(reviewForm?.is_anonymous)}
                          onChange={(event) => setReviewForm?.({ ...reviewForm, is_anonymous: event.target.checked })}
                        />
                        Avis anonyme
                      </label>
                    </div>

                    <TextArea
                      value={reviewForm?.commentaire || ''}
                      onChange={(event) => setReviewForm?.({ ...reviewForm, commentaire: event.target.value })}
                      placeholder="Votre commentaire..."
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">
                        {existingFocusedReview ? 'Vous modifiez votre avis.' : 'Vous publiez un nouvel avis.'}
                      </span>
                      <PrimaryButton type="submit">
                        {existingFocusedReview ? 'Mettre à jour' : 'Publier'}
                      </PrimaryButton>
                    </div>
                  </form>
                )}

                <div className="mt-6 grid gap-3">
                  {selectedFreelancerReviews.length > 0 ? selectedFreelancerReviews.map((item) => (
                    <Panel key={item.id} className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-none">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-slate-600">{item.is_anonymous ? 'Utilisateur anonyme' : 'Utilisateur'}</span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
                          <StarIcon className="h-3.5 w-3.5" />
                          {Number(item.note || 0)}/5
                        </span>
                      </div>
                      {item.commentaire ? <p className="mt-2 text-sm leading-6 text-slate-700">{item.commentaire}</p> : null}
                    </Panel>
                  )) : (
                    <p className="text-sm text-slate-600">Aucun avis pour le moment.</p>
                  )}
                </div>
              </Panel>
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}

function AvatarBadge({ name, photoUrl, className = 'h-12 w-12', roundedClass = 'rounded-2xl' }) {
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

  const resolvedUrl = resolvePhotoUrl(photoUrl || '');
  return (
    <div className={`flex items-center justify-center overflow-hidden ring-2 ring-blue-200/50 transition-all duration-200 hover:ring-4 hover:ring-blue-300/60 ${className} ${roundedClass} bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700`}>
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

function ProfileActions({
  freelancer,
  currentUserId,
  isFollowed,
  handleContactFreelancer,
  handleViewFreelancerProfile,
  handleViewPortfolio,
  handleToggleFollow,
}) {
  const isSelf = Number(freelancer.id) === Number(currentUserId);
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100">
      {!isSelf && (
        <button
          type="button"
          title="Message"
          aria-label="Message"
          onClick={() => handleContactFreelancer(freelancer.id, freelancer.prenom || freelancer.nom)}
          className="group flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm transition-all duration-200 hover:scale-110 hover:shadow-md active:scale-95"
        >
          <MessageIcon className="h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110" />
        </button>
      )}
      {handleViewPortfolio ? (
        <button
          type="button"
          title="Voir portfolio"
          aria-label="Voir portfolio"
          onClick={() => handleViewPortfolio(freelancer.id)}
          className="group flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-all duration-200 hover:scale-110 hover:bg-slate-200 hover:shadow-sm active:scale-95"
        >
          <ScrollIcon className="h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110" />
        </button>
      ) : (
        <button
          type="button"
          title="Voir profil"
          aria-label="Voir profil"
          onClick={() => handleViewFreelancerProfile(freelancer.id)}
          className="group flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-all duration-200 hover:scale-110 hover:bg-slate-200 hover:shadow-sm active:scale-95"
        >
          <UserIcon className="h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110" />
        </button>
      )}
      {!isSelf && (
        <button
          type="button"
          title={isFollowed ? 'Ne plus suivre' : 'Suivre'}
          aria-label={isFollowed ? 'Ne plus suivre' : 'Suivre'}
          onClick={() => handleToggleFollow(freelancer)}
          className={`group flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 hover:scale-110 hover:shadow-sm active:scale-95 ${
            isFollowed 
              ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' 
              : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
          }`}
        >
          <BookmarkIcon className="h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110" />
        </button>
      )}
    </div>
  );
}

function EngagementChip({ score = 0 }) {
  const getScoreColor = (score) => {
    if (score >= 80) return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    if (score >= 60) return 'border-amber-200 bg-amber-50 text-amber-700';
    return 'border-slate-200 bg-slate-50 text-slate-600';
  };
  
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold backdrop-blur-sm transition-all duration-200 hover:scale-105 ${getScoreColor(score)}`} title="Score d'engagement">
      <ScaleIcon className="h-3 w-3" />
      {score}%
    </span>
  );
}

function RatingSelector({ value, onChange }) {
  return (
    <div className="flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className={`transition-all duration-200 hover:scale-110 active:scale-95 ${star <= value ? 'text-amber-400' : 'text-slate-200'}`}
          aria-label={`Donner ${star} etoile${star > 1 ? 's' : ''}`}
          title={`${star} etoile${star > 1 ? 's' : ''}`}
        >
          <StarIcon className="h-6 w-6" />
        </button>
      ))}
      <span className="ml-2 text-sm font-medium text-slate-500">{value ? `${value}/5` : 'Aucune note'}</span>
    </div>
  );
}

function formatUserName(person) {
  return [person?.prenom, person?.nom].filter(Boolean).join(' ').trim();
}

function getRateInfo(source) {
  const rateType = source?.tarif_type || source?.freelanceProfile?.tarif_type || 'heure';
  const rateSource = source?.freelanceProfile || source || {};
  return {
    rateType,
    rateLabel: getFreelanceRateLabel(rateType),
    rateValue: getFreelanceRateValue(rateSource, rateType),
  };
}

// Version améliorée de FreelancerSearchCard avec badges
function FreelancerSearchCard({ freelancer, currentUserId, isFollowed, handleContactFreelancer, handleViewFreelancerProfile, handleToggleFollow }) {
  const fullName = formatUserName(freelancer);
  const { rateLabel, rateValue } = getRateInfo(freelancer);

  return (
    <div className="animate-fade-in-up group">
      <Panel className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-12px_rgba(15,23,42,0.12)]">
        {/* Header */}
        <div className="border-b border-slate-100/80 bg-gradient-to-br from-blue-50/30 via-white to-white px-5 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 flex-1 items-start gap-3.5">
              <AvatarBadge name={fullName} photoUrl={freelancer.photo_profil_url} />
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/60 bg-blue-50/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blue-700 backdrop-blur-sm">
                  <SparkIcon className="h-3 w-3" />
                  Freelance
                </div>
                <h4 className="mt-2 break-words text-lg font-bold tracking-tight text-slate-900 transition-colors duration-200 group-hover:text-blue-700">
                  {fullName || 'Freelance'}
                </h4>
                <p className="mt-0.5 text-sm font-medium text-slate-500">{freelancer.titre_professionnel}</p>
              </div>
            </div>
            <EngagementChip score={freelancer.freelanceProfile?.engagement_score || freelancer.engagement_score || 0} />
          </div>
        </div>

        {/* Body */}
        <div className="px-5 pb-5 pt-4">
          <p className="text-sm leading-relaxed text-slate-600 line-clamp-3">{freelancer.description}</p>
          
          {/* Section informations en badges */}
          <div className="mt-4 space-y-3">
            {/* Domaines - en badges */}
            <div className="flex items-start gap-2.5 text-sm">
              <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-50">
                <SparkIcon className="h-3.5 w-3.5 text-blue-600" />
              </div>
              <div className="flex flex-col gap-1 flex-1">
                <span className="font-semibold text-slate-800">Domaines</span>
                <div className="flex flex-wrap gap-1.5">
                  {(freelancer.domaines || []).map((domaine, index) => (
                    <span key={index} className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 border border-blue-100 transition-all duration-200 hover:scale-105 hover:bg-blue-100">
                      {domaine}
                    </span>
                  ))}
                  {(!freelancer.domaines || freelancer.domaines.length === 0) && (
                    <span className="text-slate-400 italic">Non renseigné</span>
                  )}
                </div>
              </div>
            </div>

            {/* Compétences - en badges */}
            <div className="flex items-start gap-2.5 text-sm">
              <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-50">
                <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <div className="flex flex-col gap-1 flex-1">
                <span className="font-semibold text-slate-800">Compétences</span>
                <div className="flex flex-wrap gap-1.5">
                  {(freelancer.competences || []).map((competence, index) => (
                    <span key={index} className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-100 transition-all duration-200 hover:scale-105 hover:bg-emerald-100">
                      {competence}
                    </span>
                  ))}
                  {(!freelancer.competences || freelancer.competences.length === 0) && (
                    <span className="text-slate-400 italic">Non renseigné</span>
                  )}
                </div>
              </div>
            </div>

            {/* Tarif */}
            <div className="flex items-start gap-2.5 text-sm">
              <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber-50">
                <CoinIcon className="h-3.5 w-3.5 text-amber-600" />
              </div>
              <div className="flex flex-col gap-1 flex-1">
                <span className="font-semibold text-slate-800">Tarif</span>
                <div>
                  {rateValue > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-700 border border-amber-100">
                      {rateValue.toLocaleString()} Ar
                      <span className="text-xs font-normal text-amber-600">/ {rateLabel}</span>
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">Non renseigné</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Localisation et note */}
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/70 px-2.5 py-1 text-xs font-medium text-slate-700 backdrop-blur-sm transition-all duration-200 hover:border-blue-200 hover:bg-blue-50/50">
              <LocationIcon className="h-3 w-3" />
              {freelancer.location?.pays || 'Madagascar'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/70 px-2.5 py-1 text-xs font-medium text-slate-700 backdrop-blur-sm transition-all duration-200 hover:border-amber-200 hover:bg-amber-50/50">
              <StarIcon className="h-3 w-3 text-amber-500" />
              {freelancer.note_moyenne || 0}/5
            </span>
          </div>

          <ProfileActions
            freelancer={freelancer}
            currentUserId={currentUserId}
            isFollowed={isFollowed}
            handleContactFreelancer={handleContactFreelancer}
            handleViewFreelancerProfile={handleViewFreelancerProfile}
            handleToggleFollow={handleToggleFollow}
          />
        </div>
      </Panel>
    </div>
  );
}

// Version améliorée de MissionCard
function MissionCard({ mission, workspaceKind, currentUser, handleApplyToMission }) {
  const statusColors = {
    ouverte: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    en_cours: 'border-blue-200 bg-blue-50 text-blue-700',
    fermee: 'border-slate-200 bg-slate-50 text-slate-600',
    terminee: 'border-slate-200 bg-slate-50 text-slate-600',
  };
  const statusClass = statusColors[mission.statut] || statusColors.fermee;

  return (
    <div className="animate-fade-in-up group">
      <Panel className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-12px_rgba(15,23,42,0.12)]">
        {/* Header */}
        <div className="border-b border-slate-100/80 bg-gradient-to-br from-violet-50/30 via-white to-white px-5 py-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/60 bg-violet-50/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-violet-700 backdrop-blur-sm">
                <ScrollIcon className="h-3 w-3" />
                Mission
              </div>
              <h4 className="mt-2 break-words text-lg font-bold tracking-tight text-slate-900 transition-colors duration-200 group-hover:text-violet-700">
                {mission.titre}
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize backdrop-blur-sm ${statusClass}`}>
                <SwordIcon className="h-3 w-3" />
                {mission.statut}
              </span>
              {workspaceKind === 'freelance' && mission.statut === 'ouverte' && 
               Number(mission.owner?.id) !== Number(currentUser?.id) && 
               !(mission.participants || []).some((participant) => Number(participant.id) === Number(currentUser?.id)) ? (
                <button
                  type="button"
                  title="Candidater"
                  aria-label="Candidater"
                  onClick={() => handleApplyToMission?.(mission.id)}
                  className="group/btn inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:scale-105 hover:shadow-md active:scale-95"
                >
                  <SendIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                  Candidater
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 pb-5 pt-4">
          <p className="text-sm leading-relaxed text-slate-600 line-clamp-3">{mission.description}</p>
          
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/70 px-2.5 py-1 text-xs font-medium text-slate-700 backdrop-blur-sm transition-all duration-200 hover:border-violet-200 hover:bg-violet-50/50">
              <BriefcaseIcon className="h-3 w-3" />
              {mission.domaine || 'Non renseigné'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/70 px-2.5 py-1 text-xs font-medium text-slate-700 backdrop-blur-sm transition-all duration-200 hover:border-blue-200 hover:bg-blue-50/50">
              <LocationIcon className="h-3 w-3" />
              {mission.pays || 'Madagascar'}
            </span>
          </div>
          
          <div className="mt-4 grid gap-2 text-sm text-slate-600 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-violet-500"></div>
              <div>
                <span className="font-semibold text-slate-800">Publication :</span>
                <span className="ml-2">{formatDate(mission.date_publication, 'Date non définie')}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-violet-500"></div>
              <div>
                <span className="font-semibold text-slate-800">Période :</span>
                <span className="ml-2">{formatDateRange(mission.date_debut_prevue, mission.date_fin_prevue)}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-amber-500"></div>
              <div>
                <span className="font-semibold text-slate-800">Date limite :</span>
                <span className="ml-2">{formatDate(mission.date_fin_prevue, 'À définir')}</span>
              </div>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}

// Le reste du composant DirectoryView reste identique mais avec les nouvelles cartes améliorées
export function DirectoryView({
  freelancers,
  missions,
  currentUser,
  workspaceKind,
  search,
  setSearch,
  missionSearch,
  setMissionSearch,
  refreshFreelancers,
  refreshMissions,
  handleContactFreelancer,
  handleViewFreelancerProfile,
  handleViewPortfolio,
  handleApplyToMission,
  focusedFreelancer,
  focusedFreelancerView,
  selectedFreelancerReviews,
  reviewForm,
  setReviewForm,
  existingFocusedReview,
  handleSaveReview,
  followedFreelancers,
  handleToggleFollow,
  handleTogglePortfolioLike,
  portfolioFocusItemId,
  setFocusedFreelancer,
  setFocusedFreelancerView,
  handleCloseFreelancerProfileSelection,
}) {
  const [searchMode, setSearchMode] = useState('freelancers');

  return (
    <PageSection title="Recherche">
      {/* Panel de sélection du mode de recherche - amélioré */}
      <div className="mb-6 animate-fade-in-up">
        <Panel className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-lg shadow-slate-200/30 backdrop-blur-sm transition-all duration-300">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h3 className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-base font-semibold text-transparent">
                Recherche ciblée
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Basculez rapidement entre freelances et missions.
              </p>
            </div>
            <div className="w-full md:w-72">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Type de recherche
              </label>
              <SelectInput 
                value={searchMode} 
                onChange={(event) => setSearchMode(event.target.value)}
                className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
              >
                <option value="freelancers">🔍 Recherche de freelances</option>
                <option value="missions">📋 Recherche de missions</option>
              </SelectInput>
            </div>
          </div>
        </Panel>
      </div>

      {searchMode === 'freelancers' ? (
        focusedFreelancer ? (
          <SelectedFreelancerPanel
            focusedFreelancer={focusedFreelancer}
            currentUser={currentUser}
            focusedFreelancerView={focusedFreelancerView}
            selectedFreelancerReviews={selectedFreelancerReviews}
            reviewForm={reviewForm}
            setReviewForm={setReviewForm}
            existingFocusedReview={existingFocusedReview}
            handleSaveReview={handleSaveReview}
            followedFreelancers={followedFreelancers}
            handleContactFreelancer={handleContactFreelancer}
            handleToggleFollow={handleToggleFollow}
            handleViewFreelancerProfile={handleViewFreelancerProfile}
            handleViewPortfolio={handleViewPortfolio}
            handleTogglePortfolioLike={handleTogglePortfolioLike}
            setFocusedFreelancerView={setFocusedFreelancerView}
            onClose={() => handleCloseFreelancerProfileSelection?.()}
          />
        ) : (
          <>
            {/* Filtres freelances */}
            <div className="animate-fade-in-up" style={{ animationDelay: '50ms' }}>
              <Panel className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-lg shadow-slate-200/30 backdrop-blur-sm transition-all duration-300">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-base font-semibold text-transparent">
                    Filtres freelances
                  </h3>
                  <IconButton 
                    type="submit" 
                    form="freelancer-search-form" 
                    title="Lancer la recherche" 
                    aria-label="Lancer la recherche" 
                    tone="primary"
                    className="transition-all duration-200 hover:scale-105 hover:shadow-md active:scale-95"
                  >
                    <SearchIcon className="h-4.5 w-4.5" />
                  </IconButton>
                </div>
                <form id="freelancer-search-form" className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3" onSubmit={(event) => { event.preventDefault(); refreshFreelancers(); }}>
                  <div className="grid gap-2 md:col-span-2 xl:col-span-3">
                    <label className="text-sm font-semibold text-slate-700">Mot-clé</label>
                    <TextInput 
                      value={search.keyword} 
                      onChange={(event) => setSearch({ ...search, keyword: event.target.value })} 
                      placeholder="Nom, pays, domaine, description ou compétence..."
                      className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Note minimale</label>
                    <SelectInput 
                      value={search.minRating} 
                      onChange={(event) => setSearch({ ...search, minRating: event.target.value })}
                      className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                    >
                      <option value="">⭐ Toutes les notes</option>
                      {[0, 1, 2, 3, 4, 5].map((value) => (
                        <option key={value} value={value}>
                          {value}/5
                        </option>
                      ))}
                    </SelectInput>
                  </div>
                  <div className="grid gap-2">
                    <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <ScaleIcon className="h-4 w-4 text-blue-600" />
                      Score d'engagement minimum
                    </label>
                    <TextInput 
                      type="number" 
                      min="0" 
                      step="1" 
                      value={search.minEngagement} 
                      onChange={(event) => setSearch({ ...search, minEngagement: event.target.value })} 
                      placeholder="Ex: 70"
                      className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Tarif minimum (Ar)</label>
                    <TextInput
                      type="number"
                      min="0"
                      step="1"
                      value={search.minTarif}
                      disabled={!search.tarifType}
                      onChange={(event) => setSearch({ ...search, minTarif: event.target.value })}
                      placeholder={search.tarifType ? 'Ex: 25000' : 'Choisissez un type d\'abord'}
                      className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg disabled:opacity-50"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Type de tarif</label>
                    <SelectInput 
                      value={search.tarifType} 
                      onChange={(event) => setSearch({ ...search, tarifType: event.target.value, minTarif: event.target.value ? search.minTarif : '' })}
                      className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                    >
                      <option value="">Choisir un type</option>
                      <option value="heure">💰 Par heure</option>
                      <option value="jour">📅 Par jour</option>
                      <option value="projet">🎯 Par projet</option>
                    </SelectInput>
                  </div>
                </form>
              </Panel>
            </div>

            {/* Résultats freelances */}
            <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              <Panel className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-lg shadow-slate-200/30 backdrop-blur-sm transition-all duration-300">
                <h3 className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-base font-semibold text-transparent">
                  Profils trouvés ({freelancers.length})
                </h3>
                <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-2">
                  {freelancers.length > 0 ? freelancers.map((freelancer, index) => {
                    const isFollowed = followedFreelancers.some((item) => item.id === freelancer.id);
                    return (
                      <div
                        key={freelancer.id}
                        className="animate-fade-in-up"
                        style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
                      >
                        <FreelancerSearchCard
                          freelancer={freelancer}
                          currentUserId={currentUser?.id}
                          isFollowed={isFollowed}
                          handleContactFreelancer={handleContactFreelancer}
                          handleViewFreelancerProfile={handleViewFreelancerProfile}
                          handleToggleFollow={handleToggleFollow}
                        />
                      </div>
                    );
                  }) : (
                    <div className="col-span-2 py-12">
                      <EmptyState 
                        title="Aucun freelance trouvé" 
                        text="Aucun profil ne correspond à vos critères de recherche." 
                      />
                    </div>
                  )}
                </div>
              </Panel>
            </div>
          </>
        )
      ) : (
        <>
          {/* Filtres missions */}
          <div className="animate-fade-in-up" style={{ animationDelay: '50ms' }}>
            <Panel className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-lg shadow-slate-200/30 backdrop-blur-sm transition-all duration-300">
              <div className="flex items-center justify-between gap-3">
                <h3 className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-base font-semibold text-transparent">
                  Filtres missions
                </h3>
                <IconButton 
                  type="submit" 
                  form="mission-search-form" 
                  title="Rechercher les missions" 
                  aria-label="Rechercher les missions" 
                  tone="primary"
                  className="transition-all duration-200 hover:scale-105 hover:shadow-md active:scale-95"
                >
                  <SearchIcon className="h-4.5 w-4.5" />
                </IconButton>
              </div>
              <form id="mission-search-form" className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3" onSubmit={(event) => { event.preventDefault(); refreshMissions(); }}>
                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">Mot-clé</label>
                  <TextInput 
                    value={missionSearch.query} 
                    onChange={(event) => setMissionSearch({ ...missionSearch, query: event.target.value })} 
                    placeholder="Titre ou mot-clé..."
                    className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">Domaine</label>
                  <TextInput 
                    value={missionSearch.domain} 
                    onChange={(event) => setMissionSearch({ ...missionSearch, domain: event.target.value })} 
                    placeholder="Domaine recherché"
                    className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">Pays</label>
                  <CountrySelect 
                    value={missionSearch.country || 'Madagascar'} 
                    onChange={(event) => setMissionSearch({ ...missionSearch, country: event.target.value })}
                    className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">Date de début</label>
                  <TextInput 
                    type="date" 
                    value={missionSearch.dateFrom} 
                    onChange={(event) => setMissionSearch({ ...missionSearch, dateFrom: event.target.value })}
                    className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">Statut</label>
                  <SelectInput 
                    value={missionSearch.status} 
                    onChange={(event) => setMissionSearch({ ...missionSearch, status: event.target.value })}
                    className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                  >
                    <option value="">Tous les statuts</option>
                    <option value="ouverte">Ouverte</option>
                    <option value="en_cours">En cours</option>
                    <option value="terminee">Terminée</option>
                  </SelectInput>
                </div>
              </form>
            </Panel>
          </div>

          {/* Résultats missions */}
          <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <Panel className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-lg shadow-slate-200/30 backdrop-blur-sm transition-all duration-300">
              <h3 className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-base font-semibold text-transparent">
                Missions trouvées ({missions.length})
              </h3>
              <div className="mt-4 grid gap-5 md:grid-cols-2">
                {missions.length > 0 ? missions.map((mission, index) => (
                  <div
                    key={mission.id}
                    className="animate-fade-in-up"
                    style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
                  >
                    <MissionCard
                      mission={mission}
                      workspaceKind={workspaceKind}
                      currentUser={currentUser}
                      handleApplyToMission={handleApplyToMission}
                    />
                  </div>
                )) : (
                  <div className="col-span-2 py-12">
                    <EmptyState 
                      title="Aucune mission trouvée" 
                      text="Aucune mission ne correspond à vos critères de recherche." 
                    />
                  </div>
                )}
              </div>
            </Panel>
          </div>
        </>
      )}
    </PageSection>
  );
}