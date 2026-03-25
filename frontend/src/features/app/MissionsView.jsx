import { useMemo, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { TextArea } from '../../components/ui/TextArea.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { formatDate, formatDateRange } from '../../utils/date.js';

export function MissionsView({ missions, missionForm, setMissionForm, handleCreateMission, currentUser, workspaceKind, allowMissionCreate = true }) {
  const [selectedMissionId, setSelectedMissionId] = useState(null);
  const currentMissions = missions
    .filter((mission) => ['ouverte', 'en_cours'].includes(mission.statut))
    .filter((mission) => {
      if (workspaceKind === 'client') return Number(mission.owner?.id) === Number(currentUser?.id);
      if (workspaceKind === 'freelance') return (mission.participants || []).some((participant) => Number(participant.id) === Number(currentUser?.id));
      return true;
    });
  const selectedMission = useMemo(
    () => currentMissions.find((mission) => Number(mission.id) === Number(selectedMissionId)) || null,
    [currentMissions, selectedMissionId]
  );

  return (
    <PageSection
      eyebrow="Missions"
      title={allowMissionCreate ? 'Publier et suivre les missions' : 'Missions sur la plateforme'}
      description={
        allowMissionCreate
          ? 'Consultez vos missions et ouvrez le formulaire uniquement lorsque vous voulez en publier une nouvelle.'
          : 'Consultez uniquement les missions auxquelles vous participez. La creation reste reservee aux comptes client.'
      }
      actions={
        allowMissionCreate ? (
          <SecondaryButton
            type="button"
            onClick={() => setMissionForm((current) => ({ ...current, _showForm: !current._showForm }))}
          >
            {missionForm._showForm ? 'Masquer le formulaire' : 'Creer une mission'}
          </SecondaryButton>
        ) : null
      }
    >
      <div className={`grid gap-4 ${allowMissionCreate ? 'xl:grid-cols-[420px_minmax(0,1fr)]' : ''}`}>
        {allowMissionCreate && missionForm._showForm ? (
          <Panel className="p-6 shadow-sm">
            <div className="rounded-[22px] bg-[linear-gradient(135deg,rgba(59,130,246,0.08),rgba(255,255,255,0.96),rgba(168,85,247,0.08))] p-4">
              <h3 className="text-lg font-semibold text-slate-900">Nouvelle mission</h3>
              <p className="mt-1 text-sm text-slate-600">Le formulaire enregistre une mission associee a votre compte client.</p>
            </div>
            <form className="mt-5 grid gap-4" onSubmit={handleCreateMission}>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Titre</label>
                  <TextInput value={missionForm.titre} onChange={(event) => setMissionForm({ ...missionForm, titre: event.target.value })} placeholder="Titre de la mission" />
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Description</label>
                  <TextArea value={missionForm.description} onChange={(event) => setMissionForm({ ...missionForm, description: event.target.value })} placeholder="Decrivez clairement le besoin, le livrable et le contexte" rows="5" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-700">Domaine</label>
                  <TextInput value={missionForm.domaine} onChange={(event) => setMissionForm({ ...missionForm, domaine: event.target.value })} placeholder="Domaine" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-700">Ville</label>
                  <TextInput value={missionForm.ville} onChange={(event) => setMissionForm({ ...missionForm, ville: event.target.value })} placeholder="Ville" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-700">Pays</label>
                  <TextInput value={missionForm.pays} onChange={(event) => setMissionForm({ ...missionForm, pays: event.target.value })} placeholder="Pays" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-700">Budget</label>
                  <TextInput value={missionForm.budget} onChange={(event) => setMissionForm({ ...missionForm, budget: event.target.value })} placeholder="Budget" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-700">Date de debut</label>
                  <TextInput type="date" value={missionForm.date_debut_prevue} onChange={(event) => setMissionForm({ ...missionForm, date_debut_prevue: event.target.value })} />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-700">Date de fin</label>
                  <TextInput type="date" value={missionForm.date_fin_prevue} onChange={(event) => setMissionForm({ ...missionForm, date_fin_prevue: event.target.value })} />
                  <p className="text-xs text-slate-500">Laissez vide si la periode n est pas encore determinee.</p>
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Candidatures freelance</label>
                  <SelectInput value={missionForm.applications_open ? 'open' : 'closed'} onChange={(event) => setMissionForm({ ...missionForm, applications_open: event.target.value === 'open' })}>
                    <option value="open">Candidatures autorisees</option>
                    <option value="closed">Candidatures desactivees</option>
                  </SelectInput>
                </div>
              </div>
              <PrimaryButton type="submit">Publier</PrimaryButton>
            </form>
          </Panel>
        ) : null}

        <Panel className="p-6 shadow-sm">
          {selectedMission ? (
            <div className="mb-5 rounded-[24px] border border-slate-200 bg-[linear-gradient(135deg,rgba(59,130,246,0.05),rgba(255,255,255,0.98),rgba(168,85,247,0.07))] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Fiche mission</p>
                  <h3 className="mt-2 text-xl font-semibold text-slate-900">{selectedMission.titre}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{selectedMission.description}</p>
                </div>
                <SecondaryButton type="button" onClick={() => setSelectedMissionId(null)}>Retour a la liste</SecondaryButton>
              </div>
              <div className="mt-4 grid gap-3 text-sm text-slate-600 md:grid-cols-2">
                <p><span className="font-medium text-slate-900">Domaine :</span> {selectedMission.domaine || 'Non renseigne'}</p>
                <p><span className="font-medium text-slate-900">Statut :</span> {selectedMission.statut}</p>
                <p><span className="font-medium text-slate-900">Lieu :</span> {selectedMission.ville || 'N/A'}, {selectedMission.pays || 'Madagascar'}</p>
                <p><span className="font-medium text-slate-900">Budget :</span> {selectedMission.budget || 0}</p>
                <p><span className="font-medium text-slate-900">Date de debut :</span> {formatDate(selectedMission.date_debut_prevue, 'A definir')}</p>
                <p><span className="font-medium text-slate-900">Date de fin :</span> {formatDate(selectedMission.date_fin_prevue, 'Non determinee')}</p>
                <p><span className="font-medium text-slate-900">Candidatures :</span> {selectedMission.applications_open === false ? 'Desactivees' : 'Autorisees'}</p>
                <p><span className="font-medium text-slate-900">Participants :</span> {(selectedMission.participants || []).length}</p>
              </div>
            </div>
          ) : null}
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{allowMissionCreate ? 'Missions en cours' : 'Missions visibles'}</h3>
            <p className="mt-1 text-sm text-slate-600">
              {allowMissionCreate ? 'Uniquement les missions que vous avez creees.' : 'Uniquement les missions auxquelles vous participez.'}
            </p>
          </div>
          <div className="mt-4 grid gap-4">
            {currentMissions.length > 0 ? currentMissions.map((mission) => (
              <button
                key={mission.id}
                type="button"
                onClick={() => setSelectedMissionId(mission.id)}
                className={selectedMissionId === mission.id ? 'rounded-xl border border-blue-200 bg-blue-50 p-5 text-left shadow-sm' : 'rounded-xl border border-slate-200 bg-slate-50 p-5 text-left transition hover:border-blue-200 hover:bg-white hover:shadow-sm'}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h4 className="text-lg font-semibold text-slate-900">{mission.titre}</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{mission.description}</p>
                  </div>
                  <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">{mission.statut}</span>
                </div>
                <div className="mt-4 grid gap-2 text-sm text-slate-600 md:grid-cols-2">
                  <p><span className="font-medium text-slate-900">Domaine :</span> {mission.domaine || 'Non renseigne'}</p>
                  <p><span className="font-medium text-slate-900">Lieu :</span> {mission.ville || 'N/A'}, {mission.pays || 'Madagascar'}</p>
                  <p><span className="font-medium text-slate-900">Publication :</span> {formatDate(mission.date_publication, 'Date non definie')}</p>
                  <p><span className="font-medium text-slate-900">Date limite :</span> {formatDate(mission.date_fin_prevue, 'A definir')}</p>
                  <p><span className="font-medium text-slate-900">Periode :</span> {formatDateRange(mission.date_debut_prevue, mission.date_fin_prevue)}</p>
                  <p><span className="font-medium text-slate-900">Freelances retenus :</span> {(mission.participants || []).length}</p>
                </div>
              </button>
            )) : (
              <EmptyState
                title="Aucune mission a afficher"
                text={allowMissionCreate ? 'Publiez une mission pour la voir ici.' : 'Il n y a aucune mission ouverte ou en cours pour le moment.'}
              />
            )}
          </div>
        </Panel>
      </div>
    </PageSection>
  );
}
