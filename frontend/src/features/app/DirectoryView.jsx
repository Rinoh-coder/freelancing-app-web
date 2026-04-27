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
    <div className={`flex items-center justify-center overflow-hidden border border-blue-200/80 bg-blue-50/80 text-blue-700 ${className} ${roundedClass}`}>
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
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {isSelf ? null : (
        <button
          type="button"
          title="Message"
          aria-label="Message"
          onClick={() => handleContactFreelancer(freelancer.id, freelancer.prenom || freelancer.nom)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700"
        >
          <MessageIcon className="h-5 w-5" />
        </button>
      )}
      {handleViewPortfolio ? (
        <button
          type="button"
          title="Voir portfolio"
          aria-label="Voir portfolio"
          onClick={() => handleViewPortfolio(freelancer.id)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
        >
          <ScrollIcon className="h-5 w-5" />
        </button>
      ) : (
        <button
          type="button"
          title="Voir profil"
          aria-label="Voir profil"
          onClick={() => handleViewFreelancerProfile(freelancer.id)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
        >
          <UserIcon className="h-5 w-5" />
        </button>
      )}
      {isSelf ? null : (
        <button
          type="button"
          title={isFollowed ? 'Ne plus suivre' : 'Suivre'}
          aria-label={isFollowed ? 'Ne plus suivre' : 'Suivre'}
          onClick={() => handleToggleFollow(freelancer)}
          className={isFollowed ? 'flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition hover:bg-emerald-200' : 'flex h-11 w-11 items-center justify-center rounded-full bg-rose-100 text-rose-700 transition hover:bg-rose-200'}
        >
          <BookmarkIcon className="h-5 w-5" />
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

function RatingSelector({ value, onChange }) {
  return (
    <div className="flex items-center gap-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className={star <= value ? 'text-amber-400' : 'text-slate-300'}
          aria-label={`Donner ${star} etoile${star > 1 ? 's' : ''}`}
          title={`${star} etoile${star > 1 ? 's' : ''}`}
        >
          <StarIcon className="h-6 w-6" />
        </button>
      ))}
      <span className="ml-2 text-sm font-medium text-slate-600">{value ? `${value}/5` : 'Aucune note'}</span>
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

function FreelancerSearchCard({ freelancer, currentUserId, isFollowed, handleContactFreelancer, handleViewFreelancerProfile, handleToggleFollow }) {
  const domainsPreview = (freelancer.domaines || []).slice(0, 2).join(', ');
  const skillsPreview = (freelancer.competences || []).slice(0, 3).join(', ');
  const fullName = formatUserName(freelancer);
  const { rateLabel, rateValue } = getRateInfo(freelancer);

  return (
    <Panel className="border-blue-300/90 bg-[linear-gradient(145deg,rgba(219,234,254,0.85),rgba(255,255,255,0.98))] p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <AvatarBadge name={fullName} photoUrl={freelancer.photo_profil_url} />
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/75 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-blue-700">
              <SparkIcon className="h-3.5 w-3.5" />
              Freelance
            </div>
            <h4 className="mt-2 break-words text-lg font-semibold text-slate-900">{fullName || 'Freelance'}</h4>
            <p className="mt-1 text-sm text-slate-500">{freelancer.titre_professionnel}</p>
          </div>
        </div>
        <EngagementChip score={freelancer.freelanceProfile?.engagement_score || freelancer.engagement_score || 0} />
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{freelancer.description}</p>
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
          <span className="font-semibold text-slate-900">Tarif min :</span> {rateValue > 0 ? `${rateValue} Ar / ${rateLabel}` : 'Non renseigné'}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3 py-1 text-xs font-semibold text-blue-700">
          <LocationIcon className="h-3.5 w-3.5" />
          {freelancer.location?.ville || 'Privée'}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3 py-1 text-xs font-semibold text-blue-700">
          <StarIcon className="h-3.5 w-3.5" />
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
    </Panel>
  );
}

function SelectedFreelancerPanel({
  focusedFreelancer,
  currentUser,
  focusedFreelancerView,
  selectedFreelancerReviews,
  reviewForm,
  setReviewForm,
  existingFocusedReview,
  handleSaveReview,
  followedFreelancers,
  handleContactFreelancer,
  handleToggleFollow,
  handleViewPortfolio,
  handleTogglePortfolioLike,
  portfolioFocusItemId,
  setFocusedFreelancerView,
  onClose,
}) {
  if (!focusedFreelancer) {
    return <EmptyState title="Aucun profil selectionne" text="Choisissez un profil pour voir ses details, son suivi et ses avis." />;
  }

  if (focusedFreelancerView === 'portfolio') {
    return (
      <div className="grid gap-4">
        <div className="flex items-center justify-between gap-3 rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Portfolio selectionne</p>
            <h4 className="mt-1 break-words text-lg font-semibold text-slate-900">{formatUserName(focusedFreelancer)}</h4>
          </div>
          <IconButton type="button" title="Retour au profil" aria-label="Retour au profil" onClick={() => setFocusedFreelancerView?.('profile')}>
            <CloseIcon className="h-4.5 w-4.5" />
          </IconButton>
        </div>
        <PortfolioView
          currentUser={currentUser}
          portfolioOwner={focusedFreelancer}
          portfolioFocusItemId={portfolioFocusItemId}
          handleTogglePortfolioLike={handleTogglePortfolioLike}
        />
      </div>
    );
  }

  const canWriteReview = !Array.isArray(currentUser?.roles) || !currentUser.roles.includes('freelance');
  const rateInfo = getRateInfo(focusedFreelancer);

  return (
    <div className="grid gap-5">
      <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Profil selectionne</p>
            <h4 className="mt-1 break-words text-lg font-semibold text-slate-900">{formatUserName(focusedFreelancer)}</h4>
          </div>
          <IconButton type="button" title="Retour" aria-label="Retour" onClick={onClose}>
            <CloseIcon className="h-4.5 w-4.5" />
          </IconButton>
        </div>
        <div className="mt-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-4">
              <div className="w-40 shrink-0 overflow-hidden rounded-[28px] border border-blue-200/80 bg-slate-100 shadow-sm sm:w-48">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[linear-gradient(160deg,rgba(219,234,254,0.95),rgba(255,255,255,0.95))]">
                  {resolvePhotoUrl(focusedFreelancer.photo_profil_url || '') ? (
                    <img
                      src={resolvePhotoUrl(focusedFreelancer.photo_profil_url || '')}
                      alt={formatUserName(focusedFreelancer) || 'Photo de profil'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-blue-700">
                      <span className="text-3xl font-bold">
                        {String(formatUserName(focusedFreelancer) || 'ME')
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((part) => part[0]?.toUpperCase() || '')
                          .join('')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="break-words text-lg font-semibold text-slate-900">{formatUserName(focusedFreelancer)}</h4>
                <p className="mt-1 text-slate-500">{focusedFreelancer.freelanceProfile?.titre_professionnel || focusedFreelancer.titre_professionnel}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {rateInfo.rateValue > 0 ? (
                    <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-amber-50/80 px-3 py-1 text-xs font-semibold text-amber-700">
                      <CoinIcon className="h-3.5 w-3.5" />
                      {rateInfo.rateValue} Ar / {rateInfo.rateLabel}
                    </span>
                  ) : null}
                  <EngagementChip score={focusedFreelancer.freelanceProfile?.engagement_score || focusedFreelancer.engagement_score || 0} />
                </div>
              </div>
            </div>
            <ProfileActions
              freelancer={focusedFreelancer}
              isFollowed={followedFreelancers.some((item) => item.id === focusedFreelancer.id)}
              handleContactFreelancer={handleContactFreelancer}
              handleViewFreelancerProfile={null}
              handleViewPortfolio={handleViewPortfolio}
              handleToggleFollow={handleToggleFollow}
            />
          </div>

          <p className="mt-5 text-sm leading-6 text-slate-600">{focusedFreelancer.freelanceProfile?.description || focusedFreelancer.description}</p>
          <div className="mt-4 grid gap-2 text-sm text-slate-700">
            <p><span className="font-medium text-slate-900">Ville :</span> {focusedFreelancer.location?.ville || 'Privée'}</p>
            <p><span className="font-medium text-slate-900">Pays :</span> {focusedFreelancer.location?.pays || 'Madagascar'}</p>
            <p><span className="font-medium text-slate-900">Domaines :</span> {(focusedFreelancer.freelanceProfile?.domaines || focusedFreelancer.domaines || []).join(', ')}</p>
            <p><span className="font-medium text-slate-900">Compétences :</span> {(focusedFreelancer.freelanceProfile?.competences || focusedFreelancer.competences || []).join(', ')}</p>
            <p><span className="font-medium text-slate-900">Note moyenne :</span> {focusedFreelancer.freelanceProfile?.note_moyenne || focusedFreelancer.note_moyenne || 0} / 5</p>
          </div>
        </div>
      </div>

      {canWriteReview ? (
        <div className="rounded-[24px] border border-slate-200 bg-[linear-gradient(135deg,rgba(59,130,246,0.05),rgba(255,255,255,0.96),rgba(16,185,129,0.07))] p-4 shadow-sm">
          <h5 className="text-sm font-semibold text-slate-900">Donner ou modifier une note</h5>
          <form className="mt-4 grid gap-4" onSubmit={handleSaveReview}>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Votre note</label>
              <RatingSelector value={Number(reviewForm.note)} onChange={(value) => setReviewForm({ ...reviewForm, note: value })} />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Commentaire</label>
              <TextArea value={reviewForm.commentaire} onChange={(event) => setReviewForm({ ...reviewForm, commentaire: event.target.value })} placeholder="Ajouter un commentaire utile" rows="3" />
            </div>
            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(reviewForm.is_anonymous)}
                onChange={(event) => setReviewForm({ ...reviewForm, is_anonymous: event.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Publier cet avis en anonyme
            </label>
            <PrimaryButton type="submit" className="w-fit">{existingFocusedReview ? 'Modifier la note' : 'Enregistrer la note'}</PrimaryButton>
          </form>
        </div>
      ) : null}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h5 className="text-sm font-semibold text-slate-900">Avis recents</h5>
        <div className="mt-3 grid gap-3">
          {selectedFreelancerReviews.length > 0 ? selectedFreelancerReviews.slice(0, 3).map((review) => (
            <div key={review.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-900">{review.auteur_display_name || formatUserName({ prenom: review.auteur_prenom, nom: review.auteur_nom }) || 'Anonyme'}</p>
                <p className="text-sm font-semibold text-amber-500">{review.note}/5</p>
              </div>
              {review.is_anonymous ? <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Avis anonyme</p> : null}
              {review.commentaire ? <p className="mt-2 text-sm text-slate-600">{review.commentaire}</p> : null}
            </div>
          )) : <EmptyState title="Aucun avis" text="Aucune note n a encore ete enregistree pour ce profil." />}
        </div>
      </div>
    </div>
  );
}

function MissionCard({ mission, workspaceKind, currentUser, handleApplyToMission }) {
  return (
    <Panel className="relative overflow-hidden border-rose-300/90 bg-[linear-gradient(145deg,rgba(255,241,242,0.96),rgba(255,255,255,0.98))] p-5 shadow-sm">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(244,63,94,0.14),transparent_40%)]" />
      <div className="relative overflow-hidden rounded-2xl border border-rose-200/70 bg-[linear-gradient(135deg,rgba(15,23,42,0.9),rgba(30,41,59,0.9))] px-4 py-4 text-white">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-rose-100">
              <ScrollIcon className="h-3.5 w-3.5 text-rose-200" />
              Quete
            </div>
            <h4 className="mt-2 break-words text-lg font-semibold">{mission.titre}</h4>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-300/30 bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-100">
              <SwordIcon className="h-3.5 w-3.5 text-rose-200" />
              {mission.statut}
            </span>
            {workspaceKind === 'freelance' && mission.statut === 'ouverte' && Number(mission.owner?.id) !== Number(currentUser?.id) && !(mission.participants || []).some((participant) => Number(participant.id) === Number(currentUser?.id)) ? (
              <IconButton type="button" title="Candidater" aria-label="Candidater" tone="primary" onClick={() => handleApplyToMission?.(mission.id)}>
                <SendIcon className="h-4.5 w-4.5" />
              </IconButton>
            ) : null}
          </div>
        </div>
      </div>

      <div className="relative mt-4">
        <p className="text-sm leading-6 text-slate-700">{mission.description}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-200/80 bg-white/80 px-3 py-1 text-rose-700">
            <BriefcaseIcon className="h-3.5 w-3.5" />
            {mission.domaine || 'Non renseigné'}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-200/80 bg-white/80 px-3 py-1 text-rose-700">
            <LocationIcon className="h-3.5 w-3.5" />
            {mission.ville || mission.pays || 'Madagascar'}
          </span>
        </div>
        <div className="mt-4 rounded-2xl border border-white/70 bg-white/65 p-4 text-sm text-slate-700">
          <p><span className="font-semibold text-slate-900">Date de publication :</span> {formatDate(mission.date_publication, 'Date non definie')}</p>
          <p className="mt-1"><span className="font-semibold text-slate-900">Date limite :</span> {formatDate(mission.date_fin_prevue, 'A definir')}</p>
          <p className="mt-1"><span className="font-semibold text-slate-900">Période :</span> {formatDateRange(mission.date_debut_prevue, mission.date_fin_prevue)}</p>
        </div>
      </div>
    </Panel>
  );
}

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
      <Panel className="p-5 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Recherche ciblee</h3>
            <p className="mt-1 text-sm text-slate-500">Basculez rapidement entre freelances et missions.</p>
          </div>
          <div className="w-full md:w-72">
            <label className="mb-2 block text-sm font-medium text-slate-700">Type de recherche</label>
            <SelectInput value={searchMode} onChange={(event) => setSearchMode(event.target.value)}>
              <option value="freelancers">Recherche de freelances</option>
              <option value="missions">Recherche de missions</option>
            </SelectInput>
          </div>
        </div>
      </Panel>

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
            <Panel className="p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">Filtres freelances</h3>
                <IconButton type="submit" form="freelancer-search-form" title="Lancer la recherche" aria-label="Lancer la recherche" tone="primary">
                  <SearchIcon className="h-4.5 w-4.5" />
                </IconButton>
              </div>
              <form id="freelancer-search-form" className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3" onSubmit={(event) => { event.preventDefault(); refreshFreelancers(); }}>
                <div className="grid gap-2 md:col-span-2 xl:col-span-3">
                  <label className="text-sm font-medium text-slate-700">Mot-clé</label>
                  <TextInput value={search.keyword} onChange={(event) => setSearch({ ...search, keyword: event.target.value })} placeholder="Nom, ville, pays, domaine, description ou competence" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-700">Note minimale</label>
                  <SelectInput value={search.minRating} onChange={(event) => setSearch({ ...search, minRating: event.target.value })}>
                    <option value="">Toutes</option>
                    {[0, 1, 2, 3, 4, 5].map((value) => (
                      <option key={value} value={value}>
                        {value}/5
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div className="grid gap-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                    <ScaleIcon className="h-4 w-4 text-blue-600" />
                    Score minimum
                  </label>
                  <TextInput type="number" min="0" step="1" value={search.minEngagement} onChange={(event) => setSearch({ ...search, minEngagement: event.target.value })} placeholder="Ex: 10" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-700">Tarif minimum (Ar)</label>
                  <TextInput
                    type="number"
                    min="0"
                    step="1"
                    value={search.minTarif}
                    disabled={!search.tarifType}
                    onChange={(event) => setSearch({ ...search, minTarif: event.target.value })}
                    placeholder={search.tarifType ? 'Ex: 25000' : 'Choisissez un type d’abord'}
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-700">Type de tarif</label>
                  <SelectInput value={search.tarifType} onChange={(event) => setSearch({ ...search, tarifType: event.target.value, minTarif: event.target.value ? search.minTarif : '' })}>
                    <option value="">Choisir un type</option>
                    <option value="heure">Par heure</option>
                    <option value="jour">Par jour</option>
                    <option value="projet">Par projet</option>
                  </SelectInput>
                </div>
              </form>
            </Panel>

            <Panel className="p-5 shadow-sm">
              <h3 className="text-base font-semibold text-slate-900">Profils trouves</h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-2">
                {freelancers.length > 0 ? freelancers.map((freelancer) => {
                  const isFollowed = followedFreelancers.some((item) => item.id === freelancer.id);
                  return (
                    <FreelancerSearchCard
                      key={freelancer.id}
                      freelancer={freelancer}
                      currentUserId={currentUser?.id}
                      isFollowed={isFollowed}
                      handleContactFreelancer={handleContactFreelancer}
                      handleViewFreelancerProfile={handleViewFreelancerProfile}
                      handleToggleFollow={handleToggleFollow}
                    />
                  );
                }) : <EmptyState title="Aucun freelance trouve" text="La recherche n a retourne aucun profil en base pour le moment." />}
              </div>
            </Panel>
          </>
        )
      ) : (
        <>
          <Panel className="p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-slate-900">Filtres missions</h3>
              <IconButton type="submit" form="mission-search-form" title="Rechercher les missions" aria-label="Rechercher les missions" tone="primary">
                <SearchIcon className="h-4.5 w-4.5" />
              </IconButton>
            </div>
            <form id="mission-search-form" className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3" onSubmit={(event) => { event.preventDefault(); refreshMissions(); }}>
              <TextInput value={missionSearch.query} onChange={(event) => setMissionSearch({ ...missionSearch, query: event.target.value })} placeholder="Titre ou mot-cle" />
              <TextInput value={missionSearch.domain} onChange={(event) => setMissionSearch({ ...missionSearch, domain: event.target.value })} placeholder="Domaine recherche" />
              <TextInput value={missionSearch.city} onChange={(event) => setMissionSearch({ ...missionSearch, city: event.target.value })} placeholder="Ville" />
              <CountrySelect value={missionSearch.country || 'Madagascar'} onChange={(event) => setMissionSearch({ ...missionSearch, country: event.target.value })} />
              <TextInput type="date" value={missionSearch.dateFrom} onChange={(event) => setMissionSearch({ ...missionSearch, dateFrom: event.target.value })} />
              <TextInput value={missionSearch.status} onChange={(event) => setMissionSearch({ ...missionSearch, status: event.target.value })} placeholder="Statut" />
            </form>
          </Panel>

          <Panel className="p-5 shadow-sm">
            <h3 className="text-base font-semibold text-slate-900">Missions trouvees</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {missions.length > 0 ? missions.map((mission) => (
                <MissionCard
                  key={mission.id}
                  mission={mission}
                  workspaceKind={workspaceKind}
                  currentUser={currentUser}
                  handleApplyToMission={handleApplyToMission}
                />
              )) : <EmptyState title="Aucune mission trouvee" text="La recherche n a retourne aucune mission en base pour le moment." />}
            </div>
          </Panel>
        </>
      )}

    </PageSection>
  );
}
