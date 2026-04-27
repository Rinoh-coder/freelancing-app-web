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

export function MissionsView({ missions, missionForm, setMissionForm, handleCreateMission, handleUpdateMissionVisibility, handleUpdateMission, handleOpenMissionChat, handleListMissionApplications, handleUpdateApplicationStatus, handleContactFreelancer, currentUser, workspaceKind, allowMissionCreate = true }) {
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
    ville: '',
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
      ville: mission.ville || '',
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
          ? 'Consultez vos missions et ouvrez le formulaire uniquement lorsque vous voulez en publier une nouvelle.'
          : 'Consultez uniquement les missions auxquelles vous participez. La creation reste reservee aux comptes client.'
      }
      actions={
        allowMissionCreate ? (
          <IconButton
            type="button"
            title={createOpen ? 'Fermer' : 'Creer une mission'}
            aria-label={createOpen ? 'Fermer' : 'Creer une mission'}
            onClick={() => (createOpen ? closeCreateMission() : openCreateMission())}
          >
            {createOpen ? <CloseIcon className="h-4.5 w-4.5" /> : <PlusIcon className="h-4.5 w-4.5" />}
          </IconButton>
        ) : null
      }
    >
      {allowMissionCreate && createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6" role="dialog" aria-modal="true" aria-label="Creation de mission">
          <button type="button" className="absolute inset-0 bg-slate-900/40" aria-label="Fermer" onClick={closeCreateMission} />
          <Panel className="relative max-h-[min(86dvh,820px)] w-full max-w-2xl overflow-auto p-0 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-slate-900">Nouvelle mission</h3>
                <p className="mt-1 text-sm text-slate-600">Creation en superposition, la liste reste accessible derriere.</p>
              </div>
              <IconButton type="button" title="Fermer" aria-label="Fermer" onClick={closeCreateMission}>
                <CloseIcon className="h-4.5 w-4.5" />
              </IconButton>
            </div>
            <div className="px-5 py-5">
              <form
                className="grid gap-4"
                onSubmit={async (event) => {
                  await handleCreateMission(event);
                  closeCreateMission();
                }}
              >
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
                    <CountrySelect value={missionForm.pays || 'Madagascar'} onChange={(event) => setMissionForm({ ...missionForm, pays: event.target.value })} />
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
                  <div className="grid gap-2 md:col-span-2">
                    <label className="text-sm font-medium text-slate-700">Afficher cette mission dans les actualites</label>
                    <SelectInput value={missionForm.visible_dans_actualites ? 'true' : 'false'} onChange={(event) => setMissionForm({ ...missionForm, visible_dans_actualites: event.target.value === 'true' })}>
                      <option value="false">Non</option>
                      <option value="true">Oui</option>
                    </SelectInput>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                  <IconButton type="button" title="Annuler" aria-label="Annuler" onClick={closeCreateMission}>
                    <CloseIcon className="h-4.5 w-4.5" />
                  </IconButton>
                  <PrimaryButton type="submit" className="w-fit">
                    <SendIcon className="h-4 w-4" />
                    Publier
                  </PrimaryButton>
                </div>
              </form>
            </div>
          </Panel>
        </div>
      ) : null}

      {allowMissionCreate && editOpen && editingMission ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6" role="dialog" aria-modal="true" aria-label="Modification de mission">
          <button type="button" className="absolute inset-0 bg-slate-900/40" aria-label="Fermer" onClick={closeEditMission} />
          <Panel className="relative max-h-[min(86dvh,820px)] w-full max-w-2xl overflow-auto p-0 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-slate-900">Modifier la mission</h3>
                <p className="mt-1 text-sm text-slate-600">Mettre a jour les informations de votre mission.</p>
              </div>
              <IconButton type="button" title="Fermer" aria-label="Fermer" onClick={closeEditMission}>
                <CloseIcon className="h-4.5 w-4.5" />
              </IconButton>
            </div>
            <div className="px-5 py-5">
              <form
                className="grid gap-4"
                onSubmit={async (event) => {
                  event.preventDefault();
                  await handleUpdateMission(editingMission.id, {
                    titre: editForm.titre,
                    description: editForm.description,
                    domaine: editForm.domaine,
                    ville: editForm.ville || null,
                    pays: editForm.pays || 'Madagascar',
                    budget: Number(editForm.budget || 0),
                    date_debut_prevue: editForm.date_debut_prevue || null,
                    date_fin_prevue: editForm.date_fin_prevue || null,
                    visible_dans_actualites: editForm.visible_dans_actualites,
                  });
                  closeEditMission();
                }}
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="grid gap-2 md:col-span-2">
                    <label className="text-sm font-medium text-slate-700">Titre</label>
                    <TextInput value={editForm.titre} onChange={(event) => setEditForm({ ...editForm, titre: event.target.value })} placeholder="Titre de la mission" />
                  </div>
                  <div className="grid gap-2 md:col-span-2">
                    <label className="text-sm font-medium text-slate-700">Description</label>
                    <TextArea value={editForm.description} onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} placeholder="Decrivez clairement le besoin, le livrable et le contexte" rows="5" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-700">Domaine</label>
                    <TextInput value={editForm.domaine} onChange={(event) => setEditForm({ ...editForm, domaine: event.target.value })} placeholder="Domaine" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-700">Ville</label>
                    <TextInput value={editForm.ville} onChange={(event) => setEditForm({ ...editForm, ville: event.target.value })} placeholder="Ville" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-700">Pays</label>
                    <CountrySelect value={editForm.pays || 'Madagascar'} onChange={(event) => setEditForm({ ...editForm, pays: event.target.value })} />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-700">Budget</label>
                    <TextInput value={editForm.budget} onChange={(event) => setEditForm({ ...editForm, budget: event.target.value })} placeholder="Budget" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-700">Date de debut</label>
                    <TextInput type="date" value={editForm.date_debut_prevue} onChange={(event) => setEditForm({ ...editForm, date_debut_prevue: event.target.value })} />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-700">Date de fin</label>
                    <TextInput type="date" value={editForm.date_fin_prevue} onChange={(event) => setEditForm({ ...editForm, date_fin_prevue: event.target.value })} />
                    <p className="text-xs text-slate-500">Laissez vide si la periode n est pas encore determinee.</p>
                  </div>
                  <div className="grid gap-2 md:col-span-2">
                    <label className="text-sm font-medium text-slate-700">Afficher cette mission dans les actualites</label>
                    <SelectInput value={editForm.visible_dans_actualites ? 'true' : 'false'} onChange={(event) => setEditForm({ ...editForm, visible_dans_actualites: event.target.value === 'true' })}>
                      <option value="false">Non</option>
                      <option value="true">Oui</option>
                    </SelectInput>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                  <IconButton type="button" title="Annuler" aria-label="Annuler" onClick={closeEditMission}>
                    <CloseIcon className="h-4.5 w-4.5" />
                  </IconButton>
                  <PrimaryButton type="submit" className="w-fit">
                    <SendIcon className="h-4 w-4" />
                    Enregistrer
                  </PrimaryButton>
                </div>
              </form>
            </div>
          </Panel>
        </div>
      ) : null}

      {allowMissionCreate && applicationsOpen && applicationsMission ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6" role="dialog" aria-modal="true" aria-label="Candidatures mission">
          <button type="button" className="absolute inset-0 bg-slate-900/40" aria-label="Fermer" onClick={closeApplications} />
          <Panel className="relative max-h-[min(86dvh,820px)] w-full max-w-3xl overflow-auto p-0 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-slate-900">Candidatures</h3>
                <p className="mt-1 text-sm text-slate-600">Mission: {applicationsMission.titre}</p>
              </div>
              <IconButton type="button" title="Fermer" aria-label="Fermer" onClick={closeApplications}>
                <CloseIcon className="h-4.5 w-4.5" />
              </IconButton>
            </div>
            <div className="px-5 py-5">
              {applicationsLoading ? (
                <p className="text-sm font-medium text-slate-600">Chargement des candidatures...</p>
              ) : applications.length === 0 ? (
                <EmptyState title="Aucune candidature" text="Aucune candidature pour cette mission pour le moment." />
              ) : (
                <div className="grid gap-3">
                  {applications.map((application) => (
                    <Panel key={application.id} className="p-4 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-900">
                            {application.prenom ? `${application.prenom} ` : ''}{application.nom}
                          </p>
                          <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{application.statut}</p>
                          {application.message ? <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{application.message}</p> : null}
                        </div>
                        <div className="flex items-center gap-2">
                          <IconButton
                            type="button"
                            title="Discuter"
                            aria-label="Discuter"
                            onClick={async () => {
                              const displayName = `${application.prenom || ''} ${application.nom || ''}`.trim() || 'Freelance';
                              await handleContactFreelancer?.(application.freelance_id, displayName);
                            }}
                          >
                            <MessageIcon className="h-4.5 w-4.5" />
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
                              >
                                <CheckIcon className="h-4.5 w-4.5" />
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
                              >
                                <CloseIcon className="h-4.5 w-4.5" />
                              </IconButton>
                            </>
                          ) : null}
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

      <div className="grid gap-4">
        <Panel className="p-5 shadow-sm">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{allowMissionCreate ? 'Mes missions' : 'Missions visibles'}</h3>
            <p className="mt-1 text-sm text-slate-600">
              {allowMissionCreate ? 'Toutes les missions que vous avez creees.' : 'Uniquement les missions auxquelles vous participez.'}
            </p>
          </div>
          <div className="mt-4 grid gap-4">
            {currentMissions.length > 0 ? currentMissions.map((mission) => (
              <div key={mission.id} className="text-left">
                <Panel className="relative overflow-hidden border-rose-300/90 bg-[linear-gradient(145deg,rgba(255,241,242,0.96),rgba(255,255,255,0.98))] shadow-sm transition hover:shadow-[0_18px_45px_rgba(244,63,94,0.10)]">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(244,63,94,0.14),transparent_40%)]" />
                  <div className="relative border-b border-rose-200/70 bg-[linear-gradient(135deg,rgba(30,41,59,0.72),rgba(51,65,85,0.72))] px-5 py-4 text-white">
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
                        {allowMissionCreate && Number(mission.owner?.id) === Number(currentUser?.id) ? (
                          <IconButton
                            type="button"
                            title="Candidatures"
                            aria-label="Candidatures"
                            onClick={(event) => {
                              event.stopPropagation();
                              openApplicationsFor(mission);
                            }}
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
                          >
                            <MessageIcon className="h-4.5 w-4.5" />
                          </IconButton>
                        ) : null}
                        {allowMissionCreate && Number(mission.owner?.id) === Number(currentUser?.id) ? (
                          <IconButton
                            type="button"
                            title="Modifier"
                            aria-label="Modifier"
                            onClick={(event) => {
                              event.stopPropagation();
                              openEditMissionFor(mission);
                            }}
                          >
                            <PencilIcon className="h-4.5 w-4.5" />
                          </IconButton>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="relative p-5">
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
                    <div className="mt-4 grid gap-2 text-sm text-slate-700 md:grid-cols-2">
                      <p><span className="font-semibold text-slate-900">Publication :</span> {formatDate(mission.date_publication, 'Date non definie')}</p>
                      <p><span className="font-semibold text-slate-900">Periode :</span> {formatDateRange(mission.date_debut_prevue, mission.date_fin_prevue)}</p>
                      <p><span className="font-semibold text-slate-900">Date limite :</span> {formatDate(mission.date_fin_prevue, 'A definir')}</p>
                      <p className="inline-flex items-center gap-2"><SparkIcon className="h-4 w-4 text-rose-500" /><span className="font-semibold text-slate-900">Participants :</span> {(mission.participants || []).length}</p>
                    </div>
                  </div>
                </Panel>
              </div>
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
