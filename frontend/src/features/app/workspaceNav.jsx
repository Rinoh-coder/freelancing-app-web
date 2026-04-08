import { BookmarkIcon, BriefcaseIcon, ChartIcon, HomeIcon, MessageIcon, PlusIcon, SearchIcon, SparkIcon, UserIcon } from '../../components/ui/icons.jsx';

export const CLIENT_NAV_ITEMS = [
  { id: 'news', label: 'Accueil', icon: HomeIcon },
  { id: 'search', label: 'Recherche', icon: SearchIcon },
  { id: 'missions', label: 'Missions', icon: BriefcaseIcon },
  { id: 'messages', label: 'Messages', icon: MessageIcon },
  { id: 'following', label: 'Suivis', icon: BookmarkIcon },
  { id: 'profile', label: 'Profil', icon: UserIcon },
];

export const FREELANCE_NAV_ITEMS = [
  { id: 'news', label: 'Accueil', icon: HomeIcon },
  { id: 'dashboard', label: 'Dashboard', icon: ChartIcon },
  { id: 'portfolio', label: 'Portfolio', icon: PlusIcon },
  { id: 'search', label: 'Recherche', icon: SearchIcon },
  { id: 'missions', label: 'Missions', icon: BriefcaseIcon },
  { id: 'messages', label: 'Messages', icon: MessageIcon },
  { id: 'following', label: 'Suivis', icon: BookmarkIcon },
  { id: 'profile', label: 'Profil', icon: UserIcon },
];

export const ADMIN_NAV_ITEMS = [
  { id: 'admin-dashboard', label: 'Tableau de bord', icon: HomeIcon },
  { id: 'news', label: 'Accueil', icon: SparkIcon },
  { id: 'admin-users', label: 'Utilisateurs', icon: UserIcon },
  { id: 'admin-freelancers', label: 'Freelances', icon: ChartIcon },
  { id: 'admin-clients', label: 'Clients', icon: BookmarkIcon },
  { id: 'admin-conversations', label: 'Discussions', icon: MessageIcon },
  { id: 'admin-missions', label: 'Missions', icon: BriefcaseIcon },
  { id: 'admin-search', label: 'Recherche', icon: SearchIcon },
  { id: 'messages', label: 'Messages (admin)', icon: MessageIcon },
];
