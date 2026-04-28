//src/features/app/ProfileView.jsx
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
import { normalizeExternalUrl, resolvePhotoUrl } from '../../utils/url.js';
import { getFreelanceRateField, getFreelanceRateLabel, getFreelanceRateValue } from '../../utils/freelanceRates.js';

function InfoRow({ icon, label, value, iconColor = 'text-blue-500' }) {
  return (
    <div className="group flex items-start gap-3 rounded-xl p-2 transition hover:bg-white/50">
      <div className={`mt-0.5 ${iconColor}`}>{icon}</div>
      <div className="flex-1">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</span>
        <p className="text-sm font-medium text-slate-800">{value || 'Non renseigné'}</p>
      </div>
    </div>
  );
}

export function ProfileView({ profileForm, setProfileForm, clientForm, setClientForm, location, setLocation, currentUser, handleUpdateProfile, freelanceForm, setFreelanceForm, handleUpdateFreelanceProfile, handleUploadAvatar, avatarUploading = false, variant = 'client' }) {
  const isFreelanceAccount = variant === 'freelance';
  const [isEditing, setIsEditing] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const fullName = profileForm.fullName || [currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ').trim();
  const title = isFreelanceAccount ? (freelanceForm.titre_professionnel || 'Profil freelance') : (clientForm.nom_affichage || fullName || 'Profil client');
  const subtitle = isFreelanceAccount ? (freelanceForm.description || '') : '';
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

  // Style basé sur le type de compte
  const cardStyle = isFreelanceAccount
    ? 'border-blue-400/40 shadow-lg shadow-blue-500/10'
    : 'border-violet-400/40 shadow-lg shadow-violet-500/10';
  
  const headerGradient = isFreelanceAccount
    ? 'bg-gradient-to-br from-white via-white to-blue-50/30'
    : 'bg-gradient-to-br from-white via-white to-violet-50/30';
  
  const badgeStyle = isFreelanceAccount
    ? 'border-blue-200/70 bg-blue-50/80 text-blue-700'
    : 'border-violet-200/70 bg-violet-50/80 text-violet-700';
  
  const iconColor = isFreelanceAccount ? 'text-blue-500' : 'text-violet-500';

  return (
    <PageSection title="Mon compte">
      <div className="mx-auto w-full">
        {!isEditing ? (
          // Vue affichage - Style premium
          <div className="space-y-4">
            {/* Carte principale */}
            <Panel className={`overflow-hidden p-0 border-2 ${cardStyle} transition-all duration-300 hover:shadow-xl`}>
              {/* En-tête avec dégradé */}
              <div className={`${headerGradient} px-6 py-5`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-start gap-5">
                    {/* Avatar */}
                    <div className="relative">
                      <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/80 bg-white/90 shadow-md">
                        {avatarUrl && !avatarError ? (
                          <img
                            src={avatarUrl}
                            alt={fullName || 'Photo de profil'}
                            className="h-full w-full object-cover"
                            onError={() => setAvatarError(true)}
                          />
                        ) : (
                          <span className="text-2xl font-bold text-slate-600">{initials}</span>
                        )}
                      </div>
                      {isFreelanceAccount && (
                        <div className="absolute -bottom-1 -right-1 rounded-full bg-emerald-500 p-1 ring-2 ring-white">
                          <CheckIcon className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </div>

                    {/* Infos principales */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className={`inline-flex items-center gap-2 rounded-full border ${badgeStyle} px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] backdrop-blur`}>
                          <UserIcon className="h-3.5 w-3.5" />
                          {isFreelanceAccount ? 'Freelance' : 'Client'}
                        </div>
                        {isFreelanceAccount && (
                          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <ScaleIcon className="h-3.5 w-3.5" />
                            Score: {Number(currentUser?.freelanceProfile?.engagement_score || 0)}
                          </div>
                        )}
                      </div>
                      <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
                      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
                    </div>
                  </div>
                  
                  <IconButton 
                    type="button" 
                    title="Modifier le profil" 
                    aria-label="Modifier le profil" 
                    onClick={() => setIsEditing(true)}
                    className="hover:scale-105 transition-transform"
                  >
                    <PencilIcon className="h-5 w-5" />
                  </IconButton>
                </div>
              </div>

              {/* Corps de la carte */}
              <div className="p-6">
                {/* Bio */}
                <div className="mb-6 rounded-xl bg-slate-50/80 p-4">
                  <p className="text-sm leading-relaxed text-slate-700">
                    {profileForm.bio || currentUser?.bio || 'Aucune description pour le moment.'}
                  </p>
                </div>

                {/* Grille d'informations */}
                <div className="grid gap-3 md:grid-cols-2">
                  <InfoRow 
                    icon={<PhoneIcon className="h-4 w-4" />} 
                    label="Téléphone" 
                    value={profileForm.telephone || currentUser?.telephone}
                    iconColor="text-blue-500"
                  />
                  <InfoRow 
                    icon={<LocationIcon className="h-4 w-4" />} 
                    label="Pays" 
                    value={location.pays || 'Madagascar'}
                    iconColor="text-violet-500"
                  />
                </div>

                {/* Section Freelance - Style carte élégante */}
                {isFreelanceAccount && (
                  <div className="mt-6 overflow-hidden rounded-xl border border-blue-200/50 bg-gradient-to-br from-blue-50/30 to-white">
                    <div className="border-b border-blue-200/50 bg-blue-50/50 px-4 py-3">
                      <h4 className="text-sm font-semibold uppercase tracking-wide text-blue-700">
                        <BriefcaseIcon className="mr-2 inline-block h-4 w-4" />
                        Informations professionnelles
                      </h4>
                    </div>
                    <div className="p-4 space-y-2">
                      <InfoRow 
                        icon={<BriefcaseIcon className="h-4 w-4" />} 
                        label="Titre" 
                        value={freelanceForm.titre_professionnel}
                        iconColor="text-blue-500"
                      />
                      {domainsPreview && (
                        <InfoRow 
                          icon={<SparkIcon className="h-4 w-4" />} 
                          label="Domaines" 
                          value={domainsPreview}
                          iconColor="text-blue-500"
                        />
                      )}
                      {skillsPreview && (
                        <InfoRow 
                          icon={<CheckIcon className="h-4 w-4" />} 
                          label="Compétences" 
                          value={skillsPreview}
                          iconColor="text-emerald-500"
                        />
                      )}
                      <InfoRow 
                        icon={<CoinIcon className="h-4 w-4" />} 
                        label={`Tarif (${ratePeriodLabel})`} 
                        value={rateDisplay > 0 ? `${rateDisplay.toLocaleString()} Ar` : 'Non renseigné'}
                        iconColor="text-amber-500"
                      />
	                      {freelanceForm.site_web && (
	                        <div className="group flex items-start gap-3 rounded-xl p-2 transition hover:bg-white/50">
	                          <LinkIcon className="mt-0.5 h-4 w-4 text-blue-500" />
	                          <div className="flex-1">
	                            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Site web</span>
	                            <a 
	                              className="block text-sm font-medium text-blue-600 underline-offset-2 hover:underline" 
	                              href={normalizeExternalUrl(freelanceForm.site_web)} 
	                              target="_blank" 
	                              rel="noreferrer"
	                            >
	                              {freelanceForm.site_web}
	                            </a>
	                          </div>
	                        </div>
	                      )}
                    </div>
                  </div>
                )}
              </div>
            </Panel>
          </div>
        ) : (
          // Vue édition - Style amélioré
          <Panel className="overflow-hidden border-2 border-slate-200/80 p-0 shadow-lg">
            {/* En-tête édition */}
            <div className="bg-gradient-to-r from-blue-50/50 via-white to-violet-50/50 px-6 py-4 border-b border-slate-200/80">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-slate-900">Modifier mon profil</h3>
                  <p className="mt-1 text-sm text-slate-500">Mettez à jour vos informations personnelles</p>
                </div>
                <IconButton type="button" title="Annuler" aria-label="Annuler" onClick={() => setIsEditing(false)}>
                  <CloseIcon className="h-5 w-5" />
                </IconButton>
              </div>
            </div>

            {/* Formulaire */}
            <form className="p-6 space-y-6" onSubmit={async (event) => { 
              await (isFreelanceAccount ? handleUpdateFreelanceProfile(event) : handleUpdateProfile(event)); 
              setIsEditing(false); 
            }}>
              {/* Section identité */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-5">
                <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-700">Identité & contact</h4>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Nom complet</label>
                    <TextInput value={profileForm.fullName} onChange={(event) => setProfileForm({ ...profileForm, fullName: event.target.value })} placeholder="Votre nom complet" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Téléphone</label>
                    <TextInput value={profileForm.telephone} onChange={(event) => setProfileForm({ ...profileForm, telephone: event.target.value })} placeholder="Votre numéro de téléphone" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Photo de profil (URL)</label>
                    <TextInput value={profileForm.photoUrl} onChange={(event) => { setAvatarError(false); setProfileForm({ ...profileForm, photoUrl: event.target.value }); }} placeholder="https://... ou /uploads/avatars/..." />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Télécharger une photo</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 transition file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-700"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        handleUploadAvatar?.(file);
                        event.target.value = '';
                      }}
                    />
                    {avatarUploading && <p className="mt-2 text-xs text-slate-500">Chargement en cours...</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Bio / Description</label>
                    <TextArea value={profileForm.bio} onChange={(event) => setProfileForm({ ...profileForm, bio: event.target.value })} placeholder="Parlez de vous en quelques lignes..." rows="4" />
                  </div>
                </div>
              </div>

              {/* Section Freelance */}
              {isFreelanceAccount ? (
                <div className="rounded-xl border border-blue-200/80 bg-gradient-to-br from-blue-50/20 to-white p-5">
                  <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-blue-700">Vitrine freelance</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-slate-700">Titre professionnel</label>
                      <TextInput value={freelanceForm.titre_professionnel} onChange={(event) => setFreelanceForm({ ...freelanceForm, titre_professionnel: event.target.value })} placeholder="Ex: Développeur Full Stack" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
                      <TextArea value={freelanceForm.description} onChange={(event) => setFreelanceForm({ ...freelanceForm, description: event.target.value })} placeholder="Décrivez votre expertise..." rows="4" />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Disponibilité</label>
                      <SelectInput value={freelanceForm.disponibilite} onChange={(event) => setFreelanceForm({ ...freelanceForm, disponibilite: event.target.value })}>
                        <option value="disponible">✅ Disponible</option>
                        <option value="occupe">⏸️ Occupé</option>
                      </SelectInput>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Type de tarif</label>
                      <SelectInput value={freelanceForm.tarif_type || 'heure'} onChange={(event) => setFreelanceForm({ ...freelanceForm, tarif_type: event.target.value })}>
                        <option value="heure">Par heure</option>
                        <option value="jour">Par jour</option>
                        <option value="projet">Par projet</option>
                      </SelectInput>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Tarif minimum (Ar)</label>
                      <TextInput
                        type="number"
                        min="0"
                        step="1000"
                        value={rateValue}
                        onChange={(event) => setFreelanceForm({ ...freelanceForm, [rateField]: event.target.value })}
                        placeholder="Ex: 25000"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">État du compte</label>
                      <TextInput value={currentUser?.accountStatus || 'Actif'} readOnly className="bg-slate-100" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-slate-700">Site web</label>
                      <TextInput type="url" value={freelanceForm.site_web} onChange={(event) => setFreelanceForm({ ...freelanceForm, site_web: event.target.value })} placeholder="https://monportfolio.com" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-slate-700">Domaines (séparés par des virgules)</label>
                      <TextInput value={freelanceForm.domaines} onChange={(event) => setFreelanceForm({ ...freelanceForm, domaines: event.target.value })} placeholder="Développement, Design, Marketing" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-slate-700">Compétences (séparées par des virgules)</label>
                      <TextInput value={freelanceForm.competences} onChange={(event) => setFreelanceForm({ ...freelanceForm, competences: event.target.value })} placeholder="React, Node.js, Python" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-slate-700">Visibilité dans l'accueil</label>
                      <SelectInput value={freelanceForm.visible_dans_actualites ? 'true' : 'false'} onChange={(event) => setFreelanceForm({ ...freelanceForm, visible_dans_actualites: event.target.value === 'true' })}>
                        <option value="false">🙈 Non</option>
                        <option value="true">👁️ Oui</option>
                      </SelectInput>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-violet-200/80 bg-gradient-to-br from-violet-50/20 to-white p-5">
                  <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-violet-700">Profil client</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-slate-700">Visibilité dans l'accueil</label>
                      <SelectInput value={clientForm.visible_dans_actualites ? 'true' : 'false'} onChange={(event) => setClientForm({ ...clientForm, visible_dans_actualites: event.target.value === 'true' })}>
                        <option value="false">🙈 Non</option>
                        <option value="true">👁️ Oui</option>
                      </SelectInput>
                    </div>
                  </div>
                </div>
              )}

              {/* Section Localisation */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-5">
                <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-700">📍 Localisation</h4>
                <div className="grid gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Pays</label>
                    <CountrySelect value={location.pays || 'Madagascar'} onChange={(event) => setLocation({ ...location, pays: event.target.value })} />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                >
                  Annuler
                </button>
                <PrimaryButton type="submit" className="px-6 py-2.5">
                  <CheckIcon className="mr-2 h-4 w-4" />
                  Enregistrer les modifications
                </PrimaryButton>
              </div>
            </form>
          </Panel>
        )}
      </div>
    </PageSection>
  );
}
