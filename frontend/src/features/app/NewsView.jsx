import { Panel } from '../../components/ui/Panel.jsx';
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { BookmarkIcon, MessageIcon, UserIcon } from '../../components/ui/icons.jsx';

function ProfileActions({ freelancer, isFollowed, handleContactFreelancer, handleViewFreelancerProfile, handleToggleFollow }) {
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
        title={isFollowed ? 'Ne plus suivre' : 'Suivre'}
        aria-label={isFollowed ? 'Ne plus suivre' : 'Suivre'}
        onClick={() => handleToggleFollow(freelancer)}
        className={isFollowed ? 'flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition hover:bg-emerald-200' : 'flex h-11 w-11 items-center justify-center rounded-full bg-rose-100 text-rose-700 transition hover:bg-rose-200'}
      >
        <BookmarkIcon className="h-5 w-5" />
      </button>
    </div>
  );
}

function FreelancerCard({ freelancer, handleContactFreelancer, handleViewFreelancerProfile, isFollowed, handleToggleFollow }) {
  return (
    <Panel className="p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Profil</p>
          <h3 className="mt-1 break-words text-lg font-semibold text-slate-900">{freelancer.prenom} {freelancer.nom}</h3>
          <p className="mt-1 text-sm text-slate-500">{freelancer.titre_professionnel}</p>
        </div>
        <span className="shrink-0 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700">{freelancer.note_moyenne || 0} / 5</span>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{freelancer.description}</p>
      <div className="mt-4 grid gap-2 text-sm text-slate-600">
        <p><span className="font-medium text-slate-900">Domaines :</span> {freelancer.domaines.join(', ') || 'Non renseigne'}</p>
        <p><span className="font-medium text-slate-900">Ville :</span> {freelancer.location.ville || 'Privee'}</p>
        <p><span className="font-medium text-slate-900">Pays :</span> {freelancer.location.pays || 'Madagascar'}</p>
      </div>
      <ProfileActions
        freelancer={freelancer}
        isFollowed={isFollowed}
        handleContactFreelancer={handleContactFreelancer}
        handleViewFreelancerProfile={handleViewFreelancerProfile}
        handleToggleFollow={handleToggleFollow}
      />
    </Panel>
  );
}

function NewsArticleCard({ article }) {
  const published = article.published_at ? new Date(article.published_at).toLocaleString() : '';
  return (
    <Panel className="p-5 shadow-sm ring-1 ring-amber-100">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-amber-700">Actualite</p>
          <h3 className="mt-1 break-words text-lg font-semibold text-slate-900">{article.titre}</h3>
        </div>
        {published ? <span className="shrink-0 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600">{published}</span> : null}
      </div>
      <p className="mt-3 line-clamp-6 whitespace-pre-wrap text-sm leading-6 text-slate-600">{article.contenu}</p>
    </Panel>
  );
}

function MissionCard({ mission, setView }) {
  return (
    <Panel className="p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Mission</p>
          <h3 className="mt-1 break-words text-lg font-semibold text-slate-900">{mission.titre}</h3>
        </div>
        <span className="shrink-0 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700">{mission.statut}</span>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{mission.description}</p>
      <div className="mt-4 grid gap-2 text-sm text-slate-600">
        <p><span className="font-medium text-slate-900">Domaine :</span> {mission.domaine || 'Non renseigne'}</p>
        <p><span className="font-medium text-slate-900">Publication :</span> {mission.date_publication ? new Date(mission.date_publication).toLocaleDateString() : 'N/A'}</p>
        <p><span className="font-medium text-slate-900">Periode :</span> {mission.date_debut_prevue || 'A definir'} {mission.date_fin_prevue ? `au ${mission.date_fin_prevue}` : ''}</p>
      </div>
      <div className="mt-5">
        <SecondaryButton type="button" onClick={() => setView('missions')}>Voir les missions</SecondaryButton>
      </div>
    </Panel>
  );
}

export function NewsView({ news = [], freelancers, missions, handleContactFreelancer, handleViewFreelancerProfile, handleToggleFollow, followedFreelancers, setView }) {
  const feedItems = [];

  for (const article of news) {
    feedItems.push({ type: 'news', data: article });
  }

  const maxLength = Math.max(freelancers.length, missions.length);
  for (let index = 0; index < maxLength; index += 1) {
    if (freelancers[index]) feedItems.push({ type: 'freelancer', data: freelancers[index] });
    if (missions[index]) feedItems.push({ type: 'mission', data: missions[index] });
  }

  return (
    <PageSection title="Actualites">
      <div className="grid gap-4">
        {feedItems.length > 0 ? feedItems.map((item, index) => {
          if (item.type === 'news') {
            return <NewsArticleCard key={`news-${item.data.id}-${index}`} article={item.data} />;
          }
          if (item.type === 'freelancer') {
            return (
              <FreelancerCard
                key={`freelancer-${item.data.id}-${index}`}
                freelancer={item.data}
                handleContactFreelancer={handleContactFreelancer}
                handleViewFreelancerProfile={handleViewFreelancerProfile}
                handleToggleFollow={handleToggleFollow}
                isFollowed={followedFreelancers.some((followed) => followed.id === item.data.id)}
              />
            );
          }
          return <MissionCard key={`mission-${item.data.id}-${index}`} mission={item.data} setView={setView} />;
        }) : <EmptyState title="Aucun contenu" text="Aucune actualite, profil ou mission a afficher." />}
      </div>
    </PageSection>
  );
}
