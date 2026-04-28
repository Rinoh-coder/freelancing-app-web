import { useMemo } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import {
  ChartIcon, CheckIcon, ClockIcon, LocationIcon, MessageIcon,
  SparkIcon, StarIcon, TrendingIcon, UserIcon, BriefcaseIcon, BookmarkIcon,
} from '../../components/ui/icons.jsx';
import { resolvePhotoUrl } from '../../utils/url.js';
import { formatDate } from '../../utils/date.js';

/* ─── AvatarBadge ───────────────────────────────────────────── */

function AvatarBadge({ name, photoUrl, size = 'md' }) {
  const initials = useMemo(() => {
    const parts = String(name || '').trim().split(' ').filter(Boolean);
    return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || 'ME';
  }, [name]);

  const src = resolvePhotoUrl(photoUrl || '');
  const sizeClass = size === 'lg'
    ? 'h-16 w-16 rounded-2xl text-base'
    : 'h-11 w-11 rounded-xl text-sm';

  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden border border-blue-100 bg-blue-50 font-semibold text-blue-700 ring-2 ring-white shadow-sm ${sizeClass}`}>
      {src
        ? <img src={src} alt={name || 'Avatar'} className="h-full w-full object-cover" />
        : <span>{initials}</span>
      }
    </div>
  );
}

/* ─── MetricCard ────────────────────────────────────────────── */

function MetricCard({ icon, label, value, detail, tone = 'blue' }) {
  const toneConfig = {
    blue:    { bg: 'bg-blue-50',    text: 'text-blue-600',    ring: 'ring-blue-100'    },
    violet:  { bg: 'bg-violet-50',  text: 'text-violet-600',  ring: 'ring-violet-100'  },
    rose:    { bg: 'bg-rose-50',    text: 'text-rose-600',    ring: 'ring-rose-100'    },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', ring: 'ring-emerald-100' },
    amber:   { bg: 'bg-amber-50',   text: 'text-amber-600',   ring: 'ring-amber-100'   },
  }[tone] || { bg: 'bg-blue-50', text: 'text-blue-600', ring: 'ring-blue-100' };

  return (
    <Panel className="group min-w-0 overflow-hidden p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex min-w-0 items-start gap-3.5">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 transition-all duration-200 group-hover:scale-110 ${toneConfig.bg} ${toneConfig.text} ${toneConfig.ring}`}>
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
          <p className="mt-1 break-all text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          {detail && <p className="mt-1 break-words text-[12px] leading-4 text-slate-500">{detail}</p>}
        </div>
      </div>
    </Panel>
  );
}

/* ─── MissionMetricCard ─────────────────────────────────────── */

function MissionMetricCard({ icon, value, detail, tone = 'blue' }) {
  const toneConfig = {
    blue:    { bg: 'bg-blue-50',    text: 'text-blue-600',    ring: 'ring-blue-100'    },
    violet:  { bg: 'bg-violet-50',  text: 'text-violet-600',  ring: 'ring-violet-100'  },
    rose:    { bg: 'bg-rose-50',    text: 'text-rose-600',    ring: 'ring-rose-100'    },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', ring: 'ring-emerald-100' },
  }[tone] || { bg: 'bg-blue-50', text: 'text-blue-600', ring: 'ring-blue-100' };

  return (
    <Panel className="group min-w-0 overflow-hidden p-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex flex-col items-center gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 transition-all duration-200 group-hover:scale-110 ${toneConfig.bg} ${toneConfig.text} ${toneConfig.ring}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="break-all text-3xl font-bold tracking-tight text-slate-900">{value}</p>
          {detail && <p className="mt-1.5 break-words text-[12px] leading-4 text-slate-500">{detail}</p>}
        </div>
      </div>
    </Panel>
  );
}

/* ─── BarRow ────────────────────────────────────────────────── */

function BarRow({ label, value, max, tone = 'slate' }) {
  const ratio = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const barColor =
    tone === 'blue'    ? 'bg-blue-500'    :
    tone === 'emerald' ? 'bg-emerald-500' :
    tone === 'violet'  ? 'bg-violet-500'  :
    tone === 'rose'    ? 'bg-rose-500'    :
    tone === 'amber'   ? 'bg-amber-500'   :
    'bg-slate-800';

  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between gap-2 text-[12px]">
        <span className="min-w-0 break-words text-slate-600">{label}</span>
        <span className="shrink-0 font-bold tabular-nums text-slate-900">{value}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${barColor}`}
          style={{ width: `${ratio}%` }}
        />
      </div>
    </div>
  );
}

/* ─── SectionHeader ─────────────────────────────────────────── */

function SectionHeader({ title, icon, iconColor = 'text-blue-500' }) {
  return (
    <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
      <span className={`shrink-0 ${iconColor}`}>{icon}</span>
      <h3 className="text-[15px] font-bold tracking-tight text-slate-900">{title}</h3>
    </div>
  );
}

/* ─── PersonRow ─────────────────────────────────────────────── */

function PersonRow({ person, label, dateKey = 'created_at' }) {
  const fullName = [person.prenom, person.nom].filter(Boolean).join(' ').trim();
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 transition-all duration-150 hover:border-slate-200 hover:shadow-sm">
      <AvatarBadge name={fullName} photoUrl={person.photo_profil_url} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold text-slate-900">{fullName || 'Utilisateur'}</p>
        <p className="truncate text-[11px] text-slate-400">{person.pays || 'Madagascar'}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
        <p className="text-[11px] text-slate-500">{formatDate(person[dateKey], '—')}</p>
      </div>
    </div>
  );
}

/* ─── ReviewRow ─────────────────────────────────────────────── */

function ReviewRow({ review }) {
  const displayName =
    review.auteur_display_name ||
    [review.auteur_prenom, review.auteur_nom].filter(Boolean).join(' ') ||
    'Anonyme';

  const stars = Math.round(Number(review.note || 0));

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 transition-all duration-150 hover:border-slate-200 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-bold text-slate-900">{displayName}</p>
          <p className="mt-0.5 text-[12px] text-slate-400">{review.mission_titre || 'Note directe'}</p>
          {review.is_anonymous && (
            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Avis anonyme
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[12px] font-bold text-amber-700">
            <StarIcon className="h-3 w-3" />
            {review.note}/5
          </span>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <StarIcon
                key={n}
                className={`h-2.5 w-2.5 ${n <= stars ? 'text-amber-400' : 'text-slate-200'}`}
              />
            ))}
          </div>
        </div>
      </div>
      {review.commentaire && (
        <p className="mt-3 border-t border-slate-50 pt-3 text-[13px] leading-relaxed text-slate-600">
          {review.commentaire}
        </p>
      )}
    </div>
  );
}

/* ─── MissionRow ────────────────────────────────────────────── */

function MissionRow({ mission }) {
  const statusConfig = {
    terminee:  { label: 'Terminée',  class: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    en_cours:  { label: 'En cours',  class: 'bg-blue-50   text-blue-700   border-blue-100'   },
    ouverte:   { label: 'Ouverte',   class: 'bg-violet-50 text-violet-700 border-violet-100' },
  };
  const status = statusConfig[mission.statut] || { label: mission.statut, class: 'bg-slate-50 text-slate-600 border-slate-200' };

  return (
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white p-3 transition-all duration-150 hover:border-slate-200 hover:shadow-sm sm:flex-nowrap">
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-bold text-slate-900">{mission.titre}</p>
        <p className="mt-0.5 text-[11px] text-slate-400">{formatDate(mission.updated_at, '—')}</p>
      </div>
      <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${status.class}`}>
        {status.label}
      </span>
    </div>
  );
}

/* ─── FreelanceDashboardView ────────────────────────────────── */

export function FreelanceDashboardView({
  currentUser, dashboard, dashboardPeriod, setDashboardPeriod,
  dashboardSection, setDashboardSection, onRefreshDashboard, loading,
}) {
  const profile  = dashboard?.profile  || {};
  const network  = dashboard?.network  || {};
  const missions = dashboard?.missions || {};
  const reviews  = dashboard?.reviews  || {};

  const totalBars = Math.max(
    network.followers_total   || 0,
    network.following_total   || 0,
    missions.total_participated || 0,
    reviews.total             || 0,
    1,
  );

  const availabilityLabel = profile.disponibilite === 'occupe' ? 'Occupé' : 'Disponible';
  const fullName = [currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ');

  return (
    <PageSection
      eyebrow="Tableau de bord"
      title="Tableau de bord"
      description="Vue synthétique de votre réseau, missions et avis."
    >
      <div className="grid gap-4">

        {/* ── Profile + Filtres ── */}
        <Panel className="overflow-hidden p-0">
          {/* Accent bar */}
          <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-violet-500 to-fuchsia-500" />

          <div className="p-5">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start">
              {/* Identité */}
              <div className="flex min-w-0 items-start gap-4">
                <AvatarBadge
                  name={fullName}
                  photoUrl={profile.photo_profil_url || currentUser?.photo_profil_url}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Mon profil
                  </p>
                  <h3 className="mt-1 break-words text-xl font-bold tracking-tight text-slate-900">
                    {fullName || 'Freelance'}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-slate-500">
                    {profile.titre_professionnel || 'Profil freelance'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[12px] font-semibold text-blue-700">
                      <LocationIcon className="h-3 w-3" />
                      {currentUser?.location?.pays || 'Madagascar'}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold ${
                      profile.disponibilite === 'occupe'
                        ? 'border-rose-100 bg-rose-50 text-rose-700'
                        : 'border-emerald-100 bg-emerald-50 text-emerald-700'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        profile.disponibilite === 'occupe' ? 'bg-rose-500' : 'bg-emerald-500'
                      }`} />
                      {profile.disponibilite ? availabilityLabel : 'Disponibilité non renseignée'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Filtres */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <div className="grid gap-1.5">
                  <label className="text-[12px] font-semibold text-slate-600">Période d'analyse</label>
                  <SelectInput
                    value={dashboardPeriod}
                    onChange={(e) => {
                      setDashboardPeriod(e.target.value);
                      onRefreshDashboard?.(e.target.value);
                    }}
                  >
                    <option value="day">Journalier</option>
                    <option value="week">Hebdomadaire</option>
                    <option value="month">Mensuel</option>
                    <option value="quarter">Trimestriel</option>
                  </SelectInput>
                </div>
                <div className="grid gap-1.5">
                  <label className="text-[12px] font-semibold text-slate-600">Vue</label>
                  <SelectInput
                    value={dashboardSection}
                    onChange={(e) => setDashboardSection(e.target.value)}
                  >
                    <option value="overview">Aperçu</option>
                    <option value="network">Réseau</option>
                    <option value="missions">Missions</option>
                    <option value="reviews">Avis</option>
                  </SelectInput>
                </div>
              </div>
            </div>
          </div>
        </Panel>

        {/* ── KPI strip ── */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <MetricCard
            icon={<UserIcon className="h-4.5 w-4.5" />}
            label="Abonnés"
            value={network.followers_total || 0}
            detail={`+${dashboard?.periodMetrics?.followers_gained || 0} sur la période`}
            tone="blue"
          />
          <MetricCard
            icon={<BookmarkIcon className="h-4.5 w-4.5" />}
            label="Suivis"
            value={network.following_total || 0}
            detail={`+${dashboard?.periodMetrics?.following_added || 0} sur la période`}
            tone="violet"
          />
          <MetricCard
            icon={<BriefcaseIcon className="h-4.5 w-4.5" />}
            label="Missions"
            value={missions.completed_total || 0}
            detail={`${missions.completed_period || 0} sur la période`}
            tone="rose"
          />
          <MetricCard
            icon={<StarIcon className="h-4.5 w-4.5" />}
            label="Note moyenne"
            value={`${Number(reviews.average || 0).toFixed(1)}/5`}
            detail={`${reviews.total || 0} avis reçus`}
            tone="emerald"
          />
        </div>

        {/* ── OVERVIEW ── */}
        {dashboardSection === 'overview' && (
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel className="p-5">
              <SectionHeader
                title="Vue rapide"
                icon={<ChartIcon className="h-4.5 w-4.5" />}
                iconColor="text-blue-500"
              />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <MetricCard
                  icon={<TrendingIcon className="h-4.5 w-4.5" />}
                  label="Ratio"
                  value={network.follower_ratio || 0}
                  detail="Attractivité du profil"
                />
                <MetricCard
                  icon={<SparkIcon className="h-4.5 w-4.5" />}
                  label="Score"
                  value={network.engagement_score || 0}
                  detail="Score global"
                  tone="violet"
                />
              </div>
              <div className="mt-5 grid gap-3">
                <BarRow label="Abonnés"  value={network.followers_total   || 0} max={totalBars} tone="blue"    />
                <BarRow label="Suivis"   value={network.following_total   || 0} max={totalBars} tone="violet"  />
                <BarRow label="Missions" value={missions.completed_total  || 0} max={totalBars} tone="rose"    />
                <BarRow label="Avis"     value={reviews.total             || 0} max={totalBars} tone="amber"   />
              </div>
            </Panel>

            <Panel className="p-5">
              <SectionHeader
                title="Derniers indicateurs"
                icon={<UserIcon className="h-4.5 w-4.5" />}
                iconColor="text-violet-500"
              />
              <div className="mt-4 grid gap-4">
                <div>
                  <p className="mb-2.5 text-[12px] font-bold uppercase tracking-widest text-slate-400">
                    Derniers followers
                  </p>
                  <div className="grid gap-2">
                    {(network.recent_followers || []).length > 0
                      ? network.recent_followers.map((person) => (
                          <PersonRow key={`follower-${person.id}`} person={person} label="Follower" />
                        ))
                      : <EmptyState title="Aucun follower" text="Aucun nouveau follower sur cette période." />
                    }
                  </div>
                </div>
                <div>
                  <p className="mb-2.5 text-[12px] font-bold uppercase tracking-widest text-slate-400">
                    Derniers suivis
                  </p>
                  <div className="grid gap-2">
                    {(network.recent_following || []).length > 0
                      ? network.recent_following.map((person) => (
                          <PersonRow key={`following-${person.id}`} person={person} label="Suivi" />
                        ))
                      : <EmptyState title="Aucun suivi" text="Aucune action de suivi sur cette période." />
                    }
                  </div>
                </div>
              </div>
            </Panel>
          </div>
        )}

        {/* ── NETWORK ── */}
        {dashboardSection === 'network' && (
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel className="p-5">
              <SectionHeader
                title="Analyse du réseau"
                icon={<TrendingIcon className="h-4.5 w-4.5" />}
                iconColor="text-violet-500"
              />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <MetricCard
                  icon={<UserIcon className="h-4.5 w-4.5" />}
                  label="Abonnés récents"
                  value={dashboard?.periodMetrics?.followers_gained || 0}
                  detail="Sur la période"
                />
                <MetricCard
                  icon={<BookmarkIcon className="h-4.5 w-4.5" />}
                  label="Suivis récents"
                  value={dashboard?.periodMetrics?.following_added || 0}
                  detail="Sur la période"
                  tone="violet"
                />
              </div>
              <div className="mt-5 grid gap-3">
                <p className="text-[12px] font-bold uppercase tracking-widest text-slate-400">
                  Sources géographiques
                </p>
                {(network.follower_sources || []).length > 0
                  ? network.follower_sources.map((row) => (
                      <BarRow
                        key={row.label}
                        label={row.label}
                        value={row.total}
                        max={Math.max(...(network.follower_sources || []).map((s) => s.total), 1)}
                        tone="blue"
                      />
                    ))
                  : <EmptyState title="Aucune source" text="Les origines des followers apparaîtront ici." />
                }
              </div>
            </Panel>

            <Panel className="p-5">
              <SectionHeader
                title="Indice relationnel"
                icon={<SparkIcon className="h-4.5 w-4.5" />}
                iconColor="text-blue-500"
              />
              <div className="mt-4 grid gap-3">
                <MetricCard
                  icon={<ChartIcon className="h-4.5 w-4.5" />}
                  label="Score d'engagement"
                  value={network.engagement_score || 0}
                  detail="Score global affiché sur votre profil"
                  tone="emerald"
                />
                <MetricCard
                  icon={<TrendingIcon className="h-4.5 w-4.5" />}
                  label="Ratio followers/suivis"
                  value={network.follower_ratio || 0}
                  detail="Plus le ratio est élevé, plus le profil attire"
                  tone="rose"
                />
              </div>
            </Panel>
          </div>
        )}

        {/* ── MISSIONS ── */}
        {dashboardSection === 'missions' && (
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel className="p-5">
              <SectionHeader
                title="Statistiques missions"
                icon={<BriefcaseIcon className="h-4.5 w-4.5" />}
                iconColor="text-rose-500"
              />
              <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
                <MissionMetricCard
                  icon={<BriefcaseIcon className="h-4.5 w-4.5" />}
                  value={missions.total_participated || 0}
                  detail="Participées"
                  tone="rose"
                />
                <MissionMetricCard
                  icon={<CheckIcon className="h-4.5 w-4.5" />}
                  value={missions.completed_total || 0}
                  detail="Terminées"
                  tone="emerald"
                />
                <MissionMetricCard
                  icon={<ClockIcon className="h-4.5 w-4.5" />}
                  value={missions.ongoing_total || 0}
                  detail="En cours"
                  tone="blue"
                />
              </div>
              <div className="mt-5 grid gap-2.5">
                <p className="text-[12px] font-bold uppercase tracking-widest text-slate-400">
                  Dernières missions terminées
                </p>
                {(missions.recent_completed || []).length > 0
                  ? missions.recent_completed.map((mission) => (
                      <MissionRow key={mission.id} mission={mission} />
                    ))
                  : <EmptyState title="Aucune mission terminée" text="Les missions terminées apparaîtront ici." />
                }
              </div>
            </Panel>

            <Panel className="p-5">
              <SectionHeader
                title="Progression"
                icon={<SparkIcon className="h-4.5 w-4.5" />}
                iconColor="text-violet-500"
              />
              <div className="mt-4 grid gap-3">
                <BarRow
                  label="Missions terminées"
                  value={missions.completed_total || 0}
                  max={Math.max(missions.total_participated || 0, 1)}
                  tone="emerald"
                />
                <BarRow
                  label="Missions en cours"
                  value={missions.ongoing_total || 0}
                  max={Math.max(missions.total_participated || 0, 1)}
                  tone="blue"
                />
                <BarRow
                  label="Sur la période"
                  value={missions.completed_period || 0}
                  max={Math.max(missions.total_participated || 0, 1)}
                  tone="violet"
                />
              </div>
            </Panel>
          </div>
        )}

        {/* ── REVIEWS ── */}
        {dashboardSection === 'reviews' && (
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel className="p-5">
              <SectionHeader
                title="Avis sur le profil"
                icon={<StarIcon className="h-4.5 w-4.5" />}
                iconColor="text-amber-500"
              />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <MetricCard
                  icon={<StarIcon className="h-4.5 w-4.5" />}
                  label="Note moyenne"
                  value={`${Number(reviews.average || 0).toFixed(1)}/5`}
                  detail={`${reviews.total || 0} avis reçus`}
                  tone="emerald"
                />
                <MetricCard
                  icon={<MessageIcon className="h-4.5 w-4.5" />}
                  label="Avis directs"
                  value={reviews.total || 0}
                  detail="Sans lien de mission"
                  tone="blue"
                />
              </div>
              <div className="mt-5 grid gap-2.5">
                <p className="text-[12px] font-bold uppercase tracking-widest text-slate-400">
                  Distribution des notes
                </p>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <BarRow
                    key={rating}
                    label={`${rating} étoile${rating > 1 ? 's' : ''}`}
                    value={reviews.distribution?.[rating] || 0}
                    max={Math.max(reviews.total || 0, 1)}
                    tone={rating >= 4 ? 'emerald' : rating === 3 ? 'amber' : 'rose'}
                  />
                ))}
              </div>
            </Panel>

            <Panel className="p-5">
              <SectionHeader
                title="Derniers avis"
                icon={<BookmarkIcon className="h-4.5 w-4.5" />}
                iconColor="text-violet-500"
              />
              <div className="mt-4 grid gap-3">
                {(reviews.recent || []).length > 0
                  ? reviews.recent.map((review) => (
                      <ReviewRow key={review.id} review={review} />
                    ))
                  : <EmptyState title="Aucun avis" text="Les avis reçus apparaîtront ici." />
                }
              </div>
            </Panel>
          </div>
        )}
      </div>
    </PageSection>
  );
}