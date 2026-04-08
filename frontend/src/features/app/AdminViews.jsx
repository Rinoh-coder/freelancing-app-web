import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';
import { useMemo, useState } from 'react';

export function AdminDashboardView() {
  return (
    <PageSection
      eyebrow="Administration"
      title="Tableau de bord"
      description="Espace reserve aux comptes administrateur. Les actions sensibles passent par l API securisee /api/admin."
    >
      <Panel className="p-6 shadow-sm">
        <p className="text-sm leading-6 text-slate-600">
          Utilisez la section Utilisateurs pour un apercu des comptes. La moderation avancee (missions, signalements, actualites) est exposee cote API
          admin et pourra etre branchee ici progressivement.
        </p>
      </Panel>
    </PageSection>
  );
}

export function AdminUsersView({ adminUsers }) {
  return (
    <PageSection
      eyebrow="Administration"
      title="Utilisateurs"
      description="Liste fournie par l endpoint admin (donnees reelles des que le backend renvoie des lignes)."
    >
      <Panel className="overflow-x-auto p-0 shadow-sm">
        {(adminUsers || []).length > 0 ? (
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Email / info</th>
              </tr>
            </thead>
            <tbody>
              {adminUsers.map((row) => (
                <tr key={row.id || row.email || Math.random()} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{row.id ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{row.email ?? JSON.stringify(row)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8">
            <EmptyState title="Aucun utilisateur liste" text="L API admin renvoie encore une liste vide ; branchez la requete SQL cote serveur pour remplir ce tableau." />
          </div>
        )}
      </Panel>
    </PageSection>
  );
}

export function AdminFreelancersView({ freelancers = [], onRefresh }) {
  return (
    <PageSection eyebrow="Administration" title="Freelances" description="Vue moderation : notes, disponibilite, engagements.">
      <Panel className="overflow-x-auto p-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>{freelancers.length} profils</span>
          {onRefresh ? <SecondaryButton size="sm" onClick={onRefresh}>Rafraichir</SecondaryButton> : null}
        </div>
        {freelancers.length ? (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Freelance</th>
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3">Note</th>
                <th className="px-4 py-3">Disponibilite</th>
                <th className="px-4 py-3">Ville</th>
              </tr>
            </thead>
            <tbody>
              {freelancers.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{[row.prenom, row.nom].filter(Boolean).join(' ') || row.email}</td>
                  <td className="px-4 py-3 text-slate-700">{row.titre_professionnel || '—'}</td>
                  <td className="px-4 py-3 text-slate-700">{Number(row.note_moyenne || 0).toFixed(1)} ({row.total_avis ?? 0})</td>
                  <td className="px-4 py-3 text-slate-700 capitalize">{row.disponibilite || 'disponible'}</td>
                  <td className="px-4 py-3 text-slate-500">{row.ville || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8">
            <EmptyState title="Aucun freelance" text="Connectez-vous avec un compte admin et rafraichissez les donnees." />
          </div>
        )}
      </Panel>
    </PageSection>
  );
}

export function AdminClientsView({ clients = [], onRefresh }) {
  return (
    <PageSection eyebrow="Administration" title="Clients" description="Profiles clients visibles et moderables.">
      <Panel className="overflow-x-auto p-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>{clients.length} clients</span>
          {onRefresh ? <SecondaryButton size="sm" onClick={onRefresh}>Rafraichir</SecondaryButton> : null}
        </div>
        {clients.length ? (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Entreprise</th>
                <th className="px-4 py-3">Ville</th>
                <th className="px-4 py-3">Visibilite actus</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{row.nom_affichage || [row.prenom, row.nom].join(' ')}</td>
                  <td className="px-4 py-3 text-slate-700">{row.entreprise || '—'}</td>
                  <td className="px-4 py-3 text-slate-500">{row.ville || '—'}</td>
                  <td className="px-4 py-3 text-slate-700">{row.visible_dans_actualites ? 'Oui' : 'Non'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8">
            <EmptyState title="Aucun client" text="Rien a afficher pour le moment." />
          </div>
        )}
      </Panel>
    </PageSection>
  );
}

export function AdminConversationsView({ conversations = [], onRefresh, onOpenConversation }) {
  return (
    <PageSection eyebrow="Administration" title="Discussions" description="Vue de moderation des conversations actives.">
      <Panel className="overflow-x-auto p-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>{conversations.length} conversations</span>
          {onRefresh ? <SecondaryButton size="sm" onClick={onRefresh}>Rafraichir</SecondaryButton> : null}
        </div>
        {conversations.length ? (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3">Participants</th>
                <th className="px-4 py-3">Maj</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {conversations.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-semibold text-slate-900">#{row.id}</td>
                  <td className="px-4 py-3 text-slate-700">{row.type_conversation}</td>
                  <td className="px-4 py-3 text-slate-700">{row.titre || '—'}</td>
                  <td className="px-4 py-3 text-slate-700">{row.participants || 0}</td>
                  <td className="px-4 py-3 text-slate-500">{row.updated_at ? new Date(row.updated_at).toLocaleString() : '—'}</td>
                  <td className="px-4 py-3 text-right">
                    {onOpenConversation ? <SecondaryButton size="sm" onClick={() => onOpenConversation(row.id)}>Ouvrir</SecondaryButton> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8">
            <EmptyState title="Aucune conversation" text="Les conversations apparaitront ici pour la moderation admin." />
          </div>
        )}
      </Panel>
    </PageSection>
  );
}

export function AdminMissionsView({ missions = [], onRefresh }) {
  return (
    <PageSection eyebrow="Administration" title="Missions" description="Liste complete des missions pour moderation.">
      <Panel className="overflow-x-auto p-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>{missions.length} missions</span>
          {onRefresh ? <SecondaryButton size="sm" onClick={onRefresh}>Rafraichir</SecondaryButton> : null}
        </div>
        {missions.length ? (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3">Auteur</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Pays / Ville</th>
                <th className="px-4 py-3">Budget</th>
              </tr>
            </thead>
            <tbody>
              {missions.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-semibold text-slate-900">{row.titre}</td>
                  <td className="px-4 py-3 text-slate-700">{row.owner_name || '—'}</td>
                  <td className="px-4 py-3 text-slate-700 capitalize">{row.statut}</td>
                  <td className="px-4 py-3 text-slate-500">{[row.pays, row.ville].filter(Boolean).join(' / ') || '—'}</td>
                  <td className="px-4 py-3 text-slate-700">{row.budget ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8">
            <EmptyState title="Aucune mission" text="Pas de mission a afficher." />
          </div>
        )}
      </Panel>
    </PageSection>
  );
}

export function AdminSearchView({ freelancers = [], clients = [], missions = [] }) {
  const [term, setTerm] = useState('');
  const normalized = term.trim().toLowerCase();

  const results = useMemo(() => {
    if (!normalized) return { freelancers, clients, missions };
    const matcher = (value) => String(value || '').toLowerCase().includes(normalized);
    return {
      freelancers: freelancers.filter((f) => matcher(f.titre_professionnel) || matcher(f.nom) || matcher(f.prenom) || (f.domaines || []).some(matcher)),
      clients: clients.filter((c) => matcher(c.nom) || matcher(c.prenom) || matcher(c.nom_affichage) || matcher(c.entreprise)),
      missions: missions.filter((m) => matcher(m.titre) || matcher(m.statut) || matcher(m.ville) || matcher(m.pays)),
    };
  }, [normalized, freelancers, clients, missions]);

  return (
    <PageSection eyebrow="Administration" title="Recherche avancée" description="Recherche globale admin sur freelances, clients et missions.">
      <Panel className="space-y-4 p-5 shadow-sm">
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700">Terme de recherche</label>
          <TextInput value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Nom, email, titre, ville, mission..." />
        </div>
        <div className="grid gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Freelances ({results.freelancers.length})</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {results.freelancers.map((f) => (
              <div key={f.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                <p className="text-sm font-semibold text-slate-900">{[f.prenom, f.nom].filter(Boolean).join(' ') || f.email}</p>
                <p className="text-xs text-slate-600">{f.titre_professionnel}</p>
                <p className="text-xs text-slate-500">{[f.ville, f.pays].filter(Boolean).join(' · ')}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Clients ({results.clients.length})</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {results.clients.map((c) => (
              <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                <p className="text-sm font-semibold text-slate-900">{c.nom_affichage || [c.prenom, c.nom].filter(Boolean).join(' ')}</p>
                <p className="text-xs text-slate-600">{c.entreprise || '—'}</p>
                <p className="text-xs text-slate-500">{[c.ville, c.pays].filter(Boolean).join(' · ')}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Missions ({results.missions.length})</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {results.missions.map((m) => (
              <div key={m.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                <p className="text-sm font-semibold text-slate-900">{m.titre}</p>
                <p className="text-xs text-slate-600 capitalize">{m.statut}</p>
                <p className="text-xs text-slate-500">{[m.pays, m.ville].filter(Boolean).join(' · ')}</p>
              </div>
            ))}
          </div>
        </div>
      </Panel>
    </PageSection>
  );
}
