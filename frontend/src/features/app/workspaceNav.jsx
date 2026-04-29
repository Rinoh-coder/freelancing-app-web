import { BookmarkIcon, BriefcaseIcon, ChartIcon, CoinIcon, HomeIcon, MessageIcon, PlusIcon, SearchIcon, SparkIcon, UserIcon } from '../../components/ui/icons.jsx';

export const CLIENT_NAV_ITEMS = [
  { id: 'news', label: 'Accueil', icon: HomeIcon },
  { id: 'search', label: 'Recherche', icon: SearchIcon },
  { id: 'missions', label: 'Missions', icon: BriefcaseIcon },
  { id: 'wallet', label: 'BridgeWallet', icon: CoinIcon },
  { id: 'messages', label: 'Messages', icon: MessageIcon },
  { id: 'following', label: 'Suivis', icon: BookmarkIcon },
  { id: 'profile', label: 'Profil', icon: UserIcon },
];

export const FREELANCE_NAV_ITEMS = [
  { id: 'news', label: 'Accueil', icon: HomeIcon },
  { id: 'dashboard', label: 'Tableau de bord', icon: ChartIcon },
  { id: 'portfolio', label: 'Portfolio', icon: PlusIcon },
  { id: 'search', label: 'Recherche', icon: SearchIcon },
  { id: 'missions', label: 'Missions', icon: BriefcaseIcon },
  { id: 'wallet', label: 'BridgeWallet', icon: CoinIcon },
  { id: 'messages', label: 'Messages', icon: MessageIcon },
  { id: 'following', label: 'Suivis', icon: BookmarkIcon },
  { id: 'profile', label: 'Profil', icon: UserIcon },
];

export const ADMIN_NAV_ITEMS = [
  { id: 'admin-dashboard', label: 'Tableau de bord', icon: HomeIcon },
  { id: 'news', label: 'Accueil', icon: SparkIcon },
  { id: 'admin-freelancers', label: 'Freelances', icon: ChartIcon },
  { id: 'admin-clients', label: 'Clients', icon: BookmarkIcon },
  { id: 'admin-conversations', label: 'Discussions', icon: MessageIcon },
  { id: 'admin-missions', label: 'Missions', icon: BriefcaseIcon },
  { id: 'admin-search', label: 'Recherche', icon: SearchIcon },
  { id: 'wallet', label: 'BridgeWallet', icon: CoinIcon },
  { id: 'messages', label: 'Messages (admin)', icon: MessageIcon },
];

export function buildAdminNavItems(adminFocus = null) {
  if (!adminFocus) return ADMIN_NAV_ITEMS;

  const label =
    adminFocus.kind === 'portfolio' ? 'Projet ouvert' :
    adminFocus.kind === 'mission' ? 'Mission ouverte' :
    adminFocus.kind === 'freelancer' ? 'Profil freelance ouvert' :
    adminFocus.kind === 'client' ? 'Profil client ouvert' :
    adminFocus.kind === 'conversation' ? 'Conversation ouverte' :
    'Vue temporaire';

  return [
    ...ADMIN_NAV_ITEMS,
    { id: 'admin-focus', label, icon: SparkIcon },
  ];
}
