import { useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { TextArea } from '../../components/ui/TextArea.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { BookmarkIcon, BriefcaseIcon, CheckIcon, LocationIcon, MessageIcon, ScrollIcon, SearchIcon, SendIcon, SparkIcon, StarIcon, SwordIcon } from '../../components/ui/icons.jsx';
import { formatDate, formatDateRange } from '../../utils/date.js';

function FollowBadge({ isFollowed }) {
  return (
    <span className={isFollowed ? 'inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700' : 'inline-flex items-center gap-2 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700'}>
      <BookmarkIcon className="h-3.5 w-3.5" />
      {isFollowed ? 'Profil suivi' : 'Profil non suivi'}
    </span>
  );
}

function ProfileActions({ freelancer, isFollowed, handleContactFreelancer, handleToggleFollow }) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <button
        type="button"
        title="Envoyer un message"
        aria-label="Envoyer un message"
        onClick={() => handleContactFreelancer(freelancer.id, freelancer.prenom || freelancer.nom)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700"
      >
        <MessageIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        title={isFollowed ? 'Retirer du suivi' : 'Ajouter au suivi'}
        aria-label={isFollowed ? 'Retirer du suivi' : 'Ajouter au suivi'}
        onClick={() => handleToggleFollow(freelancer)}
        className={isFollowed ? 'flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 ring-2 ring-emerald-200 transition hover:bg-emerald-200' : 'flex h-11 w-11 items-center justify-center rounded-full bg-rose-100 text-rose-700 transition hover:bg-rose-200'}
      >
        <BookmarkIcon className="h-5 w-5" />
      </button>
    </div>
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

export function DirectoryView({ freelancers, missions, currentUser, workspaceKind, search, setSearch, missionSearch, setMissionSearch, refreshFreelancers, refreshMissions, handleContactFreelancer, handleApplyToMission, focusedFreelancer, selectedFreelancerReviews, reviewForm, setReviewForm, existingFocusedReview, handleSaveReview, followedFreelancers, handleToggleFollow }) {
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
            <SelectInput
              value={searchMode}
              onChange={(event) => setSearchMode(event.target.value)}
            >
              <option value="freelancers">Recherche de freelances</option>
              <option value="missions">Recherche de missions</option>
            </SelectInput>
          </div>
        </div>
      </Panel>

      {searchMode === 'freelancers' ? (
        <>
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
            <Panel className="p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">Filtres freelances</h3>
                <IconButton type="submit" form="freelancer-search-form" title="Lancer la recherche" aria-label="Lancer la recherche" tone="primary">
                  <SearchIcon className="h-4.5 w-4.5" />
                </IconButton>
              </div>
              <form id="freelancer-search-form" className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3" onSubmit={(event) => { event.preventDefault(); refreshFreelancers(); }}>
                <TextInput value={search.query} onChange={(event) => setSearch({ ...search, query: event.target.value })} placeholder="Nom, competence ou mot-cle" />
                <TextInput value={search.domain} onChange={(event) => setSearch({ ...search, domain: event.target.value })} placeholder="Domaine recherche" />
                <TextInput value={search.city} onChange={(event) => setSearch({ ...search, city: event.target.value })} placeholder="Ville" />
                <TextInput value={search.country} onChange={(event) => setSearch({ ...search, country: event.target.value })} placeholder="Pays" />
                <TextInput value={search.minRating} onChange={(event) => setSearch({ ...search, minRating: event.target.value })} placeholder="Note minimale" />
              </form>
            </Panel>

            <Panel className="p-5 shadow-sm">
              <h3 className="text-base font-semibold text-slate-900">Profil selectionne</h3>
              {focusedFreelancer ? (
                <div className="mt-4 grid gap-4 text-sm text-slate-600">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h4 className="break-words text-lg font-semibold text-slate-900">{formatUserName(focusedFreelancer)}</h4>
                      <p className="mt-1 text-slate-500">{focusedFreelancer.freelanceProfile?.titre_professionnel || focusedFreelancer.titre_professionnel}</p>
                    </div>
                    <FollowBadge isFollowed={followedFreelancers.some((item) => item.id === focusedFreelancer.id)} />
                  </div>

                  <p>{focusedFreelancer.freelanceProfile?.description || focusedFreelancer.description}</p>
                  <div className="grid gap-2">
                    <p><span className="font-medium text-slate-900">Ville :</span> {focusedFreelancer.location?.ville || 'Privee'}</p>
                    <p><span className="font-medium text-slate-900">Pays :</span> {focusedFreelancer.location?.pays || 'Madagascar'}</p>
                    <p><span className="font-medium text-slate-900">Domaines :</span> {(focusedFreelancer.freelanceProfile?.domaines || focusedFreelancer.domaines || []).join(', ')}</p>
                    <p><span className="font-medium text-slate-900">Competences :</span> {(focusedFreelancer.freelanceProfile?.competences || focusedFreelancer.competences || []).join(', ')}</p>
                    <p><span className="font-medium text-slate-900">Note moyenne :</span> {focusedFreelancer.freelanceProfile?.note_moyenne || focusedFreelancer.note_moyenne || 0} / 5</p>
                  </div>

                  <ProfileActions
                    freelancer={focusedFreelancer}
                    isFollowed={followedFreelancers.some((item) => item.id === focusedFreelancer.id)}
                    handleContactFreelancer={handleContactFreelancer}
                    handleToggleFollow={handleToggleFollow}
                  />

                  <div className="rounded-[24px] border border-slate-200 bg-[linear-gradient(135deg,rgba(59,130,246,0.05),rgba(255,255,255,0.96),rgba(16,185,129,0.07))] p-4">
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
                      <PrimaryButton type="submit" className="w-fit">{existingFocusedReview ? 'Modifier la note' : 'Enregistrer la note'}</PrimaryButton>
                    </form>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h5 className="text-sm font-semibold text-slate-900">Avis recents</h5>
                    <div className="mt-3 grid gap-3">
                      {selectedFreelancerReviews.length > 0 ? selectedFreelancerReviews.slice(0, 3).map((review) => (
                        <div key={review.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-medium text-slate-900">{formatUserName({ prenom: review.auteur_prenom, nom: review.auteur_nom })}</p>
                            <p className="text-sm font-semibold text-amber-500">{review.note}/5</p>
                          </div>
                          {review.commentaire ? <p className="mt-2 text-sm text-slate-600">{review.commentaire}</p> : null}
                        </div>
                      )) : <EmptyState title="Aucun avis" text="Aucune note n a encore ete enregistree pour ce profil." />}
                    </div>
                  </div>
                </div>
              ) : (
                <EmptyState title="Aucun profil selectionne" text="Choisissez un profil pour voir ses details, son statut de suivi et ses avis." />
              )}
            </Panel>
          </div>

          <Panel className="p-5 shadow-sm">
            <h3 className="text-base font-semibold text-slate-900">Profils trouves</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {freelancers.length > 0 ? freelancers.map((freelancer) => {
                const isFollowed = followedFreelancers.some((item) => item.id === freelancer.id);
                const domainsPreview = (freelancer.domaines || []).slice(0, 2).join(', ');
                const skillsPreview = (freelancer.competences || []).slice(0, 3).join(', ');
                return (
                  <Panel key={freelancer.id} className="border-blue-300/90 bg-[linear-gradient(145deg,rgba(219,234,254,0.85),rgba(255,255,255,0.98))] p-5 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/75 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-blue-700">
                          <SparkIcon className="h-3.5 w-3.5" />
                          Freelance
                        </div>
                        <h4 className="break-words text-lg font-semibold text-slate-900">{formatUserName(freelancer)}</h4>
                        <p className="mt-1 text-sm text-slate-500">{freelancer.titre_professionnel}</p>
                      </div>
                      <FollowBadge isFollowed={isFollowed} />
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
                    <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                      <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3 py-1 text-blue-700">
                        <StarIcon className="h-3.5 w-3.5" />
                        {freelancer.note_moyenne || 0}/5
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3 py-1 text-blue-700">
                        <LocationIcon className="h-3.5 w-3.5" />
                        {freelancer.location.ville || 'Privee'}
                      </span>
                    </div>
                    <div className="mt-4 rounded-2xl border border-white/70 bg-white/65 p-4 text-sm text-slate-700">
                      <p><span className="font-semibold text-slate-900">Domaines :</span> {freelancer.domaines.join(', ')}</p>
                      <p className="mt-1"><span className="font-semibold text-slate-900">Competences :</span> {freelancer.competences.join(', ')}</p>
                      <p className="mt-1"><span className="font-semibold text-slate-900">Pays :</span> {freelancer.location.pays || 'Madagascar'}</p>
                    </div>
                    <ProfileActions
                      freelancer={freelancer}
                      isFollowed={isFollowed}
                      handleContactFreelancer={handleContactFreelancer}
                      handleToggleFollow={handleToggleFollow}
                    />
                  </Panel>
                );
              }) : <EmptyState title="Aucun freelance trouve" text="La recherche n a retourne aucun profil en base pour le moment." />}
            </div>
          </Panel>
        </>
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
              <TextInput value={missionSearch.country} onChange={(event) => setMissionSearch({ ...missionSearch, country: event.target.value })} placeholder="Pays" />
              <TextInput type="date" value={missionSearch.dateFrom} onChange={(event) => setMissionSearch({ ...missionSearch, dateFrom: event.target.value })} />
              <TextInput value={missionSearch.status} onChange={(event) => setMissionSearch({ ...missionSearch, status: event.target.value })} placeholder="Statut" />
            </form>
          </Panel>

          <Panel className="p-5 shadow-sm">
            <h3 className="text-base font-semibold text-slate-900">Missions trouvees</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {missions.length > 0 ? missions.map((mission) => (
                <div key={mission.id} className="relative overflow-hidden rounded-[24px] border border-rose-300/90 bg-[linear-gradient(145deg,rgba(255,241,242,0.96),rgba(255,255,255,0.98))] p-5 shadow-sm">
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
                        {workspaceKind === 'freelance' &&
                        mission.statut === 'ouverte' &&
                        Number(mission.owner?.id) !== Number(currentUser?.id) &&
                        !(mission.participants || []).some((participant) => Number(participant.id) === Number(currentUser?.id)) ? (
                          <IconButton
                            type="button"
                            title="Candidater"
                            aria-label="Candidater"
                            tone="primary"
                            onClick={async (event) => {
                              event.stopPropagation();
                              await handleApplyToMission?.(mission.id);
                            }}
                          >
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
                        {mission.domaine || 'Non renseigne'}
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full border border-rose-200/80 bg-white/80 px-3 py-1 text-rose-700">
                        <LocationIcon className="h-3.5 w-3.5" />
                        {mission.ville || mission.pays || 'Madagascar'}
                      </span>
                    </div>
                    <div className="mt-4 rounded-2xl border border-white/70 bg-white/65 p-4 text-sm text-slate-700">
                      <p><span className="font-semibold text-slate-900">Date de publication :</span> {formatDate(mission.date_publication, 'Date non definie')}</p>
                      <p className="mt-1"><span className="font-semibold text-slate-900">Date limite :</span> {formatDate(mission.date_fin_prevue, 'A definir')}</p>
                      <p className="mt-1"><span className="font-semibold text-slate-900">Periode :</span> {formatDateRange(mission.date_debut_prevue, mission.date_fin_prevue)}</p>
                    </div>
                  </div>
                </div>
              )) : <EmptyState title="Aucune mission trouvee" text="La recherche n a retourne aucune mission en base pour le moment." />}
            </div>
          </Panel>
        </>
      )}
    </PageSection>
  );
}
