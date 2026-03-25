import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';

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
