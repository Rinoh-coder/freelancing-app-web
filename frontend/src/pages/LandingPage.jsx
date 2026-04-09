import { PrimaryButton } from '../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../components/ui/SecondaryButton.jsx';

export function LandingPage({ setPublicView }) {
  const highlights = [
    ['Annuaire local', 'Rechercher des freelances par domaine, note, ville et pays.'],
    ['Missions fluides', 'Publier une mission comme un post clair, puis gerer les echanges et la suite.'],
    ['Messagerie unifiee', 'Discussions privees, groupes de mission et conversations liees aux projets.'],
  ];

  return (
    <main className="min-h-screen px-4 py-8 lg:px-10 lg:py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Bridge</p>
            <h1 className="font-display max-w-4xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Une plateforme locale, claire et élégante pour travailler ensemble.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Bridge connecte clients et freelances dans un environnement sobre, professionnel et vivant. Chaque compte garde son cadre, ses outils et ses relations sans surcharge visuelle.
            </p>
            <div className="flex flex-wrap gap-3">
              <PrimaryButton type="button" onClick={() => setPublicView('login')}>Connexion</PrimaryButton>
              <SecondaryButton type="button" onClick={() => setPublicView('register')}>Inscription</SecondaryButton>
              <SecondaryButton type="button" onClick={() => setPublicView('admin-login')}>Accès admin</SecondaryButton>
            </div>
          </div>

          <div className="grid gap-4 rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_20px_48px_rgba(15,23,42,0.08)]">
            <div className="rounded-[24px] bg-slate-900 px-5 py-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-300">Plateforme</p>
              <p className="mt-3 font-display text-2xl">Une interface lisible, moderne et crédible.</p>
              <p className="mt-3 max-w-md text-sm leading-6 text-slate-300">Des couleurs discrètes, des surfaces douces, des titres plus élégants et une hiérarchie claire sur toute la plateforme.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Clarté</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">Lecture directe</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Style</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">Classique vivant</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Base</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">Fond clair</p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          {highlights.map(([title, text], index) => (
            <div key={title} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
              <div className="mb-3 h-1.5 w-12 rounded-full bg-gradient-to-r from-slate-900 via-slate-700 to-slate-400" />
              <h2 className="font-display text-lg font-semibold text-slate-900">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
