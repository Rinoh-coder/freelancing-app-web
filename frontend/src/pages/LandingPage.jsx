import { PrimaryButton } from '../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../components/ui/SecondaryButton.jsx';

export function LandingPage({ setPublicView }) {
  const highlights = [
    ['Annuaire local', 'Rechercher des freelances par domaine, note, ville et pays.'],
    ['Missions fluides', 'Publier une mission comme un post clair, puis gerer les echanges et la suite.'],
    ['Messagerie unifiee', 'Discussions privees, groupes de mission et conversations liees aux projets.'],
  ];

  return (
    <main className="min-h-screen bg-white px-4 py-10 lg:px-10">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <section className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Bridge</p>
          <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Une plateforme locale pour trouver un freelance, publier une mission et collaborer simplement.
          </h1>
          <p className="max-w-3xl text-base leading-7 text-slate-600">
            Bridge connecte clients et freelances dans un environnement clair et local. L inscription est distincte pour chaque type de compte (client ou freelance) : un meme email ne peut pas cumuler les deux roles.
          </p>
          <div className="flex flex-wrap gap-3">
            <PrimaryButton type="button" onClick={() => setPublicView('login')}>Connexion</PrimaryButton>
            <SecondaryButton type="button" onClick={() => setPublicView('register')}>Inscription</SecondaryButton>
            <SecondaryButton type="button" onClick={() => setPublicView('admin-login')}>Acces admin</SecondaryButton>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          {highlights.map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
