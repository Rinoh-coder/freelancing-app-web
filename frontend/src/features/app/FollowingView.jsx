import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { BookmarkIcon, MessageIcon, UserIcon } from '../../components/ui/icons.jsx';

function ProfileActions({ freelancer, handleContactFreelancer, handleViewFreelancerProfile, handleToggleFollow }) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <button
        type="button"
        title="Message"
        aria-label="Message"
        onClick={() => handleContactFreelancer(freelancer.id, freelancer.prenom || freelancer.nom)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700"
      >
        <MessageIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        title="Voir profil"
        aria-label="Voir profil"
        onClick={() => handleViewFreelancerProfile(freelancer.id)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
      >
        <UserIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        title="Retirer du suivi"
        aria-label="Retirer du suivi"
        onClick={() => handleToggleFollow(freelancer)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition hover:bg-emerald-200"
      >
        <BookmarkIcon className="h-5 w-5" />
      </button>
    </div>
  );
}

export function FollowingView({ followedFreelancers, handleContactFreelancer, handleViewFreelancerProfile, handleToggleFollow }) {
  return (
    <PageSection title="Profils suivis">
      {followedFreelancers.length === 0 ? (
        <Panel className="p-6 shadow-sm">
          <EmptyState title="Aucun profil suivi" text="Utilisez les boutons de suivi depuis la page d actualites ou la recherche pour remplir cet espace." />
        </Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {followedFreelancers.map((freelancer) => (
            <Panel key={freelancer.id} className="p-5 shadow-sm">
              <h3 className="break-words text-lg font-semibold text-slate-900">{freelancer.prenom} {freelancer.nom}</h3>
              <p className="mt-1 text-sm text-slate-500">{freelancer.titre_professionnel}</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">{freelancer.description}</p>
              <div className="mt-4 grid gap-2 text-sm text-slate-600">
                <p><span className="font-medium text-slate-900">Ville :</span> {freelancer.location?.ville || 'Privee'}</p>
                <p><span className="font-medium text-slate-900">Pays :</span> {freelancer.location?.pays || 'Madagascar'}</p>
              </div>
              <ProfileActions
                freelancer={freelancer}
                handleContactFreelancer={handleContactFreelancer}
                handleViewFreelancerProfile={handleViewFreelancerProfile}
                handleToggleFollow={handleToggleFollow}
              />
            </Panel>
          ))}
        </div>
      )}
    </PageSection>
  );
}
