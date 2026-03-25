import { useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { TextArea } from '../../components/ui/TextArea.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { BookmarkIcon, BriefcaseIcon, CheckIcon, CloseIcon, LocationIcon, PencilIcon, PhoneIcon, SparkIcon, UserIcon } from '../../components/ui/icons.jsx';

export function ProfileView({ profileForm, setProfileForm, clientForm, setClientForm, location, setLocation, currentUser, handleUpdateProfile, freelanceForm, setFreelanceForm, handleUpdateFreelanceProfile, variant = 'client' }) {
  const isFreelanceAccount = variant === 'freelance';
  const [isEditing, setIsEditing] = useState(false);

  const fullName = profileForm.fullName || [currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ').trim();
  const title = isFreelanceAccount ? (freelanceForm.titre_professionnel || 'Profil freelance') : (clientForm.nom_affichage || fullName || 'Profil client');
  const subtitle = isFreelanceAccount ? (freelanceForm.description || '') : (clientForm.entreprise || '');
  const domainsPreview = isFreelanceAccount ? String(freelanceForm.domaines || '').trim() : '';
  const skillsPreview = isFreelanceAccount ? String(freelanceForm.competences || '').trim() : '';

  return (
    <PageSection
      eyebrow="Profil"
      title="Mon compte"
      description={
        isFreelanceAccount
          ? 'Compte freelance : identite, localisation et vitrine professionnelle (un seul type de compte par adresse email).'
          : 'Compte client : vos informations personnelles et de localisation pour publier des missions et echanger avec les freelances.'
      }
    >
      <div className="grid gap-4">
        {!isEditing ? (
          <Panel className={isFreelanceAccount ? 'border-blue-300/90 bg-[linear-gradient(145deg,rgba(219,234,254,0.85),rgba(255,255,255,0.98))] p-5 shadow-sm' : 'border-violet-300/90 bg-[linear-gradient(145deg,rgba(245,243,255,0.88),rgba(255,255,255,0.98))] p-5 shadow-sm'}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/75 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-slate-700">
                  <UserIcon className="h-3.5 w-3.5" />
                  {isFreelanceAccount ? 'Freelance' : 'Client'}
                </div>
                <h3 className="mt-2 break-words text-xl font-semibold text-slate-900">{title}</h3>
                {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
              </div>
              <IconButton type="button" title="Modifier le profil" aria-label="Modifier le profil" onClick={() => setIsEditing(true)}>
                <PencilIcon className="h-4.5 w-4.5" />
              </IconButton>
            </div>

            <div className="mt-5 grid gap-3 text-sm text-slate-700 md:grid-cols-2">
              <p className="inline-flex items-center gap-2"><PhoneIcon className="h-4 w-4 text-blue-600" /><span className="font-semibold text-slate-900">Telephone :</span> {profileForm.telephone || currentUser?.telephone || 'Non renseigne'}</p>
              <p className="inline-flex items-center gap-2"><LocationIcon className="h-4 w-4 text-violet-600" /><span className="font-semibold text-slate-900">Ville :</span> {location.ville || 'Non renseignee'}</p>
              <p className="inline-flex items-center gap-2 md:col-span-2"><LocationIcon className="h-4 w-4 text-violet-600" /><span className="font-semibold text-slate-900">Pays :</span> {location.pays || 'Madagascar'}</p>
              <p className="md:col-span-2"><span className="font-semibold text-slate-900">Bio :</span> {profileForm.bio || currentUser?.bio || 'Aucune description.'}</p>
            </div>

            {isFreelanceAccount ? (
              <div className="mt-5 rounded-2xl border border-white/70 bg-white/65 p-4 text-sm text-slate-700">
                <p className="inline-flex items-center gap-2"><BriefcaseIcon className="h-4 w-4 text-blue-600" /><span className="font-semibold text-slate-900">Titre :</span> {freelanceForm.titre_professionnel || 'Non renseigne'}</p>
                {domainsPreview ? <p className="mt-2 inline-flex items-center gap-2"><SparkIcon className="h-4 w-4 text-blue-600" /><span className="font-semibold text-slate-900">Domaines :</span> {domainsPreview}</p> : null}
                {skillsPreview ? <p className="mt-1 inline-flex items-center gap-2"><CheckIcon className="h-4 w-4 text-emerald-600" /><span className="font-semibold text-slate-900">Competences :</span> {skillsPreview}</p> : null}
                <p className="mt-2 inline-flex items-center gap-2"><BookmarkIcon className="h-4 w-4 text-rose-600" /><span className="font-semibold text-slate-900">Actualites :</span> {freelanceForm.visible_dans_actualites ? 'Visible' : 'Masque'}</p>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-white/70 bg-white/65 p-4 text-sm text-slate-700">
                <p className="inline-flex items-center gap-2"><BookmarkIcon className="h-4 w-4 text-rose-600" /><span className="font-semibold text-slate-900">Actualites :</span> {clientForm.visible_dans_actualites ? 'Visible' : 'Masque'}</p>
              </div>
            )}
          </Panel>
        ) : (
          <Panel className="p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3 rounded-[22px] bg-[linear-gradient(135deg,rgba(59,130,246,0.08),rgba(255,255,255,0.96),rgba(244,114,182,0.08))] p-4">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-slate-900">Modifier le profil</h3>
                <p className="mt-1 text-sm text-slate-600">{isFreelanceAccount ? 'Mettez a jour vos informations freelance.' : 'Mettez a jour vos informations client.'}</p>
              </div>
              <IconButton type="button" title="Fermer" aria-label="Fermer" onClick={() => setIsEditing(false)}>
                <CloseIcon className="h-4.5 w-4.5" />
              </IconButton>
            </div>

            <form className="mt-5 grid gap-4" onSubmit={async (event) => { await (isFreelanceAccount ? handleUpdateFreelanceProfile(event) : handleUpdateProfile(event)); setIsEditing(false); }}>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Nom complet</label>
                  <TextInput value={profileForm.fullName} onChange={(event) => setProfileForm({ ...profileForm, fullName: event.target.value })} placeholder="Nom complet" />
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Telephone</label>
                  <TextInput value={profileForm.telephone} onChange={(event) => setProfileForm({ ...profileForm, telephone: event.target.value })} placeholder="Telephone" />
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Description</label>
                  <TextArea value={profileForm.bio} onChange={(event) => setProfileForm({ ...profileForm, bio: event.target.value })} placeholder="Parlez de vous en quelques lignes" rows="4" />
                </div>
              </div>

              {isFreelanceAccount ? (
                <div className="rounded-[22px] border border-slate-200 bg-[linear-gradient(135deg,rgba(168,85,247,0.08),rgba(255,255,255,0.96),rgba(16,185,129,0.08))] p-4">
                  <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-violet-700">Vitrine freelance</h4>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Titre professionnel</label>
                      <TextInput value={freelanceForm.titre_professionnel} onChange={(event) => setFreelanceForm({ ...freelanceForm, titre_professionnel: event.target.value })} placeholder="Titre professionnel" />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Description freelance</label>
                      <TextArea value={freelanceForm.description} onChange={(event) => setFreelanceForm({ ...freelanceForm, description: event.target.value })} placeholder="Description freelance" rows="4" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm font-medium text-slate-700">Disponibilite</label>
                      <TextInput value={freelanceForm.disponibilite} onChange={(event) => setFreelanceForm({ ...freelanceForm, disponibilite: event.target.value })} placeholder="Disponibilite" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm font-medium text-slate-700">Etat du compte</label>
                      <TextInput value={currentUser?.accountStatus || ''} readOnly />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Domaines</label>
                      <TextInput value={freelanceForm.domaines} onChange={(event) => setFreelanceForm({ ...freelanceForm, domaines: event.target.value })} placeholder="Domaines (separes par des virgules)" />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Competences</label>
                      <TextInput value={freelanceForm.competences} onChange={(event) => setFreelanceForm({ ...freelanceForm, competences: event.target.value })} placeholder="Competences (separees par des virgules)" />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Afficher mon profil freelance dans les actualites</label>
                      <SelectInput value={freelanceForm.visible_dans_actualites ? 'true' : 'false'} onChange={(event) => setFreelanceForm({ ...freelanceForm, visible_dans_actualites: event.target.value === 'true' })}>
                        <option value="false">Non</option>
                        <option value="true">Oui</option>
                      </SelectInput>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-[22px] border border-slate-200 bg-[linear-gradient(135deg,rgba(244,114,182,0.08),rgba(255,255,255,0.96),rgba(16,185,129,0.08))] p-4">
                  <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-rose-700">Profil client</h4>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                      <label className="text-sm font-medium text-slate-700">Nom d'affichage client</label>
                      <TextInput value={clientForm.nom_affichage} onChange={(event) => setClientForm({ ...clientForm, nom_affichage: event.target.value })} placeholder="Nom d'affichage" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm font-medium text-slate-700">Entreprise</label>
                      <TextInput value={clientForm.entreprise} onChange={(event) => setClientForm({ ...clientForm, entreprise: event.target.value })} placeholder="Entreprise" />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Afficher mon profil client dans les actualites</label>
                      <SelectInput value={clientForm.visible_dans_actualites ? 'true' : 'false'} onChange={(event) => setClientForm({ ...clientForm, visible_dans_actualites: event.target.value === 'true' })}>
                        <option value="false">Non</option>
                        <option value="true">Oui</option>
                      </SelectInput>
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-[22px] border border-slate-200 bg-slate-50/80 p-4">
                <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-violet-700">Localisation</h4>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-700">Ville</label>
                    <TextInput value={location.ville} onChange={(event) => setLocation({ ...location, ville: event.target.value })} placeholder="Ville" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-700">Pays</label>
                    <TextInput value={location.pays} onChange={(event) => setLocation({ ...location, pays: event.target.value })} placeholder="Pays" />
                  </div>
                  <div className="grid gap-2 md:col-span-2">
                    <label className="text-sm font-medium text-slate-700">Adresse</label>
                    <TextInput value={location.adresse} onChange={(event) => setLocation({ ...location, adresse: event.target.value })} placeholder="Adresse" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-700">Code postal</label>
                    <TextInput value={location.code_postal} onChange={(event) => setLocation({ ...location, code_postal: event.target.value })} placeholder="Code postal" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-700">Visibilite de la ville</label>
                    <SelectInput value={location.ville_publique ? 'true' : 'false'} onChange={(event) => setLocation({ ...location, ville_publique: event.target.value === 'true' })}>
                      <option value="true">Ville publique</option>
                      <option value="false">Ville privee</option>
                    </SelectInput>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <IconButton type="button" title="Annuler" aria-label="Annuler" onClick={() => setIsEditing(false)}>
                  <CloseIcon className="h-4.5 w-4.5" />
                </IconButton>
                <PrimaryButton type="submit" className="w-fit">
                  <CheckIcon className="h-4 w-4" />
                  Enregistrer
                </PrimaryButton>
              </div>
            </form>
          </Panel>
        )}
      </div>
    </PageSection>
  );
}
