import { Panel } from '../../components/ui/Panel.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { TextArea } from '../../components/ui/TextArea.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';

export function ProfileView({ profileForm, setProfileForm, location, setLocation, currentUser, handleUpdateProfile, freelanceForm, setFreelanceForm, handleUpdateFreelanceProfile, variant = 'client' }) {
  const isFreelanceAccount = variant === 'freelance';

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
        <Panel className="p-6 shadow-sm">
          <form className="grid gap-4" onSubmit={isFreelanceAccount ? handleUpdateFreelanceProfile : handleUpdateProfile}>
            <div className="rounded-[22px] bg-[linear-gradient(135deg,rgba(59,130,246,0.08),rgba(255,255,255,0.96),rgba(244,114,182,0.08))] p-4">
              <h3 className="text-lg font-semibold text-slate-900">{isFreelanceAccount ? 'Profil freelance' : 'Profil general'}</h3>
              <p className="mt-1 text-sm text-slate-600">{isFreelanceAccount ? 'Informations personnelles, localisation et vitrine professionnelle dans un seul formulaire.' : 'Informations personnelles et localisation.'}</p>
            </div>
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
                </div>
              </div>
            ) : null}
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
            <PrimaryButton type="submit">{isFreelanceAccount ? 'Enregistrer le profil freelance' : 'Enregistrer le profil general'}</PrimaryButton>
          </form>
        </Panel>
      </div>
    </PageSection>
  );
}
