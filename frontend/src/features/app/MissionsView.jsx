import { useEffect, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { CountrySelect } from '../../components/ui/CountrySelect.jsx';
import { TextArea } from '../../components/ui/TextArea.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { BriefcaseIcon, CheckIcon, CloseIcon, LocationIcon, MessageIcon, PencilIcon, PlusIcon, ScrollIcon, SendIcon, SparkIcon, SwordIcon, UserIcon } from '../../components/ui/icons.jsx';
import { formatDate, formatDateRange } from '../../utils/date.js';

function toDateInputValue(value) {
  if (!value) return '';
  const raw = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function MissionsView({ missions, missionForm, setMissionForm, handleCreateMission, handleUpdateMissionVisibility, handleUpdateMission, handleDeleteMission, handleOpenMissionChat, handleListMissionApplications, handleUpdateApplicationStatus, handleContactFreelancer, currentUser, workspaceKind, allowMissionCreate = true }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingMission, setEditingMission] = useState(null);
  const [applicationsOpen, setApplicationsOpen] = useState(false);
  const [applicationsMission, setApplicationsMission] = useState(null);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [applications, setApplications] = useState([]);
  const [editForm, setEditForm] = useState({
    titre: '',
    description: '',
    domaine: '',
    pays: 'Madagascar',
    budget: '',
    date_debut_prevue: '',
    date_fin_prevue: '',
    visible_dans_actualites: true,
  });
  const currentMissions = missions.filter((mission) => {
    if (workspaceKind === 'client') return Number(mission.owner?.id) === Number(currentUser?.id);
    if (workspaceKind === 'freelance') {
      if (!['ouverte', 'en_cours'].includes(mission.statut)) return false;
      return (mission.participants || []).some((participant) => Number(participant.id) === Number(currentUser?.id));
    }
    return true;
  });

  useEffect(() => {
    if (!createOpen && !editOpen && !applicationsOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setCreateOpen(false);
        setEditOpen(false);
        setApplicationsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [createOpen, editOpen, applicationsOpen]);

  function openCreateMission() {
    setCreateOpen(true);
    setMissionForm((current) => ({ ...current, _showForm: true }));
  }

  function closeCreateMission() {
    setCreateOpen(false);
    setMissionForm((current) => ({ ...current, _showForm: false }));
  }

  function openEditMissionFor(mission) {
    if (!mission) return;
    setEditingMission(mission);
    setEditForm({
      titre: mission.titre || '',
      description: mission.description || '',
      domaine: mission.domaine || '',
      pays: mission.pays || 'Madagascar',
      budget: String(mission.budget || ''),
      date_debut_prevue: toDateInputValue(mission.date_debut_prevue),
      date_fin_prevue: toDateInputValue(mission.date_fin_prevue),
      visible_dans_actualites: Boolean(mission.visible_dans_actualites),
    });
    setEditOpen(true);
  }

  function closeEditMission() {
    setEditOpen(false);
    setEditingMission(null);
  }

  async function openApplicationsFor(mission) {
    if (!mission?.id) return;
    setApplicationsMission(mission);
    setApplicationsOpen(true);
    setApplicationsLoading(true);
    try {
      const result = await handleListMissionApplications?.(mission.id);
      setApplications(result?.items || []);
    } finally {
      setApplicationsLoading(false);
    }
  }

  function closeApplications() {
    setApplicationsOpen(false);
    setApplicationsMission(null);
    setApplications([]);
  }

  return (
    <PageSection
      eyebrow="Missions"
      title={allowMissionCreate ? 'Publier et suivre les missions' : 'Missions sur la plateforme'}
      description={
        allowMissionCreate
          ? 'Consultez vos missions existantes ou bien créez-en une nouvelle.'
          : 'Consultez les missions auxquelles vous participez.'
      }
      actions={
        allowMissionCreate ? (
          <IconButton
            type="button"
            title={createOpen ? 'Fermer' : 'Créer une mission'}
            aria-label={createOpen ? 'Fermer' : 'Créer une mission'}
            onClick={() => (createOpen ? closeCreateMission() : openCreateMission())}
            className="transition-all duration-200 hover:scale-105 active:scale-95"
          >
            {createOpen ? <CloseIcon className="h-4.5 w-4.5" /> : <PlusIcon className="h-4.5 w-4.5" />}
          </IconButton>
        ) : null
      }
    >
      {allowMissionCreate && createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6 sm:px-6" role="dialog" aria-modal="true" aria-label="Creation de mission">
          <button type="button" className="absolute inset-0 bg-gradient-to-b from-slate-900/50 to-slate-900/60 backdrop-blur-sm transition-opacity duration-300" aria-label="Fermer" onClick={closeCreateMission} />
          <Panel className="relative max-h-[min(86dvh,820px)] w-full max-w-2xl overflow-auto rounded-2xl border border-slate-200/80 shadow-2xl shadow-slate-200/50 transition-all duration-300 animate-in zoom-in-95 fade-in sm:rounded-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur-md">
              <div className="min-w-0">
                <h3 className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-xl font-semibold text-transparent">Nouvelle mission</h3>
                <p className="mt-1 text-sm text-slate-500">Créez une nouvelle opportunité pour les freelances</p>
              </div>
              <IconButton type="button" title="Fermer" aria-label="Fermer" onClick={closeCreateMission} className="transition-all duration-200 hover:rotate-90">
                <CloseIcon className="h-5 w-5" />
              </IconButton>
            </div>
            <div className="px-6 py-6">
              <form
                className="grid gap-6"
                onSubmit={async (event) => {
                  await handleCreateMission(event);
                  closeCreateMission();
                }}
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="grid gap-2 sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700">Titre de la mission</label>
                    <TextInput 
                      value={missionForm.titre} 
                      onChange={(event) => setMissionForm({ ...missionForm, titre: event.target.value })} 
                      placeholder="Ex: Développement d'une application mobile"
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2 sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700">Description</label>
                    <TextArea 
                      value={missionForm.description} 
                      onChange={(event) => setMissionForm({ ...missionForm, description: event.target.value })} 
                      placeholder="Décrivez clairement le besoin, le livrable attendu et le contexte du projet..." 
                      rows="5"
                      className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                    />
                    <p className="text-xs text-slate-400">Une description détaillée augmente les chances de trouver le bon profil</p>
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Domaine</label>
                    <TextInput 
                      value={missionForm.domaine} 
                      onChange={(event) => setMissionForm({ ...missionForm, domaine: event.target.value })} 
                      placeholder="Développement, Design, Marketing..."
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Pays</label>
                    <CountrySelect 
                      value={missionForm.pays || 'Madagascar'} 
                      onChange={(event) => setMissionForm({ ...missionForm, pays: event.target.value })} 
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Budget (Ar)</label>
                    <TextInput 
                      value={missionForm.budget} 
                      onChange={(event) => setMissionForm({ ...missionForm, budget: event.target.value })} 
                      placeholder="500 000"
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Date de début</label>
                    <TextInput 
                      type="date" 
                      value={missionForm.date_debut_prevue} 
                      onChange={(event) => setMissionForm({ ...missionForm, date_debut_prevue: event.target.value })}
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Date de fin</label>
                    <TextInput 
                      type="date" 
                      value={missionForm.date_fin_prevue} 
                      onChange={(event) => setMissionForm({ ...missionForm, date_fin_prevue: event.target.value })}
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                    <p className="text-xs text-slate-400">Optionnel - laissez vide si la période n'est pas définie</p>
                  </div>
                  <div className="grid gap-2 sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700">Candidatures freelance</label>
                    <SelectInput 
                      value={missionForm.applications_open ? 'open' : 'closed'} 
                      onChange={(event) => setMissionForm({ ...missionForm, applications_open: event.target.value === 'open' })}
                      className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                    >
                      <option value="open">Candidatures autorisées</option>
                      <option value="closed">Candidatures désactivées</option>
                    </SelectInput>
                  </div>
                  <div className="grid gap-2 sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700">Visibilité dans les actualités</label>
                    <SelectInput 
                      value={missionForm.visible_dans_actualites ? 'true' : 'false'} 
                      onChange={(event) => setMissionForm({ ...missionForm, visible_dans_actualites: event.target.value === 'true' })}
                      className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                    >
                      <option value="false">Visible un iquement sur cette page</option>
                      <option value="true">Mettre en avant dans les actualités</option>
                    </SelectInput>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-3 pt-4">
                  <IconButton 
                    type="button" 
                    title="Annuler" 
                    aria-label="Annuler" 
                    onClick={closeCreateMission}
                    className="transition-all duration-200 hover:bg-slate-100"
                  >
                    <CloseIcon className="h-4.5 w-4.5" />
                  </IconButton>
                  <PrimaryButton 
                    type="submit" 
                    className="group relative w-fit overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95"
                  >
                    <span className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></span>
                    <span className="relative flex items-center gap-2">
                      <SendIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      Publier la mission
                    </span>
                  </PrimaryButton>
                </div>
              </form>
            </div>
          </Panel>
        </div>
      ) : null}

      {allowMissionCreate && editOpen && editingMission ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6 sm:px-6" role="dialog" aria-modal="true" aria-label="Modification de mission">
          <button type="button" className="absolute inset-0 bg-gradient-to-b from-slate-900/50 to-slate-900/60 backdrop-blur-sm transition-opacity duration-300" aria-label="Fermer" onClick={closeEditMission} />
          <Panel className="relative max-h-[min(86dvh,820px)] w-full max-w-2xl overflow-auto rounded-2xl border border-slate-200/80 shadow-2xl shadow-slate-200/50 transition-all duration-300 animate-in zoom-in-95 fade-in sm:rounded-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur-md">
              <div className="min-w-0">
                <h3 className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-xl font-semibold text-transparent">Modifier la mission</h3>
                <p className="mt-1 text-sm text-slate-500">Mettez à jour les informations de votre mission</p>
              </div>
              <IconButton type="button" title="Fermer" aria-label="Fermer" onClick={closeEditMission} className="transition-all duration-200 hover:rotate-90">
                <CloseIcon className="h-5 w-5" />
              </IconButton>
            </div>
            <div className="px-6 py-6">
              <form
                className="grid gap-6"
                onSubmit={async (event) => {
                  event.preventDefault();
                  await handleUpdateMission(editingMission.id, {
                    titre: editForm.titre,
                    description: editForm.description,
                    domaine: editForm.domaine,
                    pays: editForm.pays || 'Madagascar',
                    budget: Number(editForm.budget || 0),
                    date_debut_prevue: editForm.date_debut_prevue || null,
                    date_fin_prevue: editForm.date_fin_prevue || null,
                    visible_dans_actualites: editForm.visible_dans_actualites,
                  });
                  closeEditMission();
                }}
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="grid gap-2 sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700">Titre de la mission</label>
                    <TextInput 
                      value={editForm.titre} 
                      onChange={(event) => setEditForm({ ...editForm, titre: event.target.value })} 
                      placeholder="Titre de la mission"
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2 sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700">Description</label>
                    <TextArea 
                      value={editForm.description} 
                      onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} 
                      placeholder="Décrivez clairement le besoin, le livrable et le contexte" 
                      rows="5"
                      className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Domaine</label>
                    <TextInput 
                      value={editForm.domaine} 
                      onChange={(event) => setEditForm({ ...editForm, domaine: event.target.value })} 
                      placeholder="Domaine"
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Pays</label>
                    <CountrySelect 
                      value={editForm.pays || 'Madagascar'} 
                      onChange={(event) => setEditForm({ ...editForm, pays: event.target.value })}
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Budget (Ar)</label>
                    <TextInput 
                      value={editForm.budget} 
                      onChange={(event) => setEditForm({ ...editForm, budget: event.target.value })} 
                      placeholder="Budget"
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Date de début</label>
                    <TextInput 
                      type="date" 
                      value={editForm.date_debut_prevue} 
                      onChange={(event) => setEditForm({ ...editForm, date_debut_prevue: event.target.value })}
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">Date de fin</label>
                    <TextInput 
                      type="date" 
                      value={editForm.date_fin_prevue} 
                      onChange={(event) => setEditForm({ ...editForm, date_fin_prevue: event.target.value })}
                      className="transition-all duration-200 focus:scale-[1.02] focus:shadow-lg"
                    />
                    <p className="text-xs text-slate-400">Laissez vide si la période n'est pas encore déterminée</p>
                  </div>
                  <div className="grid gap-2 sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700">Visibilité dans les actualités</label>
                    <SelectInput 
                      value={editForm.visible_dans_actualites ? 'true' : 'false'} 
                      onChange={(event) => setEditForm({ ...editForm, visible_dans_actualites: event.target.value === 'true' })}
                      className="transition-all duration-200 focus:scale-[1.01] focus:shadow-lg"
                    >
                      <option value="false">Visible uniquement sur cette page</option>
                      <option value="true">Mettre en avant dans les actualités</option>
                    </SelectInput>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-3 pt-4">
                  <IconButton 
                    type="button" 
                    title="Annuler" 
                    aria-label="Annuler" 
                    onClick={closeEditMission}
                    className="transition-all duration-200 hover:bg-slate-100"
                  >
                    <CloseIcon className="h-4.5 w-4.5" />
                  </IconButton>
                  <PrimaryButton 
                    type="submit" 
                    className="group relative w-fit overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95"
                  >
                    <span className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></span>
                    <span className="relative flex items-center gap-2">
                      <SendIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      Enregistrer
                    </span>
                  </PrimaryButton>
                </div>
              </form>
            </div>
          </Panel>
        </div>
      ) : null}

      {allowMissionCreate && applicationsOpen && applicationsMission ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6 sm:px-6" role="dialog" aria-modal="true" aria-label="Candidatures mission">
          <button type="button" className="absolute inset-0 bg-gradient-to-b from-slate-900/50 to-slate-900/60 backdrop-blur-sm transition-opacity duration-300" aria-label="Fermer" onClick={closeApplications} />
          <Panel className="relative max-h-[min(86dvh,820px)] w-full max-w-3xl overflow-auto rounded-2xl border border-slate-200/80 shadow-2xl shadow-slate-200/50 transition-all duration-300 animate-in zoom-in-95 fade-in sm:rounded-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur-md">
              <div className="min-w-0">
                <h3 className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-xl font-semibold text-transparent">Candidatures reçues</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Mission: <span className="font-semibold text-slate-700">{applicationsMission.titre}</span>
                </p>
              </div>
              <IconButton type="button" title="Fermer" aria-label="Fermer" onClick={closeApplications} className="transition-all duration-200 hover:rotate-90">
                <CloseIcon className="h-5 w-5" />
              </IconButton>
            </div>
            <div className="px-6 py-6">
              {applicationsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-blue-600"></div>
                </div>
              ) : applications.length === 0 ? (
                <EmptyState 
                  title="Aucune candidature pour l'instant" 
                  text="Soyez patient, les freelances vont bientôt postuler à votre mission." 
                />
              ) : (
                <div className="grid gap-4">
                  {applications.map((application) => (
                    <Panel 
                      key={application.id} 
                      className="group overflow-hidden rounded-xl border border-slate-200/80 transition-all duration-300 hover:shadow-lg hover:border-slate-300/80 hover:-translate-y-0.5"
                    >
                      <div className="p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-indigo-100">
                                <UserIcon className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="text-base font-semibold text-slate-900">
                                  {application.prenom ? `${application.prenom} ` : ''}{application.nom}
                                </p>
                                <div className="mt-1 flex items-center gap-2">
                                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    application.statut === 'retenue' ? 'bg-green-100 text-green-700' :
                                    application.statut === 'refusee' ? 'bg-red-100 text-red-700' :
                                    'bg-amber-100 text-amber-700'
                                  }`}>
                                    {application.statut === 'retenue' && '✓ Acceptée'}
                                    {application.statut === 'refusee' && '✗ Refusée'}
                                    {application.statut === 'envoyee' && '⏳ En attente'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            {application.message ? (
                              <div className="mt-3 rounded-lg bg-slate-50 p-3">
                                <p className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed">
                                  "{application.message}"
                                </p>
                              </div>
                            ) : null}
                          </div>
                          <div className="flex items-center gap-2">
                            <IconButton
                              type="button"
                              title="Contacter"
                              aria-label="Contacter"
                              onClick={async () => {
                                const displayName = `${application.prenom || ''} ${application.nom || ''}`.trim() || 'Freelance';
                                await handleContactFreelancer?.(application.freelance_id, displayName);
                              }}
                              className="transition-all duration-200 hover:scale-110 hover:bg-blue-50"
                            >
                              <MessageIcon className="h-5 w-5" />
                            </IconButton>
                            {application.statut === 'envoyee' ? (
                              <>
                                <IconButton
                                  type="button"
                                  title="Accepter"
                                  aria-label="Accepter"
                                  tone="primary"
                                  onClick={async () => {
                                    await handleUpdateApplicationStatus?.(application.id, 'retenue');
                                    await openApplicationsFor(applicationsMission);
                                  }}
                                  className="transition-all duration-200 hover:scale-110 hover:shadow-md"
                                >
                                  <CheckIcon className="h-5 w-5" />
                                </IconButton>
                                <IconButton
                                  type="button"
                                  title="Refuser"
                                  aria-label="Refuser"
                                  tone="danger"
                                  onClick={async () => {
                                    await handleUpdateApplicationStatus?.(application.id, 'refusee');
                                    await openApplicationsFor(applicationsMission);
                                  }}
                                  className="transition-all duration-200 hover:scale-110 hover:shadow-md"
                                >
                                  <CloseIcon className="h-5 w-5" />
                                </IconButton>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </Panel>
                  ))}
                </div>
              )}
            </div>
          </Panel>
        </div>
      ) : null}

      <div className="grid gap-6">
        <Panel className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-lg shadow-slate-200/30 backdrop-blur-sm transition-all duration-300">
          <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50/50 to-white px-6 py-5">
            <div>
              <h3 className="flex items-center gap-2 text-xl font-semibold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                <ScrollIcon className="h-5 w-5 text-blue-600" />
                {allowMissionCreate ? 'Mes missions' : 'Missions visibles'}
              </h3>
              <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">
                {allowMissionCreate 
                  ? 'Gérez l\'ensemble des missions que vous avez créées et suivez leur évolution.' 
                  : 'Découvrez les missions auxquelles vous participez activement.'}
              </p>
            </div>
          </div>
          <div className="p-6">
            <div className="grid gap-5">
              {currentMissions.length > 0 ? currentMissions.map((mission) => (
                <div key={mission.id} className="group/mission">
                  <Panel className="overflow-hidden rounded-xl border border-slate-200/80 transition-all duration-300 hover:shadow-xl hover:border-slate-300/80 hover:-translate-y-1 hover:bg-white">
                    <div className="border-b border-slate-100/80 bg-gradient-to-r from-slate-50/30 to-transparent px-6 py-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-600 backdrop-blur-sm transition-all duration-200 group-hover/mission:border-blue-200 group-hover/mission:bg-blue-50/50">
                              <ScrollIcon className="h-3 w-3" />
                              Mission
                            </div>
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-medium text-slate-600 backdrop-blur-sm">
                              <SwordIcon className="h-3 w-3" />
                              <span className="capitalize">{mission.statut}</span>
                            </div>
                          </div>
                          <h4 className="mt-3 break-words text-xl font-semibold tracking-tight text-slate-900 transition-colors duration-200 group-hover/mission:text-blue-700">
                            {mission.titre}
                          </h4>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {allowMissionCreate && Number(mission.owner?.id) === Number(currentUser?.id) ? (
                            <IconButton
                              type="button"
                              title="Voir les candidatures"
                              aria-label="Candidatures"
                              onClick={(event) => {
                                event.stopPropagation();
                                openApplicationsFor(mission);
                              }}
                              className="transition-all duration-200 hover:scale-110 hover:bg-blue-50"
                            >
                              <UserIcon className="h-4.5 w-4.5" />
                            </IconButton>
                          ) : null}
                          {allowMissionCreate && Number(mission.owner?.id) === Number(currentUser?.id) && (mission.participants || []).length > 0 ? (
                            <IconButton
                              type="button"
                              title="Ouvrir le chat de mission"
                              aria-label="Ouvrir le chat de mission"
                              onClick={(event) => {
                                event.stopPropagation();
                                handleOpenMissionChat?.(mission);
                              }}
                              className="transition-all duration-200 hover:scale-110 hover:bg-green-50"
                            >
                              <MessageIcon className="h-4.5 w-4.5" />
                            </IconButton>
                          ) : null}
                          {allowMissionCreate && Number(mission.owner?.id) === Number(currentUser?.id) ? (
                            <IconButton
                              type="button"
                              title="Modifier la mission"
                              aria-label="Modifier"
                              onClick={(event) => {
                                event.stopPropagation();
                                openEditMissionFor(mission);
                              }}
                              className="transition-all duration-200 hover:scale-110 hover:bg-amber-50"
                            >
                              <PencilIcon className="h-4.5 w-4.5" />
                            </IconButton>
                          ) : null}
                          {allowMissionCreate && Number(mission.owner?.id) === Number(currentUser?.id) ? (
                            <IconButton
                              type="button"
                              title="Supprimer la mission"
                              aria-label="Supprimer la mission"
                              tone="danger"
                              onClick={async (event) => {
                                event.stopPropagation();
                                await handleDeleteMission?.(mission.id);
                              }}
                              className="transition-all duration-200 hover:scale-110 hover:shadow-md"
                            >
                              <CloseIcon className="h-4.5 w-4.5" />
                            </IconButton>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="p-6">
                      <p className="text-sm leading-relaxed text-slate-600">{mission.description}</p>
                      
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-600 backdrop-blur-sm transition-all duration-200 hover:border-blue-200 hover:bg-blue-50/50">
                          <BriefcaseIcon className="h-3 w-3" />
                          {mission.domaine || 'Non renseigné'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-600 backdrop-blur-sm transition-all duration-200 hover:border-blue-200 hover:bg-blue-50/50">
                          <LocationIcon className="h-3 w-3" />
                          {mission.pays || 'Madagascar'}
                        </span>
                      </div>
                      
                      <div className="mt-5 grid gap-3 text-sm text-slate-600 border-t border-slate-100 pt-5 sm:grid-cols-2">
                        <div className="flex items-start gap-2">
                          <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                          <div>
                            <span className="font-semibold text-slate-800">Publication :</span>
                            <span className="ml-2">{formatDate(mission.date_publication, 'Date non définie')}</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                          <div>
                            <span className="font-semibold text-slate-800">Période :</span>
                            <span className="ml-2">{formatDateRange(mission.date_debut_prevue, mission.date_fin_prevue) || 'À définir'}</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-amber-500"></div>
                          <div>
                            <span className="font-semibold text-slate-800">Date limite :</span>
                            <span className="ml-2">{formatDate(mission.date_fin_prevue, 'À définir')}</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-green-500"></div>
                          <div className="flex items-center gap-1">
                            <span className="font-semibold text-slate-800">Participants :</span>
                            <span className="font-semibold text-blue-600">{(mission.participants || []).length}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Panel>
                </div>
              )) : (
                <div className="py-12">
                  <EmptyState
                    title="Aucune mission à afficher"
                    text={allowMissionCreate 
                      ? 'Commencez par créer votre première mission en cliquant sur le bouton "+" ci-dessus.' 
                      : 'Aucune mission ouverte ou en cours n\'est disponible pour le moment.'}
                  />
                </div>
              )}
            </div>
          </div>
        </Panel>
      </div>
    </PageSection>
  );
}