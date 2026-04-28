import { useEffect, useMemo, useRef, useState } from 'react';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { Panel } from '../../components/ui/Panel.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';
import { TextInput } from '../../components/ui/TextInput.jsx';
import { TextArea } from '../../components/ui/TextArea.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { BriefcaseIcon, CloseIcon, EyeIcon, EyeOffIcon, LinkIcon, LocationIcon, PencilIcon, PlusIcon } from '../../components/ui/icons.jsx';
import { normalizeExternalUrl, resolvePhotoUrl } from '../../utils/url.js';

function parsePortfolioLinks(value) {
  return String(value || '')
    .split(/\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function serializePortfolioLinks(values) {
  return (Array.isArray(values) ? values : [])
    .map((item) => String(item || '').trim())
    .filter(Boolean)
    .join('\n');
}

function StepDot({ active }) {
  return <span className={active ? 'h-2.5 w-8 rounded-full bg-gradient-to-r from-blue-500 to-violet-500 shadow-sm' : 'h-2.5 w-2.5 rounded-full bg-slate-300'} />;
}

function PortfolioSection({ title, hint = '', children }) {
  return (
    <section className="grid gap-2 border-l border-slate-200/80 pl-4">
      <div className="min-w-0">
        <h4 className="text-sm font-semibold break-words text-slate-900">{title}</h4>
        {hint ? <p className="mt-1 text-xs leading-5 text-slate-500">{hint}</p> : null}
      </div>
      <div className="min-w-0 break-words text-center text-sm leading-7 text-slate-700">{children}</div>
    </section>
  );
}

function PortfolioMetric({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3 border-b border-slate-200/70 py-3 last:border-b-0">
      <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
        <p className="mt-1 break-words text-sm leading-6 text-slate-900">{value || 'Non renseigné'}</p>
      </div>
    </div>
  );
}

function PortfolioField({ label, value }) {
  return (
    <div className="border-b border-slate-200/70 py-3 last:border-b-0">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm leading-6 text-slate-900">{value || 'Non renseigné'}</p>
    </div>
  );
}

function PortfolioArticleSection({ title, children }) {
  return (
    <section className="border-t border-slate-200/80 pt-5 first:border-t-0 first:pt-0">
      <h4 className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">{title}</h4>
      <div className="mt-4 text-center text-sm leading-7 text-slate-800">{children}</div>
    </section>
  );
}

function PortfolioMediaRail({ imageUrl, videoUrl, externalUrl, title }) {
  const railRef = useRef(null);
  const mediaItems = useMemo(() => {
    const items = [];
    if (imageUrl) items.push({ key: 'image', kind: 'image', url: imageUrl });
    if (videoUrl) items.push({ key: 'video', kind: 'video', url: videoUrl });
    if (externalUrl) items.push({ key: 'external', kind: 'external', url: externalUrl });
    return items;
  }, [imageUrl, videoUrl, externalUrl]);

  function scroll(direction) {
    if (!railRef.current) return;
    const amount = Math.max(railRef.current.clientWidth - 48, 280);
    railRef.current.scrollBy({ left: direction * amount, behavior: 'smooth' });
  }

  if (mediaItems.length === 0) {
    return (
      <div className="flex min-h-[12rem] items-center justify-center rounded-[20px] border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
        Aucune preuve visuelle n&apos;est disponible pour cette réalisation.
      </div>
    );
  }

  return (
    <div className="relative min-w-0">
      {mediaItems.length > 1 ? (
        <>
          <button type="button" onClick={() => scroll(-1)} className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-sm" aria-label="Media précédent" title="Media précédent">
            ‹
          </button>
          <button type="button" onClick={() => scroll(1)} className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-sm" aria-label="Media suivant" title="Media suivant">
            ›
          </button>
        </>
      ) : null}

      <div
        ref={railRef}
        className={`grid min-w-0 gap-3 overflow-x-auto scroll-smooth rounded-[20px] bg-slate-50/40 p-2 [scrollbar-width:thin] [scrollbar-color:rgb(203_213_225)_transparent] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 ${
          mediaItems.length > 1 ? 'grid-flow-col auto-cols-[minmax(18rem,24rem)] snap-x snap-mandatory' : 'grid-cols-1'
        }`}
      >
        {mediaItems.map((item) => (
          <div key={item.key} className={`min-w-0 overflow-hidden rounded-[16px] border border-slate-200/80 bg-white ${mediaItems.length > 1 ? 'snap-center' : ''}`}>
            {item.kind === 'video' ? (
              <video controls className="max-h-[220px] w-full bg-black object-contain" src={resolvePhotoUrl(item.url)} />
            ) : item.kind === 'external' ? (
              <a href={normalizeExternalUrl(item.url)} target="_blank" rel="noreferrer" className="flex min-h-[180px] items-center justify-center gap-3 px-6 py-8 text-center text-sm text-slate-600 transition hover:bg-slate-50">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <LinkIcon className="h-5 w-5" />
                </span>
                <span className="min-w-0 break-all font-medium text-slate-900">{item.url}</span>
              </a>
            ) : (
              <img src={resolvePhotoUrl(item.url)} alt={title || 'Preuve du portfolio'} className="max-h-[220px] w-full object-contain" />
            )}
          </div>
        ))}
      </div>

      {mediaItems.length > 1 ? <p className="mt-2 text-center text-xs text-slate-500">Faites défiler pour voir les autres médias.</p> : null}
    </div>
  );
}

function WizardFrame({ step, totalSteps, title, subtitle, children, onPrevious, onNext, onClose, isLastStep, error, modeLabel = 'Ajouter un portfolio' }) {
  const progressWidth = `${((step + 1) / totalSteps) * 100}%`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true">
      <button type="button" aria-label="Fermer" className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[30px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f7fbff_100%)] shadow-[0_24px_80px_rgba(15,23,42,0.28)]">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-[radial-gradient(circle_at_top,#eff6ff,transparent_58%),linear-gradient(180deg,#ffffff_0%,#f8fbff_100%)] px-5 py-5 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">{modeLabel}</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
          </div>
          <IconButton type="button" title="Fermer" aria-label="Fermer" onClick={onClose}>
            <CloseIcon className="h-4.5 w-4.5" />
          </IconButton>
        </div>

        <div className="px-5 pt-4 sm:px-6">
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-emerald-500 transition-all duration-300" style={{ width: progressWidth }} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {Array.from({ length: totalSteps }).map((_, index) => (
              <StepDot key={index} active={index === step} />
            ))}
          </div>
        </div>

        <form className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6 [scrollbar-width:thin] [scrollbar-color:rgb(96_165_250)_rgb(226_232_240)] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-slate-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-blue-300 hover:[&::-webkit-scrollbar-thumb]:bg-blue-400" onSubmit={onNext}>
          <div className="rounded-[28px] border border-slate-200 bg-white/80 p-4 shadow-[0_10px_30px_rgba(15,23,42,0.04)] sm:p-6">
            {error ? <p className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">{error}</p> : null}
            {children}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <SecondaryButton type="button" onClick={onClose}>
              Annuler
            </SecondaryButton>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <SecondaryButton type="button" onClick={onPrevious} disabled={step === 0}>
                Retour
              </SecondaryButton>
              <PrimaryButton type="submit">{isLastStep ? 'Enregistrer le portfolio' : 'Continuer'}</PrimaryButton>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function PortfolioFormDialog({ open, form, setForm, onClose, onSubmit, modeLabel }) {
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [linkDrafts, setLinkDrafts] = useState(['']);
  const formRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setStep(0);
      setError('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      setImagePreview('');
      setLinkDrafts(['']);
      return undefined;
    }

    if (!form.image_file && !form.image_url) {
      setImagePreview('');
      return undefined;
    }

    if (form.image_file) {
      const nextPreview = URL.createObjectURL(form.image_file);
      setImagePreview(nextPreview);
      return () => URL.revokeObjectURL(nextPreview);
    }

    setImagePreview(resolvePhotoUrl(form.image_url));
    return undefined;
  }, [open, form.image_file, form.image_url]);

  useEffect(() => {
    if (!open) return undefined;
    const parsedLinks = parsePortfolioLinks(form.external_url || form.lien_externe || '');
    setLinkDrafts(parsedLinks.length > 0 ? parsedLinks : ['']);
    return undefined;
  }, [open, form.external_url, form.lien_externe]);

  useEffect(() => {
    if (!open) return undefined;
    const joinedLinks = serializePortfolioLinks(linkDrafts);
    const currentLinks = String(form.external_url || form.lien_externe || '').trim();
    if (joinedLinks !== currentLinks) {
      setForm((current) => ({
        ...current,
        external_url: joinedLinks,
        lien_externe: joinedLinks,
      }));
    }
    return undefined;
  }, [open, linkDrafts, form.external_url, form.lien_externe, setForm]);

  useEffect(() => {
    if (formRef.current) formRef.current.scrollTop = 0;
  }, [step]);

  if (!open) return null;

  const totalSteps = 5;
  const isLastStep = step === totalSteps - 1;

  function updateField(name, value) {
    setForm({ ...form, [name]: value });
  }

  function updateLinkDraft(index, value) {
    setLinkDrafts((current) => current.map((link, currentIndex) => (currentIndex === index ? value : link)));
  }

  function addLinkDraft() {
    setLinkDrafts((current) => [...current, '']);
  }

  function removeLinkDraft(index) {
    setLinkDrafts((current) => {
      const next = current.filter((_, currentIndex) => currentIndex !== index);
      return next.length > 0 ? next : [''];
    });
  }

  function validateStep(currentStep) {
    if (currentStep === 0) {
      if (!form.titre.trim()) return 'Le nom du projet est obligatoire.';
      if (!form.type_projet.trim()) return 'Le type de projet est obligatoire.';
      if (!form.domaine.trim()) return 'Le domaine du projet est obligatoire.';
      if (!form.date_debut) return 'La date de début est obligatoire.';
    }

    if (currentStep === 1 && !form.contexte.trim()) return 'Le contexte du projet est obligatoire.';
    if (currentStep === 2 && !form.mission_detail.trim()) return 'La mission détaillée est obligatoire.';

    if (currentStep === 3) {
      if (!form.solution_apportee.trim()) return 'La solution apportée est obligatoire.';
      if (!form.realisation_concrete.trim()) return 'La réalisation concrète est obligatoire.';
      if (!form.outils_competences.trim()) return 'Les outils et compétences sont obligatoires.';
    }

    if (currentStep === 4) {
      if (!form.resultats_impact.trim()) return 'Les résultats ou l impact sont obligatoires.';
      if (!form.difficultes_solutions.trim()) return 'Les difficultés et solutions sont obligatoires.';
      if (!form.role_precis.trim()) return 'Le rôle précis est obligatoire.';
      if (!form.image_file && !form.image_url && !form.external_url && !form.lien_externe) {
        return 'Ajoutez au moins une preuve visuelle ou un lien externe.';
      }
    }

    return '';
  }

  async function handleContinue(event) {
    event.preventDefault();
    const nextError = validateStep(step);
    if (nextError) {
      setError(nextError);
      return;
    }

    setError('');

    if (!isLastStep) {
      setStep((current) => Math.min(current + 1, totalSteps - 1));
      return;
    }

    try {
      await onSubmit(event);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const stepMeta = [
    { title: 'Identification du projet', subtitle: 'Nom, type, secteur et dates' },
    { title: 'Contexte', subtitle: 'Situation de départ et besoin' },
    { title: 'Mission', subtitle: 'Ton role exact' },
    { title: 'Realisation', subtitle: 'Solution, livrables et outils' },
    { title: 'Impact et preuves', subtitle: 'Résultats, preuves et role précis' },
  ];

  return (
    <WizardFrame
      step={step}
      totalSteps={totalSteps}
      title={stepMeta[step].title}
      subtitle={stepMeta[step].subtitle}
      onClose={onClose}
      onPrevious={() => {
        setError('');
        setStep((current) => Math.max(current - 1, 0));
      }}
      onNext={handleContinue}
      isLastStep={isLastStep}
      error={error}
      modeLabel={modeLabel}
    >
      <div ref={formRef} className="grid gap-5">
        {step === 0 ? (
          <>
            <PortfolioSection title="Nom du projet" hint="Champ texte obligatoire. Exemple: Refonte dashboard e-commerce.">
              <TextInput value={form.titre} onChange={(event) => updateField('titre', event.target.value)} placeholder="Nom du projet" required />
            </PortfolioSection>

            <div className="grid gap-4 md:grid-cols-2">
              <PortfolioSection title="Type de projet" hint="Champ texte obligatoire. Exemple: site web, logo, video, article, gestion.">
                <TextInput value={form.type_projet} onChange={(event) => updateField('type_projet', event.target.value)} placeholder="Type de projet" required />
              </PortfolioSection>

              <PortfolioSection title="Domaine / secteur" hint="Champ texte obligatoire. Exemple: e-commerce, education, logistique.">
                <TextInput value={form.domaine} onChange={(event) => updateField('domaine', event.target.value)} placeholder="Domaine du projet" required />
              </PortfolioSection>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <PortfolioSection title="Date de debut" hint="Champ date obligatoire.">
                <TextInput type="date" value={form.date_debut} onChange={(event) => updateField('date_debut', event.target.value)} required />
              </PortfolioSection>

              <PortfolioSection title="Date de fin" hint="Champ date optionnel si le projet est toujours ouvert.">
                <TextInput type="date" value={form.date_fin} onChange={(event) => updateField('date_fin', event.target.value)} />
              </PortfolioSection>
            </div>
          </>
        ) : null}

        {step === 1 ? (
          <PortfolioSection title="Contexte du projet" hint="Texte long obligatoire. Décris la situation de départ, le client ou la cible, le besoin et le problème.">
            <TextArea value={form.contexte} onChange={(event) => updateField('contexte', event.target.value)} rows="10" placeholder="Qui est le client ou la cible ? Quel était le besoin ? Quel problème existait ?" required />
          </PortfolioSection>
        ) : null}

        {step === 2 ? (
          <PortfolioSection title="Mission" hint="Texte long obligatoire. Décris ce que tu devais faire exactement.">
            <TextArea value={form.mission_detail} onChange={(event) => updateField('mission_detail', event.target.value)} rows="10" placeholder="Objectif principal, taches confiees, role attendu..." required />
          </PortfolioSection>
        ) : null}

        {step === 3 ? (
          <div className="grid gap-4">
            <PortfolioSection title="Solution apportee" hint="Texte long obligatoire. Montre ton approche et tes choix.">
              <TextArea value={form.solution_apportee} onChange={(event) => updateField('solution_apportee', event.target.value)} rows="8" placeholder="Approche utilisee, etapes principales, raisons des choix..." required />
            </PortfolioSection>

            <PortfolioSection title="Réalisation concrète" hint="Texte long obligatoire. Décris ce que le client a reçu.">
              <TextArea value={form.realisation_concrete} onChange={(event) => updateField('realisation_concrete', event.target.value)} rows="8" placeholder="Livrables remis : site web, API, maquette, vidéo finale..." required />
            </PortfolioSection>

            <PortfolioSection title="Outils et competences" hint="Champ texte obligatoire. Reste precis et pertinent.">
              <TextInput value={form.outils_competences} onChange={(event) => updateField('outils_competences', event.target.value)} placeholder="React, Figma, SEO, montage video..." required />
            </PortfolioSection>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="grid gap-4">
            <PortfolioSection title="Résultats / impact" hint="Texte long obligatoire. Même estime, si le retour client est partiel.">
              <TextArea value={form.resultats_impact} onChange={(event) => updateField('resultats_impact', event.target.value)} rows="6" placeholder="Résultat obtenu, amélioration observée, retour client..." required />
            </PortfolioSection>

            <PortfolioSection title="Difficultés et solutions" hint="Texte long obligatoire. Cette partie renforce la crédibilité du portfolio.">
              <TextArea value={form.difficultes_solutions} onChange={(event) => updateField('difficultes_solutions', event.target.value)} rows="6" placeholder="Problème rencontré, comment tu l'as résolu..." required />
            </PortfolioSection>

            <div className="grid gap-4 xl:grid-cols-2">
              <PortfolioSection title="Image" hint="Une seule image principale pour cette réalisation.">
                <div className="grid gap-3">
                  <input type="file" accept="image/*" className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700" onChange={(event) => updateField('image_file', event.target.files?.[0] || null)} />
                  {form.image_file ? <p className="text-xs text-slate-500">Image sélectionnée : {form.image_file.name}</p> : form.image_url ? <p className="text-xs text-slate-500">Image déjà liée au portfolio.</p> : <p className="text-xs text-slate-500">Ajoute une capture, une maquette ou une photo du résultat.</p>}
                  {imagePreview ? (
                    <div className="overflow-hidden rounded-[18px] border border-slate-200 bg-slate-50">
                      <img src={imagePreview} alt="Aperçu de la preuve image" className="max-h-56 w-full object-contain" />
                    </div>
                  ) : null}
                  <SecondaryButton type="button" onClick={() => { updateField('image_file', null); updateField('image_url', ''); }} className="w-fit">
                    Effacer l'image
                  </SecondaryButton>
                </div>
              </PortfolioSection>

              <PortfolioSection title="Liens de reference" hint="Ajoute un lien par champ. GitHub, site web, article, video externe ou preuve supplementaire.">
                <div className="grid gap-3">
                  <div className="grid gap-3">
                    {linkDrafts.map((link, index) => (
                      <div key={`link-${index}`} className="grid gap-2 rounded-[18px] border border-slate-200 bg-slate-50 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Lien {index + 1}</p>
                          <IconButton
                            type="button"
                            title="Supprimer ce lien"
                            aria-label="Supprimer ce lien"
                            onClick={() => removeLinkDraft(index)}
                            disabled={linkDrafts.length === 1}
                          >
                            <CloseIcon className="h-4 w-4" />
                          </IconButton>
                        </div>
                        <TextInput
                          type="url"
                          value={link}
                          onChange={(event) => updateLinkDraft(index, event.target.value)}
                          placeholder="https://github.com/mon-projet"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <SecondaryButton type="button" onClick={addLinkDraft} className="w-fit">
                      <PlusIcon className="mr-2 h-4 w-4" />
                      Ajouter un lien
                    </SecondaryButton>
                    <SecondaryButton
                      type="button"
                      onClick={() => {
                        setLinkDrafts(['']);
                        updateField('external_url', '');
                        updateField('lien_externe', '');
                      }}
                      className="w-fit"
                    >
                      Effacer tous les liens
                    </SecondaryButton>
                  </div>

                  <div className="grid gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3">
                    {parsePortfolioLinks(form.external_url || form.lien_externe || '').length > 0 ? (
                      parsePortfolioLinks(form.external_url || form.lien_externe || '').map((link) => (
                        <a key={link} href={normalizeExternalUrl(link)} target="_blank" rel="noreferrer" className="block break-all text-sm text-slate-700 underline decoration-slate-300 underline-offset-4">
                          {link}
                        </a>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">Aucun lien saisi pour le moment.</p>
                    )}
                  </div>
                </div>
              </PortfolioSection>
            </div>

            <PortfolioSection title="Ton rôle précis" hint="Texte long obligatoire. Indique ce que tu as fait exactement.">
              <TextArea value={form.role_precis} onChange={(event) => updateField('role_precis', event.target.value)} rows="6" placeholder="Ce que tu as fait exactement..." required />
            </PortfolioSection>
          </div>
        ) : null}
      </div>
    </WizardFrame>
  );
}

function formatPortfolioDate(value) {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleDateString('fr-FR');
}

function formatPortfolioDateTime(value) {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function PortfolioView({
  currentUser,
  portfolioOwner,
  portfolioForm,
  setPortfolioForm,
  showPortfolioForm,
  setShowPortfolioForm,
  handleCreatePortfolioItem,
  portfolioEditingItemId,
  portfolioFocusItemId,
  handleEditPortfolioItem,
  handleTogglePortfolioLike,
  handleOpenPortfolioForm,
  handleClosePortfolioForm,
}) {
  const owner = portfolioOwner || currentUser;
  const items = owner?.freelanceProfile?.portfolio || [];
  const canEdit = !portfolioOwner || Number(portfolioOwner.id) === Number(currentUser?.id);
  const headingTitle = canEdit ? 'Mes réalisations' : 'Portfolio du freelance';
  const [showAllItems, setShowAllItems] = useState(false);
  const sortedItems = useMemo(() => [...items].sort((left, right) => new Date(right.created_at || 0) - new Date(left.created_at || 0)), [items]);
  const focusedItem = useMemo(
    () => sortedItems.find((item) => Number(item.id) === Number(portfolioFocusItemId)) || null,
    [sortedItems, portfolioFocusItemId]
  );
  const displayItems = focusedItem && !showAllItems ? [focusedItem] : sortedItems;

  useEffect(() => {
    setShowAllItems(false);
  }, [portfolioFocusItemId, owner?.id]);

  return (
    <PageSection
      eyebrow="Portfolio"
      title={headingTitle}
      description={canEdit ? 'Vue continue, du plus récent au plus ancien, pour montrer les preuves de votre travail.' : `Portfolio de ${[owner?.prenom, owner?.nom].filter(Boolean).join(' ').trim() || 'ce freelance'}.`}
      actions={
        canEdit ? (
          <IconButton type="button" tone="primary" title="Ajouter un portfolio" aria-label="Ajouter un portfolio" onClick={() => handleOpenPortfolioForm?.()}>
            <PlusIcon className="h-4.5 w-4.5" />
          </IconButton>
        ) : null
      }
    >
      <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-[linear-gradient(180deg,#fbfcfe_0%,#ffffff_100%)] p-4 shadow-[0_12px_40px_rgba(15,23,42,0.05)] sm:p-6">
        <div className="grid min-w-0 gap-4">
          <Panel className="border-0 bg-transparent p-0 shadow-none">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Portfolio freelance</p>
                <h3 className="mt-1 text-xl font-semibold text-slate-900">Preuves, cas concrets et réalisations</h3>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">Chaque projet est affiche en sequence, avec une structure proche d'un article de journal: un titre, un résumé, des repères et le détail.</p>
              </div>
              <div className="grid gap-2 text-right text-xs text-slate-500">
                <span className="font-semibold uppercase tracking-[0.16em] text-slate-500">{sortedItems.length} projet{sortedItems.length > 1 ? 's' : ''}</span>
                <span>Plus recent en haut</span>
              </div>
            </div>
          </Panel>

          {displayItems.length > 0 ? (
            <div className="grid min-w-0 gap-6">
              {displayItems.map((item, index) => (
                <section key={item.id} className="min-w-0 border-t border-slate-200/70 py-8 first:border-t-0 first:pt-0">
                  <div className="flex min-w-0 flex-wrap items-start justify-between gap-3 py-2 sm:py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{focusedItem && !showAllItems ? 'Réalisation mise en avant' : `Réalisation ${displayItems.length - index}`}</p>
                      <h3 className="mt-1 break-words text-2xl font-semibold text-slate-900">{item.titre}</h3>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
                        {item.type_projet ? (
                          <span className="inline-flex min-w-0 items-center gap-2 border-b border-slate-200 pb-0.5 pr-2">
                            <BriefcaseIcon className="h-3.5 w-3.5 flex-none text-slate-500" />
                            <span className="min-w-0 break-words">{item.type_projet}</span>
                          </span>
                        ) : null}
                        {item.domaine ? (
                          <span className="inline-flex min-w-0 items-center gap-2 border-b border-slate-200 pb-0.5 pr-2">
                            <LocationIcon className="h-3.5 w-3.5 flex-none text-slate-500" />
                            <span className="min-w-0 break-words">{item.domaine}</span>
                          </span>
                        ) : null}
                        {item.periode ? <span className="border-b border-slate-200 pb-0.5 pr-2 text-slate-700">{item.periode}</span> : null}
                      </div>
                    </div>
                    {canEdit ? (
                      <IconButton type="button" title="Modifier cette réalisation" aria-label="Modifier cette réalisation" onClick={() => handleEditPortfolioItem?.(item)}>
                        <PencilIcon className="h-4.5 w-4.5" />
                      </IconButton>
                    ) : null}
                  </div>

                  <div className="grid gap-6 py-5">
                    <PortfolioArticleSection title="Liens de référence">
                      <div className="space-y-2">
                        {String(item.external_url || item.lien_externe || '')
                          .split(/\n+/)
                          .map((link) => link.trim())
                          .filter(Boolean)
                          .length > 0 ? (
                          String(item.external_url || item.lien_externe || '')
                            .split(/\n+/)
                            .map((link) => link.trim())
                            .filter(Boolean)
                            .map((link) => (
                              <a key={link} href={link} target="_blank" rel="noreferrer" className="block break-all text-sm text-slate-700 underline decoration-slate-300 underline-offset-4">
                                {link}
                              </a>
                            ))
                        ) : (
                          <p className="break-words">Non renseigné</p>
                        )}
                      </div>
                    </PortfolioArticleSection>

                    <PortfolioMediaRail
                      imageUrl={item.image_url || (item.type_item === 'image' ? item.media_url || '' : '')}
                      videoUrl={''}
                      externalUrl={''}
                      title={item.titre}
                    />

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        title={item.liked_by_me ? 'Retirer le feu' : 'Envoyer le feu'}
                        aria-label={item.liked_by_me ? 'Retirer le feu' : 'Envoyer le feu'}
                        aria-pressed={Boolean(item.liked_by_me)}
                        onClick={() => handleTogglePortfolioLike?.(item.id, owner?.id)}
                        className={item.liked_by_me ? 'inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2 py-1 text-sm font-semibold text-slate-700 transition hover:bg-blue-200' : 'inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-1 text-sm font-semibold text-slate-700 transition hover:bg-slate-200'}
                      >
                        <span className={item.liked_by_me ? 'text-lg leading-none' : 'text-lg leading-none opacity-60'}>🔥</span>
                        <span className={item.liked_by_me ? 'text-blue-700' : 'text-slate-600'}>{Number(item.likes_count || 0)}</span>
                      </button>
                    </div>

                  <div className="grid min-w-0 gap-5">
                    <PortfolioArticleSection title="Contexte">
                      <p className="break-words">{item.contexte || 'Non renseigné'}</p>
                    </PortfolioArticleSection>
                    <PortfolioArticleSection title="Mission">
                      <p className="break-words">{item.mission_detail || 'Non renseigné'}</p>
                    </PortfolioArticleSection>
                    <PortfolioArticleSection title="Solution apportee">
                      <p className="break-words">{item.solution_apportee || 'Non renseignée'}</p>
                    </PortfolioArticleSection>
                    <PortfolioArticleSection title="Réalisation concrète">
                      <p className="break-words">{item.realisation_concrete || 'Non renseignée'}</p>
                    </PortfolioArticleSection>
                    <PortfolioArticleSection title="Resultat">
                      <p className="break-words">{item.resultats_impact || 'Non renseignés'}</p>
                    </PortfolioArticleSection>
                    <PortfolioArticleSection title="Outils et competences">
                      <p className="break-words">{item.outils_competences || 'Non renseignés'}</p>
                    </PortfolioArticleSection>
                    <PortfolioArticleSection title="Difficultes et solutions">
                      <p className="break-words">{item.difficultes_solutions || 'Non renseignées'}</p>
                    </PortfolioArticleSection>
                    <PortfolioArticleSection title="Role precise">
                      <p className="break-words">{item.role_precis || 'Non renseigné'}</p>
                    </PortfolioArticleSection>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-400">
                    <span>Publié le {formatPortfolioDate(item.created_at)}</span>
                    <span>Dernière modification {formatPortfolioDateTime(item.updated_at || item.created_at)}</span>
                  </div>
                </div>
              </section>
              ))}

              {focusedItem ? (
                <div className="flex justify-center">
                  <SecondaryButton type="button" onClick={() => setShowAllItems((current) => !current)} className="w-fit">
                    {showAllItems ? <EyeOffIcon className="mr-2 h-4 w-4" /> : <EyeIcon className="mr-2 h-4 w-4" />}
                    {showAllItems ? 'Voir moins' : 'Voir plus'}
                  </SecondaryButton>
                </div>
              ) : null}
            </div>
          ) : (
            <EmptyState title="Aucun portfolio" text="Ajoutez votre première réalisation pour commencer à montrer vos preuves de travail." />
          )}
        </div>
      </div>

      {canEdit ? (
        <PortfolioFormDialog
          open={showPortfolioForm}
          form={portfolioForm}
          setForm={setPortfolioForm}
          onClose={() => handleClosePortfolioForm?.()}
          onSubmit={handleCreatePortfolioItem}
          modeLabel={portfolioEditingItemId ? 'Modifier une réalisation' : 'Ajouter un portfolio'}
        />
      ) : null}
    </PageSection>
  );
}

