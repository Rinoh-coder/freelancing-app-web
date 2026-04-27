// LandingPage.jsx
import { useState, useEffect } from 'react';
import { PrimaryButton } from '../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../components/ui/SecondaryButton.jsx';
import BridgeNetwork from '../components/ui/BridgeNetwork.jsx';

export function LandingPage({ setPublicView }) {
  const highlights = [
    ['Annuaire local', 'Freelances par domaine, note, ville et pays.'],
    ['Missions fluides', 'Publier, echanger, valider, suivre.'],
    ['Messagerie unifiee', 'Prive, mission, projet: tout au meme endroit.'],
  ];

  // Animation du texte "Je suis Client/Freelance"
  const roles = ['Client', 'Freelance'];
  const [displayText, setDisplayText] = useState('');
  const [roleIndex, setRoleIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    const currentRole = roles[roleIndex];
    
    let timeout;
    
    if (!isDeleting && charIndex <= currentRole.length) {
      // Écriture lettre par lettre
      timeout = setTimeout(() => {
        setDisplayText(currentRole.substring(0, charIndex + 1));
        setCharIndex(charIndex + 1);
      }, 100);
    } else if (isDeleting && charIndex > 0) {
      // Effacement lettre par lettre
      timeout = setTimeout(() => {
        setDisplayText(currentRole.substring(0, charIndex - 1));
        setCharIndex(charIndex - 1);
      }, 50);
    } else if (!isDeleting && charIndex === currentRole.length + 1) {
      // Fin de l'écriture, attendre 2 secondes avant d'effacer
      timeout = setTimeout(() => {
        setIsDeleting(true);
      }, 2000);
    } else if (isDeleting && charIndex === 0) {
      // Fin de l'effacement, passer au rôle suivant
      setIsDeleting(false);
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }
    
    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, roleIndex]);

  return (
    <main className="relative h-[100svh] overflow-hidden bg-[#F8FAFC] px-4 py-4 text-slate-900 sm:px-8 sm:py-6 lg:px-10 lg:py-8">
      <BridgeNetwork />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(50,121,249,0.14),transparent_55%),radial-gradient(circle_at_top_right,rgba(124,58,237,0.08),transparent_52%),radial-gradient(circle_at_bottom_left,rgba(15,23,42,0.06),transparent_55%)]" />
        <div className="absolute inset-0 opacity-[0.28] [background-image:linear-gradient(to_right,rgba(15,23,42,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.08)_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(248,250,252,0.92)_0%,rgba(248,250,252,0.72)_45%,rgba(248,250,252,0.96)_100%)]" />
      </div>

      <div className="mx-auto flex h-full max-w-6xl flex-col gap-4 sm:gap-6">
        <header className="bridge-appear flex items-center justify-between gap-4">
                            {/* Animation texte juste en dessous des boutons */}
          <div className="bridge-appear bridge-delay-1 flex justify-end">
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/80 px-4 py-2.5 shadow-sm backdrop-blur-sm sm:px-5 sm:py-3">
              <span className="text-sm font-medium text-slate-700 sm:text-base">Je suis un </span>
              <div className="relative min-w-[80px]">
                <span className="text-sm font-semibold text-transparent sm:text-base">
                  {displayText || ' '}
                </span>
                <span className="absolute left-0 top-0 text-sm font-semibold text-blue-600 sm:text-base">
                  {displayText}
                </span>
                <span className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-blue-600 align-middle sm:h-6"></span>
              </div>
              <span className="text-sm font-medium text-slate-700 sm:text-base">
                dans{" "}
                <span className="font-semibold text-lg sm:text-xl bg-gradient-to-r from-blue-600 via-violet-600 to-indigo-500 bg-clip-text text-transparent tracking-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  Bridge
                </span>
              </span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <SecondaryButton type="button" className="px-3 py-2 text-sm" onClick={() => setPublicView('register')}>
              Inscription
            </SecondaryButton>
            <PrimaryButton type="button" className="px-3 py-2 text-sm" onClick={() => setPublicView('login')}>
              Connexion
            </PrimaryButton>
          </div>

        </header>



        <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section className="min-h-0">
            <div className="space-y-4 sm:space-y-5">
              <div className="bridge-appear bridge-delay-1 inline-flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1.5 text-xs font-semibold text-slate-700 backdrop-blur">
                <span className="bridge-dot inline-flex h-2 w-2 rounded-full bg-blue-600" />
                <span>Bridge : Plateforme de Freelancing locale</span>
              </div>

              <h1 className="bridge-appear bridge-delay-2 max-w-xl text-[clamp(2.05rem,4.8vw,3.55rem)] font-semibold leading-[1.02] tracking-tight text-slate-950">
                Rejoignez une communauté qui transforme les idées en réalité.
              </h1>

              <p className="bridge-appear bridge-delay-3 max-w-xl text-sm leading-6 text-slate-700 sm:text-base sm:leading-7">
                Une plateforme pensée pour révéler les talents, accélérer les projets et faire naître des collaborations qui comptent.
              </p>

              {/* <div className="bridge-appear bridge-delay-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="hidden sm:inline rounded-full border border-slate-200/70 bg-white/70 px-3 py-1.5 backdrop-blur">Pensé pour VOUS !</span>
              </div> */}
            </div>
          </section>

          <aside className="min-h-0">
            <div className="bridge-appear bridge-delay-2 bridge-float bridge-sheen ui-surface p-4 transition duration-300 hover:-translate-y-0.5 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-600">Essentiel</p>
                <p className="hidden sm:block text-xs text-slate-500">Bridge</p>
              </div>

              <div className="mt-4 grid gap-0">
                {highlights.map(([title, text], index) => (
                  <div
                    key={title}
                    className={`flex items-start gap-3 py-3 ${index === 0 ? '' : 'border-t border-slate-200/70'}`}
                  >
                    <span className="bridge-dot mt-1.5 inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-500" />
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-slate-950 sm:text-base">{title}</h2>
                      <p className="mt-0.5 text-sm leading-5 text-slate-700">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <footer className="bridge-appear bridge-delay-3 flex items-center justify-between gap-3 text-xs text-slate-600">
          <span className="truncate">© {new Date().getFullYear()} Bridge</span>
          <span className="hidden sm:inline">Aller droit au but.</span>
        </footer>
      </div>
    </main>
  );
}