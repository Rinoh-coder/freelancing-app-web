import { useEffect, useMemo, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { SelectInput } from '../../components/ui/SelectInput.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { CountrySelect } from '../../components/ui/CountrySelect.jsx';
import { TextArea } from '../../components/ui/TextArea.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { BriefcaseIcon, CheckIcon, CloseIcon, CoinIcon, LinkIcon, LocationIcon, PencilIcon, PhoneIcon, ScaleIcon, SparkIcon, UserIcon } from '../../components/ui/icons.jsx';
import { resolvePhotoUrl } from '../../utils/url.js';
import { getFreelanceRateField, getFreelanceRateLabel, getFreelanceRateValue } from '../../utils/freelanceRates.js';

export function ProfileView({ profileForm, setProfileForm, clientForm, setClientForm, location, setLocation, currentUser, handleUpdateProfile, freelanceForm, setFreelanceForm, handleUpdateFreelanceProfile, handleUploadAvatar, avatarUploading = false, variant = 'client' }) {
  const isFreelanceAccount = variant === 'freelance';
  const [isEditing, setIsEditing] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const fullName = profileForm.fullName || [currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ').trim();
  const title = isFreelanceAccount ? (freelanceForm.titre_professionnel || 'Profil freelance') : (clientForm.nom_affichage || fullName || 'Profil client');
  const subtitle = isFreelanceAccount ? (freelanceForm.description || '') : (clientForm.entreprise || '');
  const domainsPreview = isFreelanceAccount ? String(freelanceForm.domaines || '').trim() : '';
  const skillsPreview = isFreelanceAccount ? String(freelanceForm.competences || '').trim() : '';
  const avatarUrl = resolvePhotoUrl(profileForm.photoUrl || currentUser?.photo_profil_url || '');
  const rateField = getFreelanceRateField(freelanceForm.tarif_type);
  const ratePeriodLabel = getFreelanceRateLabel(freelanceForm.tarif_type);
  const rateValue = freelanceForm[rateField];
  const rateDisplay = getFreelanceRateValue(freelanceForm, freelanceForm.tarif_type);
  const initials = useMemo(() => {
    const trimmed = String(fullName || '').trim();
    if (!trimmed) return 'ME';
    return trimmed
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  }, [fullName]);

  useEffect(() => {
    setAvatarError(false);
  }, [avatarUrl]);

  return (
    <PageSection
      eyebrow="Profil"
      title="Mon compte"
      description={
        isFreelanceAccount
          ? 'Compte freelance : identité, localisation et vitrine professionnelle (un seul type de compte par adresse email).'
          : 'Compte client : vos informations personnelles et de localisation pour publier des missions et echanger avec les freelances.'
      }
    >
      <div className="grid gap-4">
        {!isEditing ? (
          <Panel className={isFreelanceAccount ? 'border-blue-300/90 bg-[linear-gradient(145deg,rgba(219,234,254,0.85),rgba(255,255,255,0.98))] p-5 shadow-sm' : 'border-violet-300/90 bg-[linear-gradient(145deg,rgba(245,243,255,0.88),rgba(255,255,255,0.98))] p-5 shadow-sm'}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-wrap items-start gap-4">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-white/70 bg-white/80 text-lg font-semibold text-slate-700 shadow-sm">
                  {avatarUrl && !avatarError ? (
                    <img
                      src={avatarUrl}
                      alt={fullName || 'Photo de profil'}
                      className="h-full w-full object-cover"
                      onError={() => setAvatarError(true)}
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/75 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-slate-700">
                  <UserIcon className="h-3.5 w-3.5" />
                  {isFreelanceAccount ? 'Freelance' : 'Client'}
                </div>
                <h3 className="mt-2 break-words text-xl font-semibold text-slate-900">{title}</h3>
                {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
                {isFreelanceAccount ? (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-700" title="Score">
                    <ScaleIcon className="h-3.5 w-3.5" />
                    {Number(currentUser?.freelanceProfile?.engagement_score || 0)}
                  </div>
                ) : null}
                </div>
              </div>
              <IconButton type="button" title="Modifier le profil" aria-label="Modifier le profil" onClick={() => setIsEditing(true)}>
                <PencilIcon className="h-4.5 w-4.5" />
              </IconButton>
            </div>

            <div className="mt-5 grid gap-3 text-sm text-slate-700 md:grid-cols-2">
              <p className="inline-flex items-center gap-2"><PhoneIcon className="h-4 w-4 text-blue-600" /><span className="font-semibold text-slate-900">Téléphone :</span> {profileForm.telephone || currentUser?.telephone || 'Non renseigné'}</p>
              <p className="inline-flex items-center gap-2"><LocationIcon className="h-4 w-4 text-violet-600" /><span className="font-semibold text-slate-900">Ville :</span> {location.ville || 'Non renseignée'}</p>
              <p className="inline-flex items-center gap-2 md:col-span-2"><LocationIcon className="h-4 w-4 text-violet-600" /><span className="font-semibold text-slate-900">Pays :</span> {location.pays || 'Madagascar'}</p>
              <p className="md:col-span-2"><span className="font-semibold text-slate-900">Bio :</span> {profileForm.bio || currentUser?.bio || 'Aucune description.'}</p>
            </div>

            {isFreelanceAccount ? (
              <div className="mt-5 rounded-2xl border border-white/70 bg-white/65 p-4 text-sm text-slate-700">
                <p className="inline-flex items-center gap-2"><BriefcaseIcon className="h-4 w-4 text-blue-600" /><span className="font-semibold text-slate-900">Titre :</span> {freelanceForm.titre_professionnel || 'Non renseigné'}</p>
                {domainsPreview ? <p className="mt-2 inline-flex items-center gap-2"><SparkIcon className="h-4 w-4 text-blue-600" /><span className="font-semibold text-slate-900">Domaines :</span> {domainsPreview}</p> : null}
                {skillsPreview ? <p className="mt-1 inline-flex items-center gap-2"><CheckIcon className="h-4 w-4 text-emerald-600" /><span className="font-semibold text-slate-900">Compétences :</span> {skillsPreview}</p> : null}
                <p className="mt-2 inline-flex items-center gap-2"><CoinIcon className="h-4 w-4 text-amber-600" /><span className="font-semibold text-slate-900">Tarif min :</span> {rateDisplay > 0 ? `${rateDisplay} Ar / ${ratePeriodLabel}` : 'Non renseigné'}</p>
                {freelanceForm.site_web ? (
                  <p className="mt-1 inline-flex items-center gap-2">
                    <LinkIcon className="h-4 w-4 text-blue-600" />
                    <span className="font-semibold text-slate-900">Site web :</span>
                    <a className="text-blue-700 underline-offset-4 hover:underline" href={freelanceForm.site_web} target="_blank" rel="noreferrer">
                      {freelanceForm.site_web}
                    </a>
                  </p>
                ) : null}
              </div>
            ) : null}
          </Panel>
        ) : (
          <Panel className="p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3 rounded-[22px] bg-[linear-gradient(135deg,rgba(59,130,246,0.08),rgba(255,255,255,0.96),rgba(244,114,182,0.08))] p-4">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-slate-900">Modifier le profil</h3>
                <p className="mt-1 text-sm text-slate-600">{isFreelanceAccount ? 'Mettez ? jour vos informations freelance.' : 'Mettez ? jour vos informations client.'}</p>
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
                  <label className="text-sm font-medium text-slate-700">Téléphone</label>
                  <TextInput value={profileForm.telephone} onChange={(event) => setProfileForm({ ...profileForm, telephone: event.target.value })} placeholder="Téléphone" />
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Photo de profil (URL)</label>
                  <TextInput value={profileForm.photoUrl} onChange={(event) => { setAvatarError(false); setProfileForm({ ...profileForm, photoUrl: event.target.value }); }} placeholder="https://... ou /uploads/avatars/..." />
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Photo de profil (depuis votre appareil)</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] outline-none transition file:mr-3 file:rounded-xl file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-blue-700"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      handleUploadAvatar?.(file);
                      event.target.value = '';
                    }}
                  />
                  {avatarUploading ? <p className="text-xs text-slate-500">Chargement de la photo en cours...</p> : null}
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
                      <SelectInput value={freelanceForm.disponibilite} onChange={(event) => setFreelanceForm({ ...freelanceForm, disponibilite: event.target.value })}>
                        <option value="disponible">Disponible</option>
                        <option value="occupe">Occupé</option>
                      </SelectInput>
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm font-medium text-slate-700">Type de tarif</label>
                      <SelectInput value={freelanceForm.tarif_type || 'heure'} onChange={(event) => setFreelanceForm({ ...freelanceForm, tarif_type: event.target.value })}>
                        <option value="heure">Par heure</option>
                        <option value="jour">Par jour</option>
                        <option value="projet">Par projet</option>
                      </SelectInput>
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm font-medium text-slate-700">Tarif minimum (Ar, {ratePeriodLabel})</label>
                      <TextInput
                        type="number"
                        min="0"
                        step="1"
                        value={rateValue}
                        onChange={(event) => setFreelanceForm({ ...freelanceForm, [rateField]: event.target.value })}
                        placeholder="Ex: 25000"
                      />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm font-medium text-slate-700">Etat du compte</label>
                      <TextInput value={currentUser?.accountStatus || ''} readOnly />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Site web (optionnel)</label>
                      <TextInput type="url" value={freelanceForm.site_web} onChange={(event) => setFreelanceForm({ ...freelanceForm, site_web: event.target.value })} placeholder="https://..." />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Domaines</label>
                      <TextInput value={freelanceForm.domaines} onChange={(event) => setFreelanceForm({ ...freelanceForm, domaines: event.target.value })} placeholder="Domaines (separes par des virgules)" />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Compétences</label>
                      <TextInput value={freelanceForm.competences} onChange={(event) => setFreelanceForm({ ...freelanceForm, competences: event.target.value })} placeholder="Compétences (séparées par des virgules)" />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Afficher mon profil freelance dans les actualités</label>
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
                      <label className="text-sm font-medium text-slate-700">Afficher mon profil client dans les actualités</label>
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
                    <CountrySelect value={location.pays || 'Madagascar'} onChange={(event) => setLocation({ ...location, pays: event.target.value })} />
                  </div>
                  <div className="grid gap-2 md:col-span-2">
                    <label className="text-sm font-medium text-slate-700">Adresse</label>
                    <TextInput value={location.adresse} onChange={(event) => setLocation({ ...location, adresse: event.target.value })} placeholder="Adresse" />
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
