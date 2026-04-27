import { useMemo, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { CountrySelect } from '../../components/ui/CountrySelect.jsx';
import {
  BriefcaseIcon,
  ChartIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  EyeIcon,
  EyeOffIcon,
  FireIcon,
  InfoIcon,
  LockIcon,
  LocationIcon,
  MessageIcon,
  RestoreIcon,
  SearchIcon,
  SparkIcon,
  StarIcon,
  TrashIcon,
  TrendingIcon,
  UnlockIcon,
  UserIcon,
} from '../../components/ui/icons.jsx';
import { formatDate, formatDateRange, formatDateTime } from '../../utils/date.js';
import { resolvePhotoUrl } from '../../utils/url.js';
import { getFreelanceRateLabel, getFreelanceRateValue } from '../../utils/freelanceRates.js';

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function buildFullName(person) {
  return [person?.prenom, person?.nom].filter(Boolean).join(' ').trim();
}

function isDoubleRole(row) {
  if (Array.isArray(row?.roles)) return row.roles.length > 1;
  if (typeof row?.roles === 'string') return row.roles.split(',').filter(Boolean).length > 1;
  if (Number.isFinite(Number(row?.role_count))) return Number(row.role_count) > 1;
  return false;
}

function matchesText(fields, term) {
  if (!term) return true;
  return fields.some((field) => {
    if (Array.isArray(field)) return field.some((item) => normalizeText(item).includes(term));
    return normalizeText(field).includes(term);
  });
}

function matchesRange(value, min, max) {
  const numeric = Number(value);
  if (min !== '' && min !== null && min !== undefined && Number.isFinite(Number(min)) && numeric < Number(min)) return false;
  if (max !== '' && max !== null && max !== undefined && Number.isFinite(Number(max)) && numeric > Number(max)) return false;
  return true;
}

function matchesBooleanFilter(filterValue, actualValue) {
  if (filterValue === '') return true;
  return Boolean(actualValue) === (filterValue === 'true');
}

function StatCard({ label, value, hint, tone = 'blue', icon = null }) {
  const tones = {
    blue: 'bg-[linear-gradient(180deg,rgba(239,246,255,0.95),rgba(255,255,255,0.98))] text-blue-900 border-blue-100/80',
    emerald: 'bg-[linear-gradient(180deg,rgba(236,253,245,0.95),rgba(255,255,255,0.98))] text-emerald-900 border-emerald-100/80',
    amber: 'bg-[linear-gradient(180deg,rgba(255,251,235,0.95),rgba(255,255,255,0.98))] text-amber-900 border-amber-100/80',
    rose: 'bg-[linear-gradient(180deg,rgba(255,241,242,0.95),rgba(255,255,255,0.98))] text-rose-900 border-rose-100/80',
    slate: 'bg-[linear-gradient(180deg,rgba(248,250,252,0.98),rgba(255,255,255,0.98))] text-slate-900 border-slate-100/80',
  };

  return (
    <div className={`relative overflow-hidden rounded-[28px] border pl-5 pr-4 py-4 shadow-[0_14px_34px_rgba(15,23,42,0.04)] ${tones[tone] || tones.blue}`}>
      <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-blue-500 via-violet-500 to-fuchsia-500" />
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
        {icon ? <span className="rounded-2xl bg-white/80 p-2 text-slate-500 shadow-sm ring-1 ring-slate-200/80">{icon}</span> : null}
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

function StatusPill({ statut }) {
  const map = {
    actif: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    suspendu: 'bg-amber-100 text-amber-800 border-amber-200',
    archive: 'bg-slate-200 text-slate-800 border-slate-300',
  };

  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${map[statut] || map.actif}`}>{statut || 'actif'}</span>;
}

function Badge({ children, tone = 'slate' }) {
  const tones = {
    slate: 'border-slate-200 bg-slate-50 text-slate-700',
    blue: 'border-blue-200 bg-blue-50 text-blue-700',
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    amber: 'border-amber-200 bg-amber-50 text-amber-700',
    rose: 'border-rose-200 bg-rose-50 text-rose-700',
    violet: 'border-violet-200 bg-violet-50 text-violet-700',
  };

  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${tones[tone] || tones.slate}`}>{children}</span>;
}

function SmallIconButton({ title, onClick, tone = 'slate', children, disabled = false }) {
  const tones = {
    slate: 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
    blue: 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100',
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
    amber: 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100',
    rose: 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100',
  };

  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-2xl border p-2.5 transition duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${tones[tone] || tones.slate}`}
    >
      {children}
    </button>
  );
}

function SectionCard({ title, children, icon = null }) {
  return (
    <Panel className="p-5 shadow-sm">
      <div className="flex items-center gap-2">
        {icon ? <span className="text-slate-500">{icon}</span> : null}
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      </div>
      <div className="mt-3">{children}</div>
    </Panel>
  );
}

function ShieldIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3.5 19 6.2v5.1c0 4.5-3 7.8-7 9.7-4-1.9-7-5.2-7-9.7V6.2L12 3.5Z" />
      <path d="M9.5 12.2 11.3 14l3.7-4" />
    </svg>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</span>
      <span className="max-w-[65%] text-right text-sm text-slate-700">{String(value ?? '?')}</span>
    </div>
  );
}

const PERIODS = [
  { value: 'day', label: 'Jour' },
  { value: 'week', label: 'Semaine' },
  { value: 'month', label: 'Mois' },
  { value: 'quarter', label: 'Trimestre' },
  { value: 'semester', label: 'Semestre' },
  { value: 'year', label: 'Année' },
];

const CONTINENT_NAMES = ['Afrique', 'Amérique du Nord', 'Amérique du Sud', 'Asie', 'Europe', 'Océanie', 'Antarctique', 'Autre'];

const COUNTRY_TO_CONTINENT = {
  Madagascar: 'Afrique',
  France: 'Europe',
  Belgique: 'Europe',
  Suisse: 'Europe',
  Canada: 'Amérique du Nord',
  ÉtatsUnis: 'Amérique du Nord',
  'États-Unis': 'Amérique du Nord',
  USA: 'Amérique du Nord',
  Maroc: 'Afrique',
  Algérie: 'Afrique',
  Tunisie: 'Afrique',
  Sénégal: 'Afrique',
  'Côte d’Ivoire': 'Afrique',
  Cameroun: 'Afrique',
  Bénin: 'Afrique',
  Rwanda: 'Afrique',
  Kenya: 'Afrique',
  Mauritanie: 'Afrique',
};

function getRowCountry(row) {
  return String(row?.pays || row?.location?.pays || '').trim();
}

function getRowCity(row) {
  return String(row?.ville || row?.location?.ville || '').trim();
}

function getRowType(row) {
  if (Array.isArray(row?.roles)) return row.roles.includes('freelance') ? 'freelance' : row.roles.includes('client') ? 'client' : row.roles[0] || 'compte';
  if (typeof row?.roles === 'string') {
    if (row.roles.includes('freelance')) return 'freelance';
    if (row.roles.includes('client')) return 'client';
  }
  return row?.titre_professionnel ? 'freelance' : row?.entreprise || row?.nom_affichage ? 'client' : 'compte';
}

function getContinentName(country) {
  const normalized = String(country || '').trim();
  if (!normalized) return 'Autre';
  return COUNTRY_TO_CONTINENT[normalized] || COUNTRY_TO_CONTINENT[normalized.replace(/[\s-]/g, '')] || 'Autre';
}

function buildCountryOptions(rows) {
  return Array.from(new Set(rows.map((row) => getRowCountry(row)).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fr'));
}

function buildContinentOptions(rows) {
  return Array.from(new Set(rows.map((row) => getContinentName(getRowCountry(row))).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fr'));
}

function periodStartDate(period) {
  const now = new Date();
  const next = new Date(now);
  switch (period) {
    case 'day': next.setDate(now.getDate() - 1); break;
    case 'week': next.setDate(now.getDate() - 7); break;
    case 'month': next.setMonth(now.getMonth() - 1); break;
    case 'quarter': next.setMonth(now.getMonth() - 3); break;
    case 'semester': next.setMonth(now.getMonth() - 6); break;
    case 'year': next.setFullYear(now.getFullYear() - 1); break;
    default: return null;
  }
  return next;
}

function isWithinPeriod(value, period) {
  const reference = periodStartDate(period);
  if (!reference) return true;
  const dt = value ? new Date(value) : null;
  return dt && !Number.isNaN(dt.getTime()) ? dt >= reference : false;
}

function accountScore(row) {
  const statusWeight = row?.statut_compte === 'archive' ? 3 : row?.statut_compte === 'suspendu' ? 2 : 0;
  const visibilityWeight = row?.visible_dans_actualites ? 2 : 0;
  const rating = Number(row?.note_moyenne || 0);
  const roleWeight = String(row?.roles || '').includes('freelance') && String(row?.roles || '').includes('client') ? 2 : 0;
  const recency = row?.created_at ? new Date(row.created_at).getTime() : 0;
  return statusWeight + visibilityWeight + roleWeight + rating + (Number.isFinite(recency) ? recency / 1e13 : 0);
}


export function AdminDashboardView({ stats = {}, users = [], freelancers = [], clients = [], missions = [], conversations = [] }) {
  const [viewMode, setViewMode] = useState('users');
  const [criterion, setCriterion] = useState('status');
  const [period, setPeriod] = useState('month');
  const [country, setCountry] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState('');

  const accountRows = useMemo(() => (users.length ? users : [...freelancers, ...clients]), [users, freelancers, clients]);
  const countryOptions = useMemo(() => buildCountryOptions([...accountRows, ...missions]), [accountRows, missions]);

  const derived = useMemo(() => {
    const accounts = accountRows.map((row) => ({
      ...row,
      country: getRowCountry(row),
      city: getRowCity(row),
      kind: getRowType(row),
    }));

    const usePeriod = (viewMode === 'users' && criterion === 'dates') || (viewMode === 'activities' && criterion === 'period');
    const useStatus = viewMode === 'users' && criterion === 'status' && statusFilter;
    const useVisibility = viewMode === 'networks' && criterion === 'visibility' && visibilityFilter;

    const filteredAccounts = accounts.filter((row) => (
      (!country || row.country === country) &&
      (!usePeriod || isWithinPeriod(row.created_at || row.updated_at, period)) &&
      (!useStatus || row.statut_compte === statusFilter) &&
      (!useVisibility || String(Boolean(row.visible_dans_actualites)) === visibilityFilter)
    ));

    const rankedAccounts = [...filteredAccounts].sort((left, right) => Number(new Date(right.created_at || right.updated_at || 0)) - Number(new Date(left.created_at || left.updated_at || 0)));

    const filteredMissions = missions
      .filter((row) => (
        (!country || String(row.pays || '').trim() === country) &&
        (!usePeriod || isWithinPeriod(row.date_publication || row.updated_at, period))
      ))
      .sort((left, right) => Number(new Date(right.date_publication || right.updated_at || 0)) - Number(new Date(left.date_publication || left.updated_at || 0)));

    const filteredConversations = conversations
      .filter((row) => (!usePeriod || isWithinPeriod(row.updated_at, period)))
      .sort((left, right) => Number(new Date(right.updated_at || 0)) - Number(new Date(left.updated_at || 0)));

    return {
      accounts,
      filteredAccounts: rankedAccounts,
      filteredMissions,
      filteredConversations,
      visibleProfiles: accountRows.filter((row) => row.visible_dans_actualites).length,
      blockedAccounts: accountRows.filter((row) => row.statut_compte === 'suspendu').length,
      archivedAccounts: accountRows.filter((row) => row.statut_compte === 'archive').length,
      activeAccounts: accountRows.filter((row) => row.statut_compte === 'actif').length,
      doubleRoles: accountRows.filter((row) => isDoubleRole(row)).length,
      topAccount: rankedAccounts[0] || null,
      topFollowedProfile: stats.top_followed_profile || null,
      topMission: filteredMissions[0] || stats.top_mission || null,
      topConversation: filteredConversations[0] || null,
    };
  }, [accountRows, missions, conversations, country, statusFilter, visibilityFilter, criterion, period, stats.top_followed_profile, stats.top_mission]);

  const viewOptions = [
    { value: 'users', label: 'Utilisateurs' },
    { value: 'networks', label: 'Réseaux' },
    { value: 'activities', label: 'Activités' },
  ];

  const criterionOptions = {
    users: [
      { value: 'status', label: 'Statut' },
      { value: 'dates', label: 'Dates' },
      { value: 'pertinence', label: 'Pertinence' },
    ],
    networks: [
      { value: 'visibility', label: 'Visibilité' },
      { value: 'pertinence', label: 'Pertinence' },
    ],
    activities: [
      { value: 'period', label: 'Période' },
      { value: 'pertinence', label: 'Pertinence' },
    ],
  }[viewMode];

  const summaryCards = [
    { label: 'Comptes', value: Number(stats.total_users || derived.accounts.length), tone: 'blue', icon: <UserIcon className="h-4 w-4" /> },
    { label: 'Freelances', value: Number(stats.freelancer_accounts || freelancers.length), tone: 'emerald', icon: <SparkIcon className="h-4 w-4" /> },
    { label: 'Clients', value: Number(stats.client_accounts || clients.length), tone: 'violet', icon: <BriefcaseIcon className="h-4 w-4" /> },
    { label: 'Actifs', value: derived.activeAccounts, tone: 'emerald', icon: <CheckIcon className="h-4 w-4" /> },
    { label: 'Bloqués', value: derived.blockedAccounts, tone: 'amber', icon: <LockIcon className="h-4 w-4" /> },
    { label: 'Archivés', value: derived.archivedAccounts, tone: 'slate', icon: <TrashIcon className="h-4 w-4" /> },
    { label: 'Follows', value: Number(stats.total_follows || 0), tone: 'emerald', icon: <FireIcon className="h-4 w-4" /> },
    { label: 'Avis', value: Number(stats.reviews_count || 0), tone: 'blue', icon: <StarIcon className="h-4 w-4" /> },
  ];

  return (
    <PageSection
      eyebrow="Administration"
      title="Centre de pilotage"
      description="Vue simple, utile et fluide pour piloter les utilisateurs, les réseaux et les activités sans surcharger l'écran."
    >
      <Panel className="space-y-4 p-5 shadow-sm">
        <div className="grid gap-3 xl:grid-cols-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Vue</label>
            <SelectInput value={viewMode} onChange={(event) => { setViewMode(event.target.value); setCriterion(event.target.value === 'users' ? 'status' : event.target.value === 'networks' ? 'visibility' : 'period'); }}>
              {viewOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </SelectInput>
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Critère</label>
            <SelectInput value={criterion} onChange={(event) => setCriterion(event.target.value)}>
              {criterionOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </SelectInput>
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Période</label>
            <SelectInput value={period} onChange={(event) => setPeriod(event.target.value)}>
              {PERIODS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </SelectInput>
          </div>
        </div>

        <div className="grid gap-3 xl:grid-cols-2">
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Pays</label>
            <SelectInput value={country} onChange={(event) => setCountry(event.target.value)}>
              <option value="">Tous</option>
              {countryOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </SelectInput>
          </div>
          {viewMode === 'users' && criterion === 'status' ? (
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Statut</label>
              <SelectInput value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="">Tous</option>
                <option value="actif">Actif</option>
                <option value="suspendu">Bloqué</option>
                <option value="archive">Archivé</option>
              </SelectInput>
            </div>
          ) : null}
          {viewMode === 'networks' && criterion === 'visibility' ? (
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Visibilité</label>
              <SelectInput value={visibilityFilter} onChange={(event) => setVisibilityFilter(event.target.value)}>
                <option value="">Toutes</option>
                <option value="true">Visibles</option>
                <option value="false">Masquées</option>
              </SelectInput>
            </div>
          ) : null}
        </div>
      </Panel>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((item) => <StatCard key={item.label} label={item.label} value={item.value} tone={item.tone} icon={item.icon} />)}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <SectionCard title="Utilisateurs" icon={<UserIcon className="h-4 w-4" />}>
          <div className="grid gap-3">
            <InfoRow label="Actifs" value={derived.activeAccounts} />
            <InfoRow label="Bloqués" value={derived.blockedAccounts} />
            <InfoRow label="Archivés" value={derived.archivedAccounts} />
            <InfoRow label="Période" value={PERIODS.find((item) => item.value === period)?.label} />
          </div>
        </SectionCard>

        <SectionCard title="Réseaux" icon={<TrendingIcon className="h-4 w-4" />}>
          <div className="grid gap-3">
            <InfoRow label="Profils visibles" value={derived.visibleProfiles} />
            <InfoRow label="Suivis total" value={Number(stats.total_follows || 0)} />
            <InfoRow label="Profils suivis" value={Number(stats.followed_profiles || 0)} />
            <InfoRow label="Top suivi" value={derived.topFollowedProfile ? (derived.topFollowedProfile.nom_affichage || [derived.topFollowedProfile.prenom, derived.topFollowedProfile.nom].filter(Boolean).join(' ')) : '—'} />
          </div>
        </SectionCard>

        <SectionCard title="Activités" icon={<MessageIcon className="h-4 w-4" />}>
          <div className="grid gap-3">
            <InfoRow label="Messages" value={Number(stats.direct_conversations || 0)} />
            <InfoRow label="Discussions mission" value={Number(stats.mission_conversations || 0)} />
            <InfoRow label="Avis" value={Number(stats.reviews_count || 0)} />
            <InfoRow label="Follows récents" value={Number(stats.follows_30d || 0)} />
          </div>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <SectionCard title="Sélection utilisateurs" icon={<SparkIcon className="h-4 w-4" />}>
          <div className="grid gap-3">
            {derived.filteredAccounts.slice(0, 6).map((row) => (
              <div key={row.id} className="rounded-2xl border border-slate-100 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">{buildFullName(row) || row.email || `Compte #${row.id}`}</p>
                <p className="mt-1 text-slate-500">{row.kind} · {row.statut_compte || 'actif'} · {row.country || '?'}{row.city ? ` · ${row.city}` : ''}</p>
                <p className="mt-1 text-slate-500">{row.created_at ? `Créé le ${formatDate(row.created_at)}` : 'Date non renseignée'}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Sélection activités" icon={<ClockIcon className="h-4 w-4" />}>
          <div className="grid gap-3">
            {derived.filteredConversations.slice(0, 4).map((row) => (
              <div key={row.id} className="rounded-2xl border border-slate-100 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">{row.titre || `Conversation #${row.id}`}</p>
                <p className="mt-1 text-slate-500">{row.type_conversation} · {row.hidden || row.hidden_at ? 'Masquée' : 'Visible'} · {row.blocked || row.blocked_at ? 'Bloquée' : 'Libre'}</p>
              </div>
            ))}
            {derived.filteredMissions.slice(0, 3).map((row) => (
              <div key={`mission-${row.id}`} className="rounded-2xl border border-slate-100 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">{row.titre}</p>
                <p className="mt-1 text-slate-500">{row.statut || 'ouverte'} · {row.pays || 'Pays non renseigné'} · {Number(row.budget_max || row.budget_min || 0)} Ar</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <SectionCard title="Répartition géographique" icon={<LocationIcon className="h-4 w-4" />}>
          <div className="grid gap-3">
            {CONTINENT_NAMES.map((name) => {
              const count = derived.accounts.filter((row) => getContinentName(row.country) === name).length;
              if (count === 0) return null;
              return (
                <div key={name} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-sm">
                  <span className="text-slate-600">{name}</span>
                  <span className="font-semibold text-slate-900">{count}</span>
                </div>
              );
            })}
          </div>
        </SectionCard>

      </div>
    </PageSection>
  );
}
export function AdminFreelancersView({ freelancers = [], onRefresh, onSetStatus, onDelete, onOpenProfile }) {
  return (
    <PageSection eyebrow="Administration" title="Freelances" description="Profils, statut et actions de modération.">
      <Panel className="overflow-x-auto p-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>{freelancers.length} profils</span>
          {onRefresh ? <SecondaryButton size="sm" onClick={onRefresh}>Rafraîchir</SecondaryButton> : null}
        </div>
        {freelancers.length ? (
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Freelance</th>
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3">Note</th>
                <th className="px-4 py-3">Ville</th>
                <th className="px-4 py-3">Rôles</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {freelancers.map((row) => {
                const archived = row.statut_compte === 'archive';
                const suspended = row.statut_compte === 'suspendu';

                return (
                  <tr key={row.id} className="border-b border-slate-100">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{buildFullName(row) || row.email}</div>
                      <div className="text-xs text-slate-500">{row.email}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{row.titre_professionnel || '—'}</td>
                    <td className="px-4 py-3 text-slate-700">{Number(row.note_moyenne || 0).toFixed(1)} / 5 ({row.total_avis || 0})</td>
                    <td className="px-4 py-3 text-slate-500">{row.ville || '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{row.roles || 'freelance'}</td>
                    <td className="px-4 py-3"><StatusPill statut={row.statut_compte} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <SmallIconButton title="Voir le profil complet" onClick={() => onOpenProfile?.(row.id)} tone="blue"><EyeIcon className="h-4.5 w-4.5" /></SmallIconButton>
                        {archived ? (
                          <SmallIconButton title="Restaurer" onClick={() => onSetStatus?.(row.id, 'actif')} tone="blue"><RestoreIcon className="h-4.5 w-4.5" /></SmallIconButton>
                        ) : suspended ? (
                          <SmallIconButton title="Débloquer" onClick={() => onSetStatus?.(row.id, 'actif')} tone="emerald"><UnlockIcon className="h-4.5 w-4.5" /></SmallIconButton>
                        ) : (
                          <SmallIconButton title="Bloquer" onClick={() => onSetStatus?.(row.id, 'suspendu')} tone="amber"><LockIcon className="h-4.5 w-4.5" /></SmallIconButton>
                        )}
                        {archived ? null : <SmallIconButton title="Archiver" onClick={() => onDelete?.(row.id)} tone="rose"><TrashIcon className="h-4.5 w-4.5" /></SmallIconButton>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="p-8"><EmptyState title="Aucun freelance" text="Rafraîchissez les données pour charger la modération." /></div>
        )}
      </Panel>
    </PageSection>
  );
}

export function AdminClientsView({ clients = [], onRefresh, onSetStatus, onDelete, onOpenProfile }) {
  return (
    <PageSection eyebrow="Administration" title="Clients" description="Profils clients et actions de modération.">
      <Panel className="overflow-x-auto p-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>{clients.length} profils</span>
          {onRefresh ? <SecondaryButton size="sm" onClick={onRefresh}>Rafraîchir</SecondaryButton> : null}
        </div>
        {clients.length ? (
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Entreprise</th>
                <th className="px-4 py-3">Ville</th>
                <th className="px-4 py-3">Accueil</th>
                <th className="px-4 py-3">Rôles</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((row) => {
                const archived = row.statut_compte === 'archive';
                const suspended = row.statut_compte === 'suspendu';
                return (
                  <tr key={row.id} className="border-b border-slate-100">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{row.nom_affichage || buildFullName(row) || row.email}</div>
                      <div className="text-xs text-slate-500">{row.email}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{row.entreprise || '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{row.ville || '—'}</td>
                    <td className="px-4 py-3 text-slate-700">{row.visible_dans_actualites ? 'Oui' : 'Non'}</td>
                    <td className="px-4 py-3 text-slate-500">{row.roles || 'client'}</td>
                    <td className="px-4 py-3"><StatusPill statut={row.statut_compte} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <SmallIconButton title="Voir le profil complet" onClick={() => onOpenProfile?.(row.id)} tone="blue"><EyeIcon className="h-4.5 w-4.5" /></SmallIconButton>
                        {archived ? (
                          <SmallIconButton title="Restaurer" onClick={() => onSetStatus?.(row.id, 'actif')} tone="blue"><RestoreIcon className="h-4.5 w-4.5" /></SmallIconButton>
                        ) : suspended ? (
                          <SmallIconButton title="Débloquer" onClick={() => onSetStatus?.(row.id, 'actif')} tone="emerald"><UnlockIcon className="h-4.5 w-4.5" /></SmallIconButton>
                        ) : (
                          <SmallIconButton title="Bloquer" onClick={() => onSetStatus?.(row.id, 'suspendu')} tone="amber"><LockIcon className="h-4.5 w-4.5" /></SmallIconButton>
                        )}
                        {archived ? null : <SmallIconButton title="Archiver" onClick={() => onDelete?.(row.id)} tone="rose"><TrashIcon className="h-4.5 w-4.5" /></SmallIconButton>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="p-8"><EmptyState title="Non clients" text="Rien a afficher pour le moment." /></div>
        )}
      </Panel>
    </PageSection>
  );
}

export function AdminConversationsView({ conversations = [], onRefresh, onOpenConversation, onOpenConversationDetail, onToggleBlockConversation, onToggleVisibilityConversation }) {
  return (
    <PageSection eyebrow="Administration" title="Discussions" description="Toutes les conversations actives avec des libellés clairs des interlocuteurs.">
      <Panel className="overflow-x-auto p-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>{conversations.length} conversations</span>
          {onRefresh ? <SecondaryButton size="sm" onClick={onRefresh}>Rafraîchir</SecondaryButton> : null}
        </div>
        {conversations.length ? (
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Libellé</th>
                <th className="px-4 py-3">Participants</th>
                <th className="px-4 py-3">Visibilité</th>
                <th className="px-4 py-3">Blocage</th>
                <th className="px-4 py-3">Mis à jour</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {conversations.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-semibold text-slate-900">#{row.id}</td>
                  <td className="px-4 py-3 text-slate-700">{row.type_conversation}</td>
                  <td className="px-4 py-3 text-slate-700">{row.titre || '—'}</td>
                  <td className="px-4 py-3 text-slate-500">{row.participants || 0}</td>
                  <td className="px-4 py-3 text-slate-500">{row.hidden || row.hidden_at ? 'Masquée' : 'Visible'}</td>
                  <td className="px-4 py-3 text-slate-500">{row.blocked || row.blocked_at ? 'Bloquée' : 'Libre'}</td>
                  <td className="px-4 py-3 text-slate-500">{row.updated_at ? formatDateTime(row.updated_at) : '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      {onOpenConversationDetail ? <SecondaryButton size="sm" onClick={() => onOpenConversationDetail(row.id)}>Aperçu</SecondaryButton> : null}
                      {onOpenConversation ? <SecondaryButton size="sm" onClick={() => onOpenConversation(row.id)}>Ouvrir</SecondaryButton> : null}
                      {onToggleBlockConversation ? (
                        <SmallIconButton
                          title={row.blocked || row.blocked_at ? 'Débloquer' : 'Bloquer'}
                          onClick={() => onToggleBlockConversation(row)}
                          tone={row.blocked || row.blocked_at ? 'emerald' : 'amber'}
                        >
                          {row.blocked || row.blocked_at ? <UnlockIcon className="h-4.5 w-4.5" /> : <LockIcon className="h-4.5 w-4.5" />}
                        </SmallIconButton>
                      ) : null}
                      {onToggleVisibilityConversation ? (
                        <SmallIconButton
                          title={row.hidden || row.hidden_at ? 'Réafficher' : 'Masquer'}
                          onClick={() => onToggleVisibilityConversation(row)}
                          tone={row.hidden || row.hidden_at ? 'blue' : 'slate'}
                        >
                          {row.hidden || row.hidden_at ? <EyeIcon className="h-4.5 w-4.5" /> : <EyeOffIcon className="h-4.5 w-4.5" />}
                        </SmallIconButton>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8"><EmptyState title="Aucune discussion" text="Aucune discussion disponible pour la modération." /></div>
        )}
      </Panel>
    </PageSection>
  );
}

export function AdminMissionsView({ missions = [], onRefresh, onOpenMission, onDeleteMission }) {
  return (
    <PageSection eyebrow="Administration" title="Missions" description="Catalogue complet des missions pour contrôle et modération.">
      <Panel className="overflow-x-auto p-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>{missions.length} missions</span>
          {onRefresh ? <SecondaryButton size="sm" onClick={onRefresh}>Rafraîchir</SecondaryButton> : null}
        </div>
        {missions.length ? (
          <table className="w-full min-w-[1180px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3">Propriétaire</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Budget</th>
                <th className="px-4 py-3">Localisation</th>
                <th className="px-4 py-3">Domaine</th>
                <th className="px-4 py-3">Participants</th>
                <th className="px-4 py-3">News</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {missions.map((row) => {
                const budget = Number(row.budget_max || row.budget_min || row.budget || 0);
                return (
                  <tr key={row.id} className="border-b border-slate-100">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{row.titre}</div>
                      <div className="text-xs text-slate-500 line-clamp-2">{row.description || '—'}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{row.owner_name || '—'}</td>
                    <td className="px-4 py-3 text-slate-700 capitalize">{row.statut}</td>
                    <td className="px-4 py-3 text-slate-700">{budget ? `${budget} Ar` : '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{[row.pays, row.ville].filter(Boolean).join(' / ') || '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{row.domaine || row.domaines || '—'}</td>
                    <td className="px-4 py-3 text-slate-700">{Number(row.participants_count || 0)}</td>
                    <td className="px-4 py-3 text-slate-700">{row.visible_dans_actualites ? 'Oui' : 'Non'}</td>
                    <td className="px-4 py-3 text-slate-500">{row.date_debut_prevue || row.date_fin_prevue ? formatDateRange(row.date_debut_prevue, row.date_fin_prevue) : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <SmallIconButton title="Voir la mission complète" onClick={() => onOpenMission?.(row.id)} tone="blue"><EyeIcon className="h-4.5 w-4.5" /></SmallIconButton>
                        {onDeleteMission ? <SmallIconButton title="Supprimer" onClick={() => onDeleteMission?.(row.id)} tone="rose"><TrashIcon className="h-4.5 w-4.5" /></SmallIconButton> : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="p-8"><EmptyState title="Non missions" text="Pas de mission a afficher." /></div>
        )}
      </Panel>
    </PageSection>
  );
}
function ResultCard({ title, subtitle, meta, tone = 'slate', onOpen, icon = null, actions = null }) {
  const tones = {
    slate: 'border-slate-200 bg-slate-50/70',
    blue: 'border-blue-200 bg-blue-50/70',
    violet: 'border-violet-200 bg-violet-50/70',
    emerald: 'border-emerald-200 bg-emerald-50/70',
    amber: 'border-amber-200 bg-amber-50/70',
  };

  return (
    <div className={`rounded-2xl border p-4 ${tones[tone] || tones.slate}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            {icon ? <span className="text-slate-500">{icon}</span> : null}
            <span className="truncate">{title}</span>
          </p>
          <p className="mt-1 text-xs text-slate-600">{subtitle}</p>
        </div>
        {onOpen ? <SecondaryButton size="sm" onClick={onOpen}>Ouvrir</SecondaryButton> : null}
      </div>
      {meta ? <p className="mt-3 text-xs text-slate-500">{meta}</p> : null}
      {actions ? <div className="mt-3 flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

function parseDate(value) {
  if (!value) return null;
  const dt = new Date(value);
  return Number.isNaN(dt.getTime()) ? null : dt;
}


export function AdminSearchView({ freelancers = [], clients = [], missions = [], onOpenFreelancer, onOpenClient, onOpenMission }) {
  const [filters, setFilters] = useState({
    scope: 'freelance',
    query: '',
    status: '',
    city: '',
    country: 'Madagascar',
    continent: '',
    minRating: '',
    maxRating: '',
    minRate: '',
    maxRate: '',
    rateType: '',
    doubleRole: '',
    availability: '',
    company: '',
    newsVisible: '',
    domain: '',
    minBudget: '',
    maxBudget: '',
    dateFrom: '',
    dateTo: '',
  });

  const query = normalizeText(filters.query);
  const continentOptions = useMemo(() => buildContinentOptions([...freelancers, ...clients, ...missions]), [freelancers, clients, missions]);

  const filteredFreelances = useMemo(() => freelancers.filter((row) => {
    const rateType = row.tarif_type || 'heure';
    const rateValue = getFreelanceRateValue(row, rateType);
    const rowCountry = getRowCountry(row);
    const rowContinent = getContinentName(rowCountry);
    const tags = [row.email, buildFullName(row), row.titre_professionnel, row.description, row.ville, row.pays, row.roles, row.domaines, row.competences];

    return (
      matchesText(tags, query) &&
      (!filters.status || row.statut_compte === filters.status) &&
      (!filters.city || normalizeText(row.ville) === normalizeText(filters.city)) &&
      (!filters.country || normalizeText(rowCountry) === normalizeText(filters.country)) &&
      (!filters.continent || rowContinent === filters.continent) &&
      (!filters.rateType || normalizeText(rateType) === normalizeText(filters.rateType)) &&
      (!filters.availability || normalizeText(row.disponibilite) === normalizeText(filters.availability)) &&
      (!filters.doubleRole || (filters.doubleRole === 'true' ? isDoubleRole(row) : !isDoubleRole(row))) &&
      matchesRange(row.note_moyenne, filters.minRating, filters.maxRating) &&
      matchesRange(rateValue, filters.minRate, filters.maxRate)
    );
  }), [freelancers, query, filters]);

  const filteredClients = useMemo(() => clients.filter((row) => {
    const rowCountry = getRowCountry(row);
    const rowContinent = getContinentName(rowCountry);
    const tags = [row.email, buildFullName(row), row.nom_affichage, row.entreprise, row.ville, row.pays, row.roles];
    return (
      matchesText(tags, query) &&
      (!filters.status || row.statut_compte === filters.status) &&
      (!filters.city || normalizeText(row.ville) === normalizeText(filters.city)) &&
      (!filters.country || normalizeText(rowCountry) === normalizeText(filters.country)) &&
      (!filters.continent || rowContinent === filters.continent) &&
      matchesBooleanFilter(filters.newsVisible, row.visible_dans_actualites) &&
      (!filters.company || matchesText([row.entreprise, row.nom_affichage], normalizeText(filters.company))) &&
      (!filters.doubleRole || (filters.doubleRole === 'true' ? isDoubleRole(row) : !isDoubleRole(row)))
    );
  }), [clients, query, filters]);

  const filteredMissions = useMemo(() => missions.filter((row) => {
    const budget = Number(row.budget_max || row.budget_min || row.budget || 0);
    const publishedAt = parseDate(row.date_publication || row.created_at);
    const startsAt = parseDate(row.date_debut_prevue);
    const endsAt = parseDate(row.date_fin_prevue);
    const rowCountry = getRowCountry(row);
    const rowContinent = getContinentName(rowCountry);
    const tags = [row.titre, row.description, row.owner_name, row.ville, row.pays, row.domaines, row.domaine, row.statut];
    const dateFrom = filters.dateFrom ? parseDate(filters.dateFrom) : null;
    const dateTo = filters.dateTo ? parseDate(filters.dateTo) : null;
    const matchesDateFrom = !dateFrom || (publishedAt && publishedAt >= dateFrom) || (startsAt && startsAt >= dateFrom) || (endsAt && endsAt >= dateFrom);
    const matchesDateTo = !dateTo || (publishedAt && publishedAt <= dateTo) || (startsAt && startsAt <= dateTo) || (endsAt && endsAt <= dateTo);

    return (
      matchesText(tags, query) &&
      (!filters.status || row.statut === filters.status) &&
      (!filters.city || normalizeText(row.ville) === normalizeText(filters.city)) &&
      (!filters.country || normalizeText(rowCountry) === normalizeText(filters.country)) &&
      (!filters.continent || rowContinent === filters.continent) &&
      (!filters.domain || normalizeText(row.domaine || row.domaines).includes(normalizeText(filters.domain))) &&
      matchesBooleanFilter(filters.newsVisible, row.visible_dans_actualites) &&
      matchesRange(budget, filters.minBudget, filters.maxBudget) &&
      matchesDateFrom &&
      matchesDateTo
    );
  }), [missions, query, filters]);

  const scopeItems = {
    freelance: { freelancers: filteredFreelances, clients: [], missions: [] },
    client: { freelancers: [], clients: filteredClients, missions: [] },
    mission: { freelancers: [], clients: [], missions: filteredMissions },
  }[filters.scope] || { freelancers: filteredFreelances, clients: [], missions: [] };

  const summary = [
    { label: 'Freelances', value: scopeItems.freelancers.length, tone: 'blue' },
    { label: 'Clients', value: scopeItems.clients.length, tone: 'violet' },
    { label: 'Missions', value: scopeItems.missions.length, tone: 'emerald' },
  ];

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <PageSection eyebrow="Administration" title="Recherche avancée" description="Filtrage sobre par interface, avec pays en liste d?roulante et uniquement les crit?res utiles.">
      <Panel className="space-y-4 p-5 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-4">
          <div className="grid gap-2 lg:col-span-2">
            <label className="text-sm font-medium text-slate-700">Interface</label>
            <SelectInput value={filters.scope} onChange={(event) => updateFilter('scope', event.target.value)}>
              <option value="freelance">Freelances</option>
              <option value="client">Clients</option>
              <option value="mission">Missions</option>
            </SelectInput>
          </div>
          <div className="grid gap-2 lg:col-span-2">
            <label className="text-sm font-medium text-slate-700">Recherche globale</label>
            <TextInput value={filters.query} onChange={(event) => updateFilter('query', event.target.value)} placeholder="Nom, ville, pays, domaine, mot-cl?..." />
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Statut</label>
            <SelectInput value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              <option value="">Tous</option>
              <option value="actif">Actif</option>
              <option value="suspendu">Bloqué</option>
              <option value="archive">Archivé</option>
              <option value="ouverte">Mission ouverte</option>
              <option value="en_cours">Mission en cours</option>
              <option value="terminee">Mission termin?e</option>
              <option value="annulee">Mission annul?e</option>
            </SelectInput>
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Continent</label>
            <SelectInput value={filters.continent} onChange={(event) => updateFilter('continent', event.target.value)}>
              <option value="">Tous</option>
              {continentOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </SelectInput>
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Pays</label>
            <CountrySelect value={filters.country || 'Madagascar'} onChange={(event) => updateFilter('country', event.target.value)} />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Ville</label>
            <TextInput value={filters.city} onChange={(event) => updateFilter('city', event.target.value)} placeholder="Antananarivo..." />
          </div>
        </div>

        {filters.scope === 'freelance' ? (
          <div className="grid gap-3 lg:grid-cols-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Disponibilité</label>
              <SelectInput value={filters.availability} onChange={(event) => updateFilter('availability', event.target.value)}>
                <option value="">Tous</option>
                <option value="disponible">Disponible</option>
                <option value="occupe">Occup?</option>
                <option value="indisponible">Indisponible</option>
              </SelectInput>
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Type de tarif</label>
              <SelectInput value={filters.rateType} onChange={(event) => updateFilter('rateType', event.target.value)}>
                <option value="">Tous</option>
                <option value="heure">Heure</option>
                <option value="jour">Jour</option>
                <option value="projet">Projet</option>
              </SelectInput>
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Note min</label>
              <TextInput type="number" min="0" max="5" step="0.1" value={filters.minRating} onChange={(event) => updateFilter('minRating', event.target.value)} />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Note max</label>
              <TextInput type="number" min="0" max="5" step="0.1" value={filters.maxRating} onChange={(event) => updateFilter('maxRating', event.target.value)} />
            </div>
          </div>
        ) : null}

        {filters.scope === 'client' ? (
          <div className="grid gap-3 lg:grid-cols-3">
            <div className="grid gap-2 lg:col-span-2">
              <label className="text-sm font-medium text-slate-700">Entreprise</label>
              <TextInput value={filters.company} onChange={(event) => updateFilter('company', event.target.value)} placeholder="Nom de l'entreprise..." />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Actualit?s</label>
              <SelectInput value={filters.newsVisible} onChange={(event) => updateFilter('newsVisible', event.target.value)}>
                <option value="">Tous</option>
                <option value="true">Visible</option>
                <option value="false">Masquée</option>
              </SelectInput>
            </div>
          </div>
        ) : null}

        {filters.scope === 'mission' ? (
          <div className="grid gap-3 lg:grid-cols-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Domaine</label>
              <TextInput value={filters.domain} onChange={(event) => updateFilter('domain', event.target.value)} placeholder="Design, dev..." />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Budget min</label>
              <TextInput type="number" min="0" step="1" value={filters.minBudget} onChange={(event) => updateFilter('minBudget', event.target.value)} />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Budget max</label>
              <TextInput type="number" min="0" step="1" value={filters.maxBudget} onChange={(event) => updateFilter('maxBudget', event.target.value)} />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Actualit?s</label>
              <SelectInput value={filters.newsVisible} onChange={(event) => updateFilter('newsVisible', event.target.value)}>
                <option value="">Tous</option>
                <option value="true">Visible</option>
                <option value="false">Masquée</option>
              </SelectInput>
            </div>
          </div>
        ) : null}

        {filters.scope === 'mission' ? (
          <div className="grid gap-3 lg:grid-cols-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Date de d?but</label>
              <TextInput type="date" value={filters.dateFrom} onChange={(event) => updateFilter('dateFrom', event.target.value)} />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Date de fin</label>
              <TextInput type="date" value={filters.dateTo} onChange={(event) => updateFilter('dateTo', event.target.value)} />
            </div>
            <div className="grid gap-2 lg:col-span-2">
              <label className="text-sm font-medium text-slate-700">Focus mission</label>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">Vous pouvez combiner ville, pays, domaine, budget, statut, visibilit? et plage de dates.</div>
            </div>
          </div>
        ) : null}

        <div className="grid gap-3 md:grid-cols-3">
          {summary.map((item) => <StatCard key={item.label} label={item.label} value={item.value} tone={item.tone} />)}
        </div>

        <div className="space-y-4">
          {filters.scope === 'freelance' && scopeItems.freelancers.length ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Freelances</p>
              <div className="grid gap-3 xl:grid-cols-2">
                {scopeItems.freelancers.map((row) => (
                  <ResultCard
                    key={row.id}
                    title={buildFullName(row) || row.email}
                    subtitle={row.titre_professionnel || 'Freelance'}
                    meta={`${row.ville || 'Ville inconnue'} ? ${row.pays || 'Pays inconnu'} ? ${Number(row.note_moyenne || 0).toFixed(1)} / 5`}
                    tone="blue"
                    icon={<SparkIcon className="h-4 w-4" />}
                    onOpen={onOpenFreelancer ? () => onOpenFreelancer(row.id) : null}
                    actions={[
                      <Badge key="role" tone="blue">{row.roles || 'freelance'}</Badge>,
                      <Badge key="rate" tone="amber">{(() => {
                        const rateType = row.tarif_type || 'heure';
                        const rateValue = getFreelanceRateValue(row, rateType);
                        return rateValue > 0 ? `${rateValue} Ar / ${getFreelanceRateLabel(rateType)}` : 'Aucun tarif';
                      })()}</Badge>,
                    ]}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {filters.scope === 'client' && scopeItems.clients.length ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Clients</p>
              <div className="grid gap-3 xl:grid-cols-2">
                {scopeItems.clients.map((row) => (
                  <ResultCard
                    key={row.id}
                    title={row.nom_affichage || buildFullName(row) || row.email}
                    subtitle={row.entreprise || 'Client'}
                    meta={`${row.ville || 'Ville inconnue'} ? ${row.pays || 'Pays inconnu'}`}
                    tone="violet"
                    icon={<UserIcon className="h-4 w-4" />}
                    onOpen={onOpenClient ? () => onOpenClient(row.id) : null}
                    actions={[
                      <Badge key="status" tone="violet">{row.statut_compte || 'actif'}</Badge>,
                      <Badge key="news" tone={row.visible_dans_actualites ? 'emerald' : 'slate'}>{row.visible_dans_actualites ? 'Visible' : 'Masquée'}</Badge>,
                    ]}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {filters.scope === 'mission' && scopeItems.missions.length ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Missions</p>
              <div className="grid gap-3 xl:grid-cols-2">
                {scopeItems.missions.map((row) => (
                  <ResultCard
                    key={row.id}
                    title={row.titre}
                    subtitle={row.owner_name || 'Propriétaire'}
                    meta={`${[row.pays, row.ville].filter(Boolean).join(' / ') || 'Localisation inconnue'} · ${Number(row.budget_max || row.budget_min || row.budget || 0)} Ar`}
                    tone="emerald"
                    icon={<BriefcaseIcon className="h-4 w-4" />}
                    onOpen={onOpenMission ? () => onOpenMission(row.id) : null}
                    actions={[
                      <Badge key="status" tone="emerald">{row.statut || 'ouverte'}</Badge>,
                      <Badge key="news" tone={row.visible_dans_actualites ? 'blue' : 'slate'}>{row.visible_dans_actualites ? 'Visible' : 'Masquée'}</Badge>,
                    ]}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </Panel>
    </PageSection>
  );
}
export function AdminDetailPanel({ focus, onClose }) {
  if (!focus) return null;

  const data = focus.data || {};
  const kind = focus.kind;
  const title = kind === 'freelancer' ? 'Détails freelance' : kind === 'client' ? 'Détails client' : kind === 'mission' ? 'Détails mission' : kind === 'portfolio' ? 'Détails projet' : 'Détails conversation';
  const portfolioImageUrl = resolvePhotoUrl(data.item?.image_url || data.item?.media_url || '');

  return (
    <Panel className="mb-4 border-blue-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Focus admin</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">{title}</h3>
        </div>
        {onClose ? (
          <button type="button" onClick={onClose} title="Close" className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50">
            <CloseIcon className="h-4.5 w-4.5" />
          </button>
        ) : null}
      </div>
      {kind === 'portfolio' ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            <SectionCard title="Aperçu visuel" icon={<EyeIcon className="h-4 w-4" />}>
              {portfolioImageUrl ? (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  <img
                    src={portfolioImageUrl}
                    alt={data.item?.titre || 'Image du projet'}
                    className="h-[320px] w-full object-cover"
                  />
                </div>
              ) : (
                <EmptyState
                  title="Aucune image liée"
                  text="Ce projet n’a pas encore d’image principale à afficher dans cette vue."
                />
              )}
            </SectionCard>
            <SectionCard title="Auteur" icon={<UserIcon className="h-4 w-4" />}>
              {data.owner ? (
                <div className="space-y-3 text-sm text-slate-700">
                  <InfoRow label="Nom" value={buildFullName(data.owner) || data.owner.email || '?'} />
                  <InfoRow label="Email" value={data.owner.email || '?'} />
                  <InfoRow label="Statut" value={data.owner.statut_compte || 'actif'} />
                </div>
              ) : (
                <p className="text-sm text-slate-500">Auteur introuvable.</p>
              )}
            </SectionCard>
          </div>

          <div className="space-y-4">
            <SectionCard title="Projet complet" icon={<BriefcaseIcon className="h-4 w-4" />}>
              <div className="grid gap-2 text-sm text-slate-700">
                <InfoRow label="Domaine" value={data.item?.domaine || '?'} />
                <InfoRow label="Période" value={data.item?.periode || '?'} />
                <InfoRow label="Rôle précis" value={data.item?.role_precis || '?'} />
                <InfoRow label="Titre" value={data.item?.titre || '?'} />
                <InfoRow label="Contexte" value={data.item?.contexte || '?'} />
                <InfoRow label="Mission" value={data.item?.mission_detail || '?'} />
                <InfoRow label="Solution" value={data.item?.solution_apportee || '?'} />
                <InfoRow label="Réalisation" value={data.item?.realisation_concrete || '?'} />
                <InfoRow label="Résultats" value={data.item?.resultats_impact || '?'} />
                <InfoRow label="Compétences" value={data.item?.outils_competences || '?'} />
                <InfoRow label="Difficultés" value={data.item?.difficultes_solutions || '?'} />
                <InfoRow label="Lien externe" value={data.item?.lien_externe || data.item?.external_url || '?'} />
              </div>
            </SectionCard>
          </div>
        </div>
      ) : null}

      {kind === 'freelancer' || kind === 'client' ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_0.9fr]">
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-xl font-bold text-slate-700">
                {resolvePhotoUrl(data.photo_profil_url || '') ? <img src={resolvePhotoUrl(data.photo_profil_url || '')} alt="Profile" className="h-full w-full object-cover" /> : <span>{(buildFullName(data) || data.email || 'A').slice(0, 2).toUpperCase()}</span>}
              </div>
              <div className="min-w-0">
                <h4 className="text-xl font-semibold text-slate-900">{buildFullName(data) || data.email}</h4>
                <p className="text-sm text-slate-600">{data.email}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <StatusPill statut={data.accountStatus || data.statut_compte} />
                  {Array.isArray(data.roles)
                    ? data.roles.map((role) => <Badge key={role} tone="blue">{role}</Badge>)
                    : typeof data.roles === 'string'
                      ? data.roles.split(',').filter(Boolean).map((role) => <Badge key={role} tone="blue">{role}</Badge>)
                      : null}
                </div>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <InfoRow label="Téléphone" value={data.telephone || '—'} />
              <InfoRow label="Date de naissance" value={data.date_naissance ? formatDate(data.date_naissance) : '—'} />
              <InfoRow label="Ville" value={data.location?.ville || '—'} />
              <InfoRow label="Pays" value={data.location?.pays || '—'} />
            </div>
            <SectionCard title="Bio" icon={<InfoIcon className="h-4 w-4" />}>
              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{data.bio || '—'}</p>
            </SectionCard>
          </div>

          <div className="space-y-4">
            <SectionCard title="Localisation" icon={<LocationIcon className="h-4 w-4" />}>
              <div className="grid gap-2 text-sm text-slate-700">
                <InfoRow label="Adresse" value={data.location?.adresse || '—'} />
                <InfoRow label="Code postal" value={data.location?.code_postal || '—'} />
                <InfoRow label="Latitude" value={data.location?.latitude || '—'} />
                <InfoRow label="Longitude" value={data.location?.longitude || '—'} />
              </div>
            </SectionCard>

            {data.clientProfile ? (
              <SectionCard title="Profil client" icon={<BriefcaseIcon className="h-4 w-4" />}>
                <div className="grid gap-2 text-sm text-slate-700">
                  <InfoRow label="Nom affiché" value={data.clientProfile.nom_affichage || '—'} />
                  <InfoRow label="Entreprise" value={data.clientProfile.entreprise || '—'} />
                  <InfoRow label="Visibilité actualités" value={data.clientProfile.visible_dans_actualites ? 'Oui' : 'Non'} />
                </div>
              </SectionCard>
            ) : null}

            {data.freelanceProfile ? (
              <SectionCard title="Profil freelance" icon={<SparkIcon className="h-4 w-4" />}>
                <div className="grid gap-2 text-sm text-slate-700">
                  <InfoRow label="Titre" value={data.freelanceProfile.titre_professionnel || '—'} />
                  <InfoRow label="Disponibilité" value={data.freelanceProfile.disponibilite || '—'} />
                  <InfoRow label="Domaines" value={(data.freelanceProfile.domaines || []).join(', ') || '—'} />
                  <InfoRow label="Compétences" value={(data.freelanceProfile.competences || []).join(', ') || '—'} />
                  <InfoRow label="Note moyenne" value={Number(data.freelanceProfile.note_moyenne || 0).toFixed(1)} />
                  <InfoRow label="Engagement" value={Number(data.freelanceProfile.engagement_score || 0)} />
                  <InfoRow label="Type de tarif" value={data.freelanceProfile.tarif_type || 'heure'} />
                  <InfoRow label="Site web" value={data.freelanceProfile.site_web || '—'} />
                </div>
              </SectionCard>
            ) : null}
          </div>
        </div>
      ) : null}

      {kind === 'mission' ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <div>
              <h4 className="text-xl font-semibold text-slate-900">{data.titre}</h4>
              <div className="mt-2 flex flex-wrap gap-2">
                <StatusPill statut={data.statut} />
                <Badge tone="blue">{data.visible_dans_actualites ? 'Visible dans les actualités' : 'Masqué des actualités'}</Badge>
              </div>
            </div>
            <SectionCard title="Description" icon={<InfoIcon className="h-4 w-4" />}>
              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{data.description || '—'}</p>
            </SectionCard>
            <SectionCard title="Participants" icon={<UserIcon className="h-4 w-4" />}>
              {Array.isArray(data.participants) && data.participants.length ? (
                <div className="grid gap-2">
                  {data.participants.map((participant) => <div key={participant.id} className="rounded-xl border border-slate-100 px-3 py-2 text-sm text-slate-700">{buildFullName(participant) || `Utilisateur #${participant.id}`}</div>)}
                </div>
              ) : <p className="text-sm text-slate-500">Aucun participant actif.</p>}
            </SectionCard>
          </div>

          <div className="space-y-4">
            <SectionCard title="Détails de la mission" icon={<ChartIcon className="h-4 w-4" />}>
                <div className="grid gap-2 text-sm text-slate-700">
                <InfoRow label="Propriétaire" value={buildFullName(data.owner) || '—'} />
                <InfoRow label="ID propriétaire" value={data.owner?.id || '—'} />
                <InfoRow label="Localisation" value={[data.pays, data.ville, data.code_postal].filter(Boolean).join(' / ') || '—'} />
                <InfoRow label="Domaine" value={data.domaine || '—'} />
                <InfoRow label="Budget" value={data.budget ? `${data.budget} Ar` : '—'} />
                <InfoRow label="Publication" value={data.date_publication ? formatDateTime(data.date_publication) : '—'} />
                <InfoRow label="Période" value={formatDateRange(data.date_debut_prevue, data.date_fin_prevue)} />
                <InfoRow label="Délai" value={data.delai_estime || '—'} />
              </div>
            </SectionCard>
          </div>
        </div>
      ) : null}

      {kind === 'conversation' ? (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blue">{data.type_conversation || 'directe'}</Badge>
            <Badge tone="violet">{data.titre || 'Conversation'}</Badge>
            {data.other_role_code ? <Badge tone="amber">Autre r?le : {data.other_role_code}</Badge> : null}
            {data.other_online ? <Badge tone="emerald">Autre utilisateur en ligne</Badge> : <Badge tone="slate">Autre utilisateur hors ligne</Badge>}
          </div>
          <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionCard title="Détails de la conversation" icon={<MessageIcon className="h-4 w-4" />}>
              <div className="grid gap-2 text-sm text-slate-700">
                <InfoRow label="ID" value={data.id || '—'} />
                <InfoRow label="Mission" value={data.mission_id || '—'} />
                <InfoRow label="Autre utilisateur" value={data.other_user_id || '—'} />
                <InfoRow label="Participants" value={data.participant_labels || (Array.isArray(data.participants) ? data.participants.map((participant) => buildFullName(participant) || `Utilisateur #${participant.id}`).join(' / ') : '—')} />
                <InfoRow label="Blocage" value={data.blocked ? 'Bloquée' : 'Libre'} />
                <InfoRow label="Visibilité" value={data.hidden ? 'Masquée' : 'Visible'} />
                <InfoRow label="Non lus" value={Number(data.unreadCount || 0)} />
              </div>
            </SectionCard>
            <SectionCard title="Messages" icon={<ClockIcon className="h-4 w-4" />}>
              {Array.isArray(data.messages) && data.messages.length ? (
                <div className="grid max-h-[420px] gap-3 overflow-y-auto pr-1">
                  {data.messages.map((message) => (
                    <div key={message.id} className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{buildFullName(message.author) || 'Auteur'}</span>
                        <span className="text-xs text-slate-500">{message.createdAt ? formatDateTime(message.createdAt) : '—'}</span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap leading-6">{message.contenu || '—'}</p>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-slate-500">Aucun message charg?.</p>}
            </SectionCard>
          </div>
        </div>
      ) : null}
    </Panel>
  );
}

