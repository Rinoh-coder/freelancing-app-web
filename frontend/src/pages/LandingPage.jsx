import { Panel } from '../components/ui/Panel.jsx';
import { PrimaryButton } from '../components/ui/PrimaryButton.jsx';
import { SecondaryButton } from '../components/ui/SecondaryButton.jsx';

export function LandingPage({ setPublicView }) {
  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 lg:px-8 lg:py-10">
      <div className="mx-auto grid max-w-6xl gap-6">
        <Panel className="p-8 lg:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Bridge</p>
          <h1 className="mt-3 max-w-4xl text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Une plateforme locale pour trouver un freelance, publier une mission et collaborer simplement.
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            Bridge connecte clients et freelances dans un environnement clair et local. L inscription est distincte pour chaque type de compte (client ou freelance) : un meme email ne peut pas cumuler les deux roles.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <PrimaryButton type="button" onClick={() => setPublicView('login')}>Connexion</PrimaryButton>
            <SecondaryButton type="button" onClick={() => setPublicView('register')}>Inscription</SecondaryButton>
            <SecondaryButton type="button" onClick={() => setPublicView('admin-login')}>Acces admin</SecondaryButton>
          </div>
        </Panel>

        <div className="grid gap-4 lg:grid-cols-3">
          {[
            ['Annuaire local', 'Rechercher des freelances par domaine, note, ville et pays.'],
            ['Missions fluides', 'Publier une mission comme un post clair, puis gerer les echanges et la suite.'],
            ['Messagerie unifiee', 'Discussions privees, groupes de mission et conversations liees aux projets.'],
          ].map(([title, text]) => (
            <Panel key={title} className="p-6">
              <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
            </Panel>
          ))}
        </div>
      </div>
    </main>
  );
}
