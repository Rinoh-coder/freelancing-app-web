import { useMemo, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import {
  BriefcaseIcon,
  ChartIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  EyeIcon,
  FireIcon,
  InfoIcon,
  LockIcon,
  LocationIcon,
  MessageIcon,
  RestoreIcon,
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
    blue: 'bg-blue-50 text-blue-900 border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-900 border-emerald-100',
    amber: 'bg-amber-50 text-amber-900 border-amber-100',
    rose: 'bg-rose-50 text-rose-900 border-rose-100',
    slate: 'bg-slate-50 text-slate-900 border-slate-100',
  };

  return (
    <div className={`rounded-2xl border p-4 ${tones[tone] || tones.blue}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
        {icon ? <span className="text-slate-500">{icon}</span> : null}
      </div>
      <p className="mt-2 text-2xl font-bold">{value}</p>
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

  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone] || tones.slate}`}>{children}</span>;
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
      className={`rounded-lg border p-2 transition disabled:cursor-not-allowed disabled:opacity-50 ${tones[tone] || tones.slate}`}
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
      <span className="max-w-[65%] text-right text-sm text-slate-700">{String(value ?? '—')}</span>
    </div>
  );
}

export function AdminDashboardView({ stats = {} }) {
  const overview = [
    { label: 'Total users', value: Number(stats.total_users || 0), tone: 'blue', icon: <UserIcon className="h-4 w-4" /> },
    { label: 'Freelances', value: Number(stats.freelancer_accounts || 0), tone: 'emerald', icon: <SparkIcon className="h-4 w-4" /> },
    { label: 'Clients', value: Number(stats.client_accounts || 0), tone: 'violet', icon: <BriefcaseIcon className="h-4 w-4" /> },
    { label: 'Double roles', value: Number(stats.double_roles || 0), tone: 'amber', icon: <ChartIcon className="h-4 w-4" /> },
    { label: 'Active accounts', value: Number(stats.active_users || 0), tone: 'emerald', icon: <CheckIcon className="h-4 w-4" /> },
    { label: 'Suspended', value: Number(stats.suspended_users || 0), tone: 'amber', icon: <LockIcon className="h-4 w-4" /> },
    { label: 'Archived', value: Number(stats.archived_users || 0), tone: 'slate', icon: <TrashIcon className="h-4 w-4" /> },
    { label: 'Online now', value: Number(stats.online_users || 0), tone: 'blue', icon: <TrendingIcon className="h-4 w-4" /> },
    { label: 'Offline now', value: Number(stats.offline_users || 0), tone: 'slate', icon: <ClockIcon className="h-4 w-4" /> },
    { label: 'Total missions', value: Number(stats.total_missions || 0), tone: 'blue', icon: <BriefcaseIcon className="h-4 w-4" /> },
    { label: 'Ouvrir missions', value: Number(stats.open_missions || 0), tone: 'emerald', icon: <FireIcon className="h-4 w-4" /> },
    { label: 'Ongoing', value: Number(stats.ongoing_missions || 0), tone: 'amber', icon: <ClockIcon className="h-4 w-4" /> },
    { label: 'Completed', value: Number(stats.completed_missions || 0), tone: 'emerald', icon: <CheckIcon className="h-4 w-4" /> },
    { label: 'Cancelled', value: Number(stats.cancelled_missions || 0), tone: 'rose', icon: <TrashIcon className="h-4 w-4" /> },
    { label: 'Conversations', value: Number(stats.total_conversations || 0), tone: 'violet', icon: <MessageIcon className="h-4 w-4" /> },
    { label: 'Reviews', value: Number(stats.reviews_count || 0), tone: 'blue', icon: <StarIcon className="h-4 w-4" /> },
    { label: 'Note moyenne', value: Number(stats.avg_rating || 0).toFixed(1), tone: 'amber', icon: <StarIcon className="h-4 w-4" /> },
  ];

  const missionStatutEntries = Object.entries({
    ouverte: stats.open_missions,
    en_cours: stats.ongoing_missions,
    terminee: stats.completed_missions,
    annulee: stats.cancelled_missions,
  }).filter(([, value]) => Number(value || 0) > 0);

  return (
    <PageSection eyebrow="Administration" title="Centre de pilotage" description="Pilotage complet de la plateforme : moderation, suivi, tendances et alertes prioritaires.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {overview.map((item) => <StatCard key={item.label} label={item.label} value={item.value} hint={item.hint} tone={item.tone} icon={item.icon} />)}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <SectionCard title="Sant? de mod?ration" icon={<ShieldIcon className="h-4 w-4" />}>
          <div className="grid gap-3">
            <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-sm">
              <span className="text-slate-600">Active vs suspended</span>
              <span className="font-semibold text-slate-900">{Number(stats.active_users || 0)} / {Number(stats.suspended_users || 0)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-sm">
              <span className="text-slate-600">Archived accounts</span>
              <span className="font-semibold text-slate-900">{Number(stats.archived_users || 0)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-sm">
              <span className="text-slate-600">Double-role accounts</span>
              <span className="font-semibold text-slate-900">{Number(stats.double_roles || 0)}</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Pipeline des missions" icon={<BriefcaseIcon className="h-4 w-4" />}>
          <div className="grid gap-2">
            {missionStatutEntries.length ? missionStatutEntries.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-sm">
                <span className="capitalize text-slate-600">{label.replace('_', ' ')}</span>
                <span className="font-semibold text-slate-900">{Number(value || 0)}</span>
              </div>
            )) : <p className="text-sm text-slate-500">Aucune mission disponible.</p>}
          </div>
        </SectionCard>

        <SectionCard title="Meilleurs profils" icon={<StarIcon className="h-4 w-4" />}>
          <div className="grid gap-3">
            {stats.top_freelancer ? (
              <div className="rounded-xl border border-slate-100 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Meilleur freelance</p>
                <p className="mt-2 font-semibold text-slate-900">{buildFullName(stats.top_freelancer)}</p>
                <p className="text-sm text-slate-600">{stats.top_freelancer.titre_professionnel || 'Profil freelance'}</p>
                <p className="mt-1 text-sm text-slate-700">Nonte: {Number(stats.top_freelancer.note_moyenne || 0).toFixed(1)}</p>
              </div>
            ) : null}
            {stats.top_mission ? (
              <div className="rounded-xl border border-slate-100 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Derni?re mission</p>
                <p className="mt-2 font-semibold text-slate-900">{stats.top_mission.titre}</p>
                <p className="text-sm text-slate-600 capitalize">{stats.top_mission.statut || 'ouverte'}</p>
                <p className="mt-1 text-sm text-slate-700">Budget: {Number(stats.top_mission.budget_max || stats.top_mission.budget_min || 0)} Ar</p>
              </div>
            ) : null}
          </div>
        </SectionCard>
      </div>
    </PageSection>
  );
}
export function AdminFreelancersView({ freelancers = [], onRefresh, onSetStatus, onDelete, onOpenProfile }) {
  return (
    <PageSection eyebrow="Administration" title="Freelances" description="Profils, statut et actions de mod?ration.">
      <Panel className="overflow-x-auto p-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>{freelancers.length} profiles</span>
          {onRefresh ? <SecondaryButton size="sm" onClick={onRefresh}>Rafraîchir</SecondaryButton> : null}
        </div>
        {freelancers.length ? (
          <table className="w-full min-w-[1080px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Freelance</th>
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3">Nonte</th>
                <th className="px-4 py-3">Tarifs</th>
                <th className="px-4 py-3">Ville</th>
                <th className="px-4 py-3">R?les</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {freelancers.map((row) => {
                const archived = row.statut_compte === 'archive';
                const suspended = row.statut_compte === 'suspendu';
                const rateType = row.tarif_type || 'heure';
                const rateValue = getFreelanceRateValue(row, rateType);

                return (
                  <tr key={row.id} className="border-b border-slate-100">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{buildFullName(row) || row.email}</div>
                      <div className="text-xs text-slate-500">{row.email}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{row.titre_professionnel || '—'}</td>
                    <td className="px-4 py-3 text-slate-700">{Number(row.note_moyenne || 0).toFixed(1)} / 5 ({row.total_avis ?? 0})</td>
                    <td className="px-4 py-3 text-slate-700">{rateValue > 0 ? `${rateValue} Ar / ${getFreelanceRateLabel(rateType)}` : '—'}</td>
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
          <div className="p-8"><EmptyState title="Non freelancers" text="Rafraichissez les donnees pour charger la moderation." /></div>
        )}
      </Panel>
    </PageSection>
  );
}

export function AdminClientsView({ clients = [], onRefresh, onSetStatus, onDelete, onOpenProfile }) {
  return (
    <PageSection eyebrow="Administration" title="Clients" description="Profils clients et actions de mod?ration.">
      <Panel className="overflow-x-auto p-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>{clients.length} profiles</span>
          {onRefresh ? <SecondaryButton size="sm" onClick={onRefresh}>Rafraîchir</SecondaryButton> : null}
        </div>
        {clients.length ? (
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Entreprise</th>
                <th className="px-4 py-3">Ville</th>
                <th className="px-4 py-3">News</th>
                <th className="px-4 py-3">R?les</th>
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

export function AdminConversationsView({ conversations = [], onRefresh, onOpenConversation, onOpenConversationDetail }) {
  return (
    <PageSection eyebrow="Administration" title="Discussions" description="Toutes les conversations actives avec des libell?s clairs des interlocuteurs.">
      <Panel className="overflow-x-auto p-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>{conversations.length} conversations</span>
          {onRefresh ? <SecondaryButton size="sm" onClick={onRefresh}>Rafraîchir</SecondaryButton> : null}
        </div>
        {conversations.length ? (
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Label</th>
                <th className="px-4 py-3">Participants</th>
                <th className="px-4 py-3">Updated</th>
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
                  <td className="px-4 py-3 text-slate-500">{row.updated_at ? formatDateTime(row.updated_at) : '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      {onOpenConversationDetail ? <SecondaryButton size="sm" onClick={() => onOpenConversationDetail(row.id)}>Aperçu</SecondaryButton> : null}
                      {onOpenConversation ? <SecondaryButton size="sm" onClick={() => onOpenConversation(row.id)}>Ouvrir</SecondaryButton> : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8"><EmptyState title="Non conversations" text="Aucune discussion disponible pour la moderation." /></div>
        )}
      </Panel>
    </PageSection>
  );
}

export function AdminMissionsView({ missions = [], onRefresh, onOpenMission, onDeleteMission }) {
  return (
    <PageSection eyebrow="Administration" title="Missions" description="Catalogue complet des missions pour contr?le et mod?ration.">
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
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Budget</th>
                <th className="px-4 py-3">Location</th>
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
    scope: 'all',
    query: '',
    status: '',
    city: '',
    country: '',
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

  const filteredFreelances = useMemo(() => freelancers.filter((row) => {
    const rateType = row.tarif_type || 'heure';
    const rateValue = getFreelanceRateValue(row, rateType);
    const tags = [row.email, buildFullName(row), row.titre_professionnel, row.description, row.ville, row.pays, row.roles, row.domaines, row.competences];

    return (
      matchesText(tags, query) &&
      (!filters.status || row.statut_compte === filters.status) &&
      (!filters.city || normalizeText(row.ville) === normalizeText(filters.city)) &&
      (!filters.country || normalizeText(row.pays) === normalizeText(filters.country)) &&
      (!filters.rateType || normalizeText(rateType) === normalizeText(filters.rateType)) &&
      (!filters.availability || normalizeText(row.disponibilite) === normalizeText(filters.availability)) &&
      (!filters.doubleRole || (filters.doubleRole === 'true' ? isDoubleRole(row) : !isDoubleRole(row))) &&
      matchesRange(row.note_moyenne, filters.minRating, filters.maxRating) &&
      matchesRange(rateValue, filters.minRate, filters.maxRate)
    );
  }), [freelancers, query, filters]);

  const filteredClients = useMemo(() => clients.filter((row) => {
    const tags = [row.email, buildFullName(row), row.nom_affichage, row.entreprise, row.ville, row.pays, row.roles];
    return (
      matchesText(tags, query) &&
      (!filters.status || row.statut_compte === filters.status) &&
      (!filters.city || normalizeText(row.ville) === normalizeText(filters.city)) &&
      (!filters.country || normalizeText(row.pays) === normalizeText(filters.country)) &&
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
    const tags = [row.titre, row.description, row.owner_name, row.ville, row.pays, row.domaines, row.domaine, row.statut];
    const dateFrom = filters.dateFrom ? parseDate(filters.dateFrom) : null;
    const dateTo = filters.dateTo ? parseDate(filters.dateTo) : null;
    const matchesDateFrom = !dateFrom || (publishedAt && publishedAt >= dateFrom) || (startsAt && startsAt >= dateFrom) || (endsAt && endsAt >= dateFrom);
    const matchesDateTo = !dateTo || (publishedAt && publishedAt <= dateTo) || (startsAt && startsAt <= dateTo) || (endsAt && endsAt <= dateTo);

    return (
      matchesText(tags, query) &&
      (!filters.status || row.statut === filters.status) &&
      (!filters.city || normalizeText(row.ville) === normalizeText(filters.city)) &&
      (!filters.country || normalizeText(row.pays) === normalizeText(filters.country)) &&
      (!filters.domain || normalizeText(row.domaine || row.domaines).includes(normalizeText(filters.domain))) &&
      matchesBooleanFilter(filters.newsVisible, row.visible_dans_actualites) &&
      matchesRange(budget, filters.minBudget, filters.maxBudget) &&
      matchesDateFrom &&
      matchesDateTo
    );
  }), [missions, query, filters]);

  const scopeItems = {
    all: { freelancers: filteredFreelances, clients: filteredClients, missions: filteredMissions },
    freelance: { freelancers: filteredFreelances, clients: [], missions: [] },
    client: { freelancers: [], clients: filteredClients, missions: [] },
    mission: { freelancers: [], clients: [], missions: filteredMissions },
  }[filters.scope] || { freelancers: filteredFreelances, clients: filteredClients, missions: filteredMissions };

  const summary = [
    { label: 'Freelances', value: scopeItems.freelancers.length, tone: 'blue' },
    { label: 'Clients', value: scopeItems.clients.length, tone: 'violet' },
    { label: 'Missions', value: scopeItems.missions.length, tone: 'emerald' },
  ];

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <PageSection eyebrow="Administration" title="Advanced search" description="A full filter matrix with scope switching for freelancers, clients and missions.">
      <Panel className="space-y-4 p-5 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-4">
          <div className="grid gap-2 lg:col-span-2">
            <label className="text-sm font-medium text-slate-700">P?rim?tre</label>
            <SelectInput value={filters.scope} onChange={(event) => updateFilter('scope', event.target.value)}>
              <option value="all">Toutes les interfaces</option>
              <option value="freelance">Freelances</option>
              <option value="client">Clients</option>
              <option value="mission">Missions</option>
            </SelectInput>
          </div>
          <div className="grid gap-2 lg:col-span-2">
            <label className="text-sm font-medium text-slate-700">Recherche globale</label>
            <TextInput value={filters.query} onChange={(event) => updateFilter('query', event.target.value)} placeholder="Name, company, title, city, domain, keyword..." />
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Statut</label>
            <SelectInput value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              <option value="">Tous</option>
              <option value="actif">Active</option>
              <option value="suspendu">Suspended</option>
              <option value="archive">Archived</option>
              <option value="ouverte">Mission open</option>
              <option value="en_cours">Mission ongoing</option>
              <option value="terminee">Mission completed</option>
              <option value="annulee">Mission cancelled</option>
            </SelectInput>
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Ville</label>
            <TextInput value={filters.city} onChange={(event) => updateFilter('city', event.target.value)} placeholder="Antananarivo..." />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Pays</label>
            <TextInput value={filters.country} onChange={(event) => updateFilter('country', event.target.value)} placeholder="Madagascar..." />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">Double role</label>
            <SelectInput value={filters.doubleRole} onChange={(event) => updateFilter('doubleRole', event.target.value)}>
              <option value="">Tous</option>
              <option value="true">Oui</option>
              <option value="false">Non</option>
            </SelectInput>
          </div>
        </div>

        {filters.scope === 'freelance' || filters.scope === 'all' ? (
          <div className="grid gap-3 lg:grid-cols-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Disponibilit?</label>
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
                <option value="heure">Hour</option>
                <option value="jour">Day</option>
                <option value="projet">Project</option>
              </SelectInput>
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Nonte min</label>
              <TextInput type="number" min="0" max="5" step="0.1" value={filters.minRating} onChange={(event) => updateFilter('minRating', event.target.value)} />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Nonte max</label>
              <TextInput type="number" min="0" max="5" step="0.1" value={filters.maxRating} onChange={(event) => updateFilter('maxRating', event.target.value)} />
            </div>
          </div>
        ) : null}

        {filters.scope === 'freelance' || filters.scope === 'all' ? (
          <div className="grid gap-3 lg:grid-cols-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Tarif min</label>
              <TextInput type="number" min="0" step="1" value={filters.minRate} onChange={(event) => updateFilter('minRate', event.target.value)} />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Tarif max</label>
              <TextInput type="number" min="0" step="1" value={filters.maxRate} onChange={(event) => updateFilter('maxRate', event.target.value)} />
            </div>
            <div className="grid gap-2 lg:col-span-2">
              <label className="text-sm font-medium text-slate-700">Focus freelance</label>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">La recherche combine titre, domaines, comp?tences, statut et fourchettes de tarifs.</div>
            </div>
          </div>
        ) : null}

        {filters.scope === 'client' || filters.scope === 'all' ? (
          <div className="grid gap-3 lg:grid-cols-3">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Visibilit? actualit?s</label>
              <SelectInput value={filters.newsVisible} onChange={(event) => updateFilter('newsVisible', event.target.value)}>
                <option value="">Tous</option>
                <option value="true">Visible</option>
                <option value="false">Masqu?</option>
              </SelectInput>
            </div>
            <div className="grid gap-2 lg:col-span-2">
              <label className="text-sm font-medium text-slate-700">Focus client / entreprise</label>
              <TextInput value={filters.company} onChange={(event) => updateFilter('company', event.target.value)} placeholder="Entreprise name..." />
            </div>
          </div>
        ) : null}

        {filters.scope === 'mission' || filters.scope === 'all' ? (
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
              <label className="text-sm font-medium text-slate-700">Visibilit? actualit?s</label>
              <SelectInput value={filters.newsVisible} onChange={(event) => updateFilter('newsVisible', event.target.value)}>
                <option value="">Tous</option>
                <option value="true">Visible</option>
                <option value="false">Masqu?</option>
              </SelectInput>
            </div>
          </div>
        ) : null}

        {filters.scope === 'mission' || filters.scope === 'all' ? (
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
              <label className="text-sm font-medium text-slate-700">Mission focus</label>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">Vous pouvez combiner ville, pays, domaine, budget, statut, visibilit? et plage de dates.</div>
            </div>
          </div>
        ) : null}

        <div className="grid gap-3 md:grid-cols-3">
          {summary.map((item) => <StatCard key={item.label} label={item.label} value={item.value} tone={item.tone} />)}
        </div>

        <div className="space-y-4">
          {filters.scope !== 'client' && scopeItems.freelancers.length ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Freelances</p>
              <div className="grid gap-3 xl:grid-cols-2">
                {scopeItems.freelancers.map((row) => (
                  <ResultCard
                    key={row.id}
                    title={buildFullName(row) || row.email}
                    subtitle={row.titre_professionnel || 'Freelance'}
                    meta={`${row.ville || 'Unknown city'} · ${row.pays || 'Unknown country'} · ${Number(row.note_moyenne || 0).toFixed(1)} / 5`}
                    tone="blue"
                    icon={<SparkIcon className="h-4 w-4" />}
                    onOpen={onOpenFreelancer ? () => onOpenFreelancer(row.id) : null}
                    actions={[
                      <Badge key="role" tone="blue">{row.roles || 'freelance'}</Badge>,
                      <Badge key="rate" tone="amber">{(() => {
                        const rateType = row.tarif_type || 'heure';
                        const rateValue = getFreelanceRateValue(row, rateType);
                        return rateValue > 0 ? `${rateValue} Ar / ${getFreelanceRateLabel(rateType)}` : 'Pas de tarif';
                      })()}</Badge>,
                    ]}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {filters.scope !== 'freelance' && scopeItems.clients.length ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Clients</p>
              <div className="grid gap-3 xl:grid-cols-2">
                {scopeItems.clients.map((row) => (
                  <ResultCard
                    key={row.id}
                    title={row.nom_affichage || buildFullName(row) || row.email}
                    subtitle={row.entreprise || 'Client'}
                    meta={`${row.ville || 'Unknown city'} · ${row.pays || 'Unknown country'}`}
                    tone="violet"
                    icon={<UserIcon className="h-4 w-4" />}
                    onOpen={onOpenClient ? () => onOpenClient(row.id) : null}
                    actions={[
                      <Badge key="status" tone="violet">{row.statut_compte || 'actif'}</Badge>,
                      <Badge key="news" tone={row.visible_dans_actualites ? 'emerald' : 'slate'}>{row.visible_dans_actualites ? 'News visible' : 'News hidden'}</Badge>,
                    ]}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {filters.scope !== 'client' && scopeItems.missions.length ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Missions</p>
              <div className="grid gap-3 xl:grid-cols-2">
                {scopeItems.missions.map((row) => (
                  <ResultCard
                    key={row.id}
                    title={row.titre}
                    subtitle={row.owner_name || 'Mission owner'}
                    meta={`${[row.pays, row.ville].filter(Boolean).join(' / ') || 'Unknown location'} · ${Number(row.budget_max || row.budget_min || row.budget || 0)} Ar`}
                    tone="emerald"
                    icon={<BriefcaseIcon className="h-4 w-4" />}
                    onOpen={onOpenMission ? () => onOpenMission(row.id) : null}
                    actions={[
                      <Badge key="status" tone="emerald">{row.statut || 'ouverte'}</Badge>,
                      <Badge key="news" tone={row.visible_dans_actualites ? 'blue' : 'slate'}>{row.visible_dans_actualites ? 'News visible' : 'News hidden'}</Badge>,
                    ]}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {!scopeItems.freelancers.length && !scopeItems.clients.length && !scopeItems.missions.length ? (
            <EmptyState title="Aucun r?sultat" text="Essayez d ?largir les filtres ou de changer le p?rim?tre de recherche." />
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
  const title = kind === 'freelancer' ? 'D?tails freelance' : kind === 'client' ? 'D?tails client' : kind === 'mission' ? 'D?tails mission' : 'D?tails conversation';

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
              <InfoRow label="T?l?phone" value={data.telephone || '—'} />
              <InfoRow label="Date de naissance" value={data.date_naissance ? formatDate(data.date_naissance) : '—'} />
              <InfoRow label="Ville" value={data.location?.ville || '—'} />
              <InfoRow label="Pays" value={data.location?.pays || '—'} />
            </div>
            <SectionCard title="Bio" icon={<InfoIcon className="h-4 w-4" />}>
              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{data.bio || '—'}</p>
            </SectionCard>
          </div>

          <div className="space-y-4">
            <SectionCard title="Location" icon={<LocationIcon className="h-4 w-4" />}>
              <div className="grid gap-2 text-sm text-slate-700">
                <InfoRow label="Adresse" value={data.location?.adresse || '—'} />
                <InfoRow label="Code postal" value={data.location?.code_postal || '—'} />
                <InfoRow label="Latitude" value={data.location?.latitude ?? '—'} />
                <InfoRow label="Longitude" value={data.location?.longitude ?? '—'} />
              </div>
            </SectionCard>

            {data.clientProfile ? (
              <SectionCard title="Client profile" icon={<BriefcaseIcon className="h-4 w-4" />}>
                <div className="grid gap-2 text-sm text-slate-700">
                  <InfoRow label="Nom affich?" value={data.clientProfile.nom_affichage || '—'} />
                  <InfoRow label="Entreprise" value={data.clientProfile.entreprise || '—'} />
                  <InfoRow label="Visibilit? actualit?s" value={data.clientProfile.visible_dans_actualites ? 'Oui' : 'Non'} />
                </div>
              </SectionCard>
            ) : null}

            {data.freelanceProfile ? (
              <SectionCard title="Freelance profile" icon={<SparkIcon className="h-4 w-4" />}>
                <div className="grid gap-2 text-sm text-slate-700">
                  <InfoRow label="Titre" value={data.freelanceProfile.titre_professionnel || '—'} />
                  <InfoRow label="Disponibilit?" value={data.freelanceProfile.disponibilite || '—'} />
                  <InfoRow label="Domaines" value={(data.freelanceProfile.domaines || []).join(', ') || '—'} />
                  <InfoRow label="Comp?tences" value={(data.freelanceProfile.competences || []).join(', ') || '—'} />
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
                <Badge tone="blue">{data.visible_dans_actualites ? 'Visible dans les actualit?s' : 'Masqu? des actualit?s'}</Badge>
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
            <SectionCard title="D?tails de la mission" icon={<ChartIcon className="h-4 w-4" />}>
              <div className="grid gap-2 text-sm text-slate-700">
                <InfoRow label="Owner" value={buildFullName(data.owner) || '—'} />
                <InfoRow label="ID propri?taire" value={data.owner?.id || '—'} />
                <InfoRow label="Location" value={[data.pays, data.ville, data.code_postal].filter(Boolean).join(' / ') || '—'} />
                <InfoRow label="Domaine" value={data.domaine || '—'} />
                <InfoRow label="Budget" value={data.budget ? `${data.budget} Ar` : '—'} />
                <InfoRow label="Publication" value={data.date_publication ? formatDateTime(data.date_publication) : '—'} />
                <InfoRow label="Period" value={formatDateRange(data.date_debut_prevue, data.date_fin_prevue)} />
                <InfoRow label="Deadline" value={data.delai_estime || '—'} />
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
            <SectionCard title="D?tails de la conversation" icon={<MessageIcon className="h-4 w-4" />}>
              <div className="grid gap-2 text-sm text-slate-700">
                <InfoRow label="ID" value={data.id || '—'} />
                <InfoRow label="Mission" value={data.mission_id || '—'} />
                <InfoRow label="Autre utilisateur" value={data.other_user_id || '—'} />
                <InfoRow label="Participants" value={data.participant_labels || (Array.isArray(data.participants) ? data.participants.map((participant) => buildFullName(participant) || `Utilisateur #${participant.id}`).join(' / ') : '—')} />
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

