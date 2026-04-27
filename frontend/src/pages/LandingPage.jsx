import { PrimaryButton } from '../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../components/ui/SecondaryButton.jsx';

export function LandingPage({ setPublicView }) {
  const highlights = [
    ['Annuaire local', 'Freelances par domaine, note, ville et pays.'],
    ['Missions fluides', 'Publier, echanger, valider, suivre.'],
    ['Messagerie unifiee', 'Prive, mission, projet: tout au meme endroit.'],
  ];

  return (
    <main className="h-[100svh] overflow-hidden px-4 py-4 sm:px-8 sm:py-6 lg:px-10 lg:py-8">
      <div className="mx-auto flex h-full max-w-6xl flex-col gap-4 sm:gap-6">
        <header className="bridge-appear flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Bridge</p>
            <p className="truncate text-xs text-slate-500">Clients et freelances, sans surcharge.</p>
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

        <div className="grid min-h-0 flex-1 gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <section className="min-h-0">
            <div className="space-y-4 sm:space-y-5">
              <h1 className="bridge-appear bridge-delay-1 font-display max-w-xl text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05] tracking-tight text-slate-900">
                Une plateforme claire et elegante pour travailler ensemble.
              </h1>
              <p className="bridge-appear bridge-delay-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                Trouve le bon profil, lance une mission, puis garde l&apos;historique et les decisions au meme endroit.
              </p>

              <div className="bridge-appear bridge-delay-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="hidden sm:inline">Etat: beta</span>
              </div>
            </div>
          </section>

          <aside className="min-h-0">
            <div className="bridge-appear bridge-delay-2 bridge-float bridge-sheen rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-[0_12px_30px_rgba(15,23,42,0.04)] backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(15,23,42,0.06)] sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Essentiel</p>
              <div className="mt-3 grid gap-3">
                {highlights.map(([title, text]) => (
                  <div key={title} className="flex items-start gap-3">
                    <span className="bridge-dot mt-1.5 inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-500" />
                    <div className="min-w-0">
                      <h2 className="font-display text-sm font-semibold text-slate-900 sm:text-base">{title}</h2>
                      <p className="mt-0.5 text-sm leading-5 text-slate-600">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <footer className="bridge-appear bridge-delay-3 flex items-center justify-between gap-3 text-xs text-slate-500">
          <span className="truncate">© {new Date().getFullYear()} Bridge</span>
          <span className="hidden sm:inline">Plateforme locale, simple, pro.</span>
        </footer>
      </div>
    </main>
  );
}
