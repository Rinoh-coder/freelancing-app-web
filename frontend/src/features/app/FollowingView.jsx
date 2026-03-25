import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { BookmarkIcon, CheckIcon, LocationIcon, MessageIcon, SparkIcon, StarIcon, UserIcon } from '../../components/ui/icons.jsx';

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

function ClientActions({ client, handleContactClient, handleToggleFollowClient }) {
  const displayName = client.clientProfile?.nom_affichage || `${client.prenom || ''} ${client.nom || ''}`.trim();

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <button
        type="button"
        title="Message"
        aria-label="Message"
        onClick={() => handleContactClient(client.id, displayName)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700"
      >
        <MessageIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        title="Retirer du suivi"
        aria-label="Retirer du suivi"
        onClick={() => handleToggleFollowClient(client)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition hover:bg-emerald-200"
      >
        <BookmarkIcon className="h-5 w-5" />
      </button>
    </div>
  );
}

export function FollowingView({ followedFreelancers, followedClients = [], handleContactFreelancer, handleContactClient, handleViewFreelancerProfile, handleToggleFollow, handleToggleFollowClient }) {
  return (
    <PageSection title="Profils suivis">
      {followedFreelancers.length === 0 && followedClients.length === 0 ? (
        <Panel className="p-6 shadow-sm">
          <EmptyState title="Aucun profil suivi" text="Utilisez les boutons de suivi depuis la page d actualites ou la recherche pour remplir cet espace." />
        </Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {followedClients.map((client) => {
            const displayName = client.clientProfile?.nom_affichage || `${client.prenom || ''} ${client.nom || ''}`.trim();
            return (
              <Panel key={`client-${client.id}`} className="border-violet-300/90 bg-[linear-gradient(145deg,rgba(245,243,255,0.88),rgba(255,255,255,0.98))] p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/75 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-violet-700">
                      <UserIcon className="h-3.5 w-3.5" />
                      Client
                    </div>
                    <h3 className="mt-2 break-words text-lg font-semibold text-slate-900">{displayName || 'Profil client'}</h3>
                    <p className="mt-1 text-sm text-slate-500">{client.clientProfile?.entreprise || 'Client Bridge'}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">{client.bio || 'Profil client suivi.'}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/80 px-3 py-1 text-violet-700">
                    <LocationIcon className="h-3.5 w-3.5" />
                    {client.location?.ville || 'Privee'}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/80 px-3 py-1 text-violet-700">
                    <UserIcon className="h-3.5 w-3.5" />
                    {client.location?.pays || 'Madagascar'}
                  </span>
                </div>
                <ClientActions client={client} handleContactClient={handleContactClient} handleToggleFollowClient={handleToggleFollowClient} />
              </Panel>
            );
          })}
          {followedFreelancers.map((freelancer) => (
            <Panel key={freelancer.id} className="border-blue-300/90 bg-[linear-gradient(145deg,rgba(219,234,254,0.85),rgba(255,255,255,0.98))] p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/75 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-blue-700">
                    <SparkIcon className="h-3.5 w-3.5" />
                    Suivi
                  </div>
                  <h3 className="mt-2 break-words text-lg font-semibold text-slate-900">{freelancer.prenom} {freelancer.nom}</h3>
                  <p className="mt-1 text-sm text-slate-500">{freelancer.titre_professionnel}</p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-3 py-1 text-xs font-semibold text-blue-700">
                  <StarIcon className="h-3.5 w-3.5" />
                  {freelancer.note_moyenne || 0}/5
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600">{freelancer.description}</p>
              <div className="mt-4 grid gap-2 text-sm text-slate-700">
                <p className="inline-flex items-center gap-2">
                  <SparkIcon className="h-4 w-4 text-blue-600" />
                  <span className="font-semibold text-slate-900">Domaines :</span> {(freelancer.domaines || []).slice(0, 2).join(', ') || 'Non renseigne'}
                </p>
                <p className="inline-flex items-center gap-2">
                  <CheckIcon className="h-4 w-4 text-emerald-600" />
                  <span className="font-semibold text-slate-900">Competences :</span> {(freelancer.competences || []).slice(0, 3).join(', ') || 'Non renseigne'}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3 py-1 text-blue-700">
                  <LocationIcon className="h-3.5 w-3.5" />
                  {freelancer.location?.ville || 'Privee'}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3 py-1 text-blue-700">
                  <UserIcon className="h-3.5 w-3.5" />
                  {freelancer.location?.pays || 'Madagascar'}
                </span>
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
