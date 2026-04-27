import { useMemo } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ChartIcon, CheckIcon, ClockIcon, LocationIcon, MessageIcon, SparkIcon, StarIcon, TrendingIcon, UserIcon, BriefcaseIcon, BookmarkIcon } from '../../components/ui/icons.jsx';
import { resolvePhotoUrl } from '../../utils/url.js';
import { formatDate } from '../../utils/date.js';

function AvatarBadge({ name, photoUrl }) {
  const initials = useMemo(() => {
    const parts = String(name || '').trim().split(' ').filter(Boolean);
    return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('') || 'ME';
  }, [name]);

  const src = resolvePhotoUrl(photoUrl || '');

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-blue-200/80 bg-white/80 text-sm font-semibold text-blue-700 shadow-sm">
      {src ? <img src={src} alt={name || 'Avatar'} className="h-full w-full object-cover" /> : <span>{initials}</span>}
    </div>
  );
}

function MetricCard({ icon, label, value, detail, tone = 'blue' }) {
  const toneClass =
    tone === 'violet' ? 'border-violet-200/80 bg-violet-50/80 text-violet-700' :
    tone === 'rose' ? 'border-rose-200/80 bg-rose-50/80 text-rose-700' :
    tone === 'emerald' ? 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700' :
    'border-blue-200/80 bg-blue-50/80 text-blue-700';

  return (
    <Panel className={`min-w-0 overflow-hidden p-4 shadow-sm ${toneClass}`}>
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-current shadow-sm">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] opacity-80">{label}</p>
          <p className="mt-1 break-words text-2xl font-semibold text-slate-900">{value}</p>
          {detail ? <p className="mt-1 break-words text-xs text-slate-500">{detail}</p> : null}
        </div>
      </div>
    </Panel>
  );
}

function MissionMetricCard({ icon, value, detail, tone = 'blue' }) {
  const toneClass =
    tone === 'violet' ? 'border-violet-200/80 bg-violet-50/80 text-violet-700' :
    tone === 'rose' ? 'border-rose-200/80 bg-rose-50/80 text-rose-700' :
    tone === 'emerald' ? 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700' :
    'border-blue-200/80 bg-blue-50/80 text-blue-700';

  return (
    <Panel className={`min-w-0 overflow-hidden p-4 text-center shadow-sm ${toneClass}`}>
      <div className="flex min-w-0 flex-col items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-current shadow-sm">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="break-words text-2xl font-semibold text-slate-900">{value}</p>
          {detail ? <p className="mt-1 break-words text-xs text-slate-500">{detail}</p> : null}
        </div>
      </div>
    </Panel>
  );
}

function BarRow({ label, value, max }) {
  const ratio = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="grid gap-1">
      <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
        <span className="min-w-0 break-words">{label}</span>
        <span className="shrink-0 font-semibold text-slate-900">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-emerald-500" style={{ width: `${ratio}%` }} />
      </div>
    </div>
  );
}

function PersonRow({ person, label, dateKey = 'created_at' }) {
  const fullName = [person.prenom, person.nom].filter(Boolean).join(' ').trim();
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3">
      <AvatarBadge name={fullName} photoUrl={person.photo_profil_url} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">{fullName || 'Utilisateur'}</p>
        <p className="truncate text-xs text-slate-500">{person.pays || 'Madagascar'}{person.ville ? ` · ${person.ville}` : ''}</p>
      </div>
      <div className="text-left sm:ml-auto sm:text-right">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
        <p className="text-xs text-slate-600">{formatDate(person[dateKey], 'Date non definie')}</p>
      </div>
    </div>
  );
}

function ReviewRow({ review }) {
  const displayName = review.auteur_display_name || [review.auteur_prenom, review.auteur_nom].filter(Boolean).join(' ') || 'Anonyme';
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">{displayName}</p>
          <p className="mt-0.5 text-xs text-slate-500">{review.mission_titre || 'Note directe'}</p>
          {review.is_anonymous ? <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Avis anonyme</p> : null}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
          <StarIcon className="h-3.5 w-3.5" />
          {review.note}/5
        </span>
      </div>
      {review.commentaire ? <p className="mt-2 text-sm leading-6 text-slate-600">{review.commentaire}</p> : null}
    </div>
  );
}

export function FreelanceDashboardView({ currentUser, dashboard, dashboardPeriod, setDashboardPeriod, dashboardSection, setDashboardSection, onRefreshDashboard, loading }) {
  const profile = dashboard?.profile || {};
  const network = dashboard?.network || {};
  const missions = dashboard?.missions || {};
  const reviews = dashboard?.reviews || {};
  const periodLabel = dashboard?.periodLabel || '30 derniers jours';
  const totalBars = Math.max(network.followers_total || 0, network.following_total || 0, missions.total_participated || 0, reviews.total || 0, 1);
  const availabilityLabel = profile.disponibilite === 'occupe' ? 'Occupé' : 'Disponible';

  return (
    <PageSection
      eyebrow="Tableau de bord"
      title="Tableau de bord freelance"
      description="Vue synthétique de votre réseau, de vos missions et des avis reçus, filtrable par période."
    >
      <div className="grid gap-4">
        <Panel className="p-5 shadow-sm">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:items-start">
            <div className="flex min-w-0 items-start gap-4">
              <AvatarBadge name={[currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ')} photoUrl={profile.photo_profil_url || currentUser?.photo_profil_url} />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Aperçu rapide</p>
                <h3 className="mt-1 break-words text-xl font-semibold text-slate-900">{[currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ')}</h3>
                <p className="mt-1 text-sm text-slate-500">{profile.titre_professionnel || 'Profil freelance'}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/80 px-3 py-1">
                    <LocationIcon className="h-3.5 w-3.5 text-blue-600" />
                    <span className="break-words">{currentUser?.location?.ville || 'Ville privée'}</span>
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-violet-50/80 px-3 py-1">
                    <SparkIcon className="h-3.5 w-3.5 text-violet-600" />
                    <span className="break-words">{profile.disponibilite ? availabilityLabel : 'Disponibilité non renseignée'}</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-700">Période d'analyse</label>
                <SelectInput value={dashboardPeriod} onChange={(event) => {
                  const value = event.target.value;
                  setDashboardPeriod(value);
                  onRefreshDashboard?.(value);
                }}>
                  <option value="day">Journalier</option>
                  <option value="week">Hebdomadaire</option>
                  <option value="month">Mensuel</option>
                  <option value="quarter">Trimestriel</option>
                </SelectInput>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-700">Vue du tableau de bord</label>
                <SelectInput value={dashboardSection} onChange={(event) => setDashboardSection(event.target.value)}>
                  <option value="overview">Aperçu</option>
                  <option value="network">Réseau</option>
                  <option value="missions">Missions</option>
                  <option value="reviews">Avis</option>
                </SelectInput>
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500">
            <ClockIcon className="h-4 w-4 shrink-0" />
            <span className="break-words">Analyse sur {periodLabel}</span>
          </div>
        </Panel>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard icon={<UserIcon className="h-5 w-5" />} label="Abonnés" value={network.followers_total || 0} detail={`${dashboard?.periodMetrics?.followers_gained || 0} nouveaux sur la période`} tone="blue" />
          <MetricCard icon={<BookmarkIcon className="h-5 w-5" />} label="Suivis" value={network.following_total || 0} detail={`${dashboard?.periodMetrics?.following_added || 0} ajoutés sur la période`} tone="violet" />
          <MetricCard icon={<BriefcaseIcon className="h-5 w-5" />} label="Missions effectuées" value={missions.completed_total || 0} detail={`${missions.completed_period || 0} terminées sur la période`} tone="rose" />
          <MetricCard icon={<StarIcon className="h-5 w-5" />} label="Note moyenne" value={`${Number(reviews.average || 0).toFixed(1)}/5`} detail={`${reviews.total || 0} avis sur le profil`} tone="emerald" />
        </div>

        {dashboardSection === 'overview' ? (
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel className="p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">Vue rapide</h3>
                <ChartIcon className="h-5 w-5 shrink-0 text-blue-600" />
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <MetricCard icon={<TrendingIcon className="h-5 w-5" />} label="Ratio followers/suivis" value={network.follower_ratio || 0} detail="Mesure l'attractivite du profil" />
                <MetricCard
                  icon={<SparkIcon className="h-5 w-5" />}
                  label="Score"
                  value={network.engagement_score || 0}
                  detail="Score global du profil"
                  tone="violet"
                />
              </div>
              <div className="mt-5 grid gap-3">
                <BarRow label="Abonnés" value={network.followers_total || 0} max={totalBars} />
                <BarRow label="Suivis" value={network.following_total || 0} max={totalBars} />
                <BarRow label="Missions" value={missions.completed_total || 0} max={totalBars} />
                <BarRow label="Avis" value={reviews.total || 0} max={totalBars} />
              </div>
            </Panel>
            <Panel className="p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">Derniers indicateurs</h3>
                <MessageIcon className="h-5 w-5 shrink-0 text-blue-600" />
              </div>
              <div className="mt-4 grid gap-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  <p className="font-semibold text-slate-900">Derniers followers</p>
                  <div className="mt-3 grid gap-2">
                    {network.recent_followers?.length > 0 ? network.recent_followers.map((person) => (
                      <PersonRow key={`follower-${person.id}-${person.created_at}`} person={person} label="Follower" />
                    )) : <EmptyState title="Aucun follower" text="Aucun nouveau follower sur cette période." />}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  <p className="font-semibold text-slate-900">Derniers suivis</p>
                  <div className="mt-3 grid gap-2">
                    {network.recent_following?.length > 0 ? network.recent_following.map((person) => (
                      <PersonRow key={`following-${person.id}-${person.created_at}`} person={person} label="Suivi" />
                    )) : <EmptyState title="Aucun suivi" text="Aucune action de suivi sur cette période." />}
                  </div>
                </div>
              </div>
            </Panel>
          </div>
        ) : null}

        {dashboardSection === 'network' ? (
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel className="p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">Analyse du reseau</h3>
                <TrendingIcon className="h-5 w-5 shrink-0 text-violet-600" />
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <MetricCard icon={<UserIcon className="h-5 w-5" />} label="Abonnés récents" value={dashboard?.periodMetrics?.followers_gained || 0} detail="Nouveaux abonnés sur la période" />
                <MetricCard icon={<BookmarkIcon className="h-5 w-5" />} label="Suivis récents" value={dashboard?.periodMetrics?.following_added || 0} detail="Nouveaux suivis sur la période" tone="violet" />
              </div>
              <div className="mt-5 grid gap-3">
                <p className="text-sm font-semibold text-slate-900">Sources géographiques des followers</p>
                {(network.follower_sources || []).length > 0 ? network.follower_sources.map((row) => (
                  <BarRow key={row.label} label={row.label} value={row.total} max={Math.max(...(network.follower_sources || []).map((item) => item.total), 1)} />
                )) : <EmptyState title="Aucune source" text="Les followers apparaitront ici avec leur ville de provenance." />}
              </div>
            </Panel>
            <Panel className="p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">Indice relationnel</h3>
                <SparkIcon className="h-5 w-5 shrink-0 text-blue-600" />
              </div>
              <div className="mt-4 grid gap-3">
                <MetricCard
                  icon={<ChartIcon className="h-5 w-5" />}
                  label="Score"
                  value={network.engagement_score || 0}
                  detail="Même score que sur vos cartes de profil"
                  tone="emerald"
                />
                <MetricCard icon={<TrendingIcon className="h-5 w-5" />} label="Ratio followers/suivis" value={network.follower_ratio || 0} detail="Plus le ratio est haut, plus le profil attire" tone="rose" />
              </div>
            </Panel>
          </div>
        ) : null}

        {dashboardSection === 'missions' ? (
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel className="p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">Statistiques missions</h3>
                <BriefcaseIcon className="h-5 w-5 shrink-0 text-rose-600" />
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                <MissionMetricCard icon={<BriefcaseIcon className="h-5 w-5" />} value={missions.total_participated || 0} detail="Missions actives ou vous participez" tone="rose" />
                <MissionMetricCard icon={<CheckIcon className="h-5 w-5" />} value={missions.completed_total || 0} detail="Missions terminées au total" tone="emerald" />
                <MissionMetricCard icon={<ClockIcon className="h-5 w-5" />} value={missions.ongoing_total || 0} detail="Missions en cours actuellement" tone="blue" />
              </div>
              <div className="mt-5 grid gap-3">
                <p className="text-sm font-semibold text-slate-900">Dernières missions terminées</p>
                {(missions.recent_completed || []).length > 0 ? missions.recent_completed.map((mission) => (
                  <div key={mission.id} className="flex min-w-0 flex-col gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{mission.titre}</p>
                      <p className="text-xs text-slate-500">{mission.statut}</p>
                    </div>
                    <p className="text-xs text-slate-500">{formatDate(mission.updated_at, 'Date non definie')}</p>
                  </div>
                )) : <EmptyState title="Aucune mission terminée" text="Les missions terminées apparaîtront ici." />}
              </div>
            </Panel>
            <Panel className="p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">Progression</h3>
                <SparkIcon className="h-5 w-5 shrink-0 text-violet-600" />
              </div>
              <div className="mt-4 grid gap-3">
                <BarRow label="Missions terminees" value={missions.completed_total || 0} max={Math.max(missions.total_participated || 0, 1)} />
                <BarRow label="Missions en cours" value={missions.ongoing_total || 0} max={Math.max(missions.total_participated || 0, 1)} />
                <BarRow label="Missions sur la période" value={missions.completed_period || 0} max={Math.max(missions.total_participated || 0, 1)} />
              </div>
            </Panel>
          </div>
        ) : null}

        {dashboardSection === 'reviews' ? (
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel className="p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">Avis sur le profil</h3>
                <StarIcon className="h-5 w-5 shrink-0 text-amber-500" />
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <MetricCard icon={<StarIcon className="h-5 w-5" />} label="Note moyenne" value={`${Number(reviews.average || 0).toFixed(1)}/5`} detail={`${reviews.total || 0} avis recus`} tone="emerald" />
                <MetricCard icon={<MessageIcon className="h-5 w-5" />} label="Avis directs" value={reviews.total || 0} detail="Avis sans lien de mission" tone="blue" />
              </div>
              <div className="mt-5 grid gap-3">
                {[5, 4, 3, 2, 1].map((rating) => (
                  <BarRow key={rating} label={`${rating} ?toiles`} value={reviews.distribution?.[rating] || 0} max={Math.max(reviews.total || 0, 1)} />
                ))}
              </div>
            </Panel>
            <Panel className="p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">Derniers avis</h3>
                <BookmarkIcon className="h-5 w-5 shrink-0 text-violet-600" />
              </div>
              <div className="mt-4 grid gap-3">
                {(reviews.recent || []).length > 0 ? reviews.recent.map((review) => (
                  <ReviewRow key={review.id} review={review} />
                )) : <EmptyState title="Aucun avis" text="Les avis recus sur votre profil apparaitront ici." />}
              </div>
            </Panel>
          </div>
        ) : null}
      </div>
    </PageSection>
  );
}
