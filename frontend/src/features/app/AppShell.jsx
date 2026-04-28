import { useEffect, useState } from 'react';
import { IconButton } from '../../components/ui/IconButton.jsx';
import {
  BookmarkIcon,
  BriefcaseIcon,
  CloseIcon,
  HomeIcon,
  LogoutIcon,
  MenuIcon,
  MessageIcon,
  SearchIcon,
  SparkIcon,
  UserIcon,
} from '../../components/ui/icons.jsx';
import BridgeNetwork from '../../components/ui/animations/BridgeNetwork.jsx';

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false));

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    media.addEventListener('change', onChange);
    onChange();
    return () => media.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

function SidebarNav({
  collapsed,
  view,
  setView,
  currentUser,
  navItems,
  unreadMessageCount,
  id,
  onSelectItem,
}) {
  return (
    <div id={id} className="flex h-full min-h-0 flex-col">
      <div className={`shrink-0 border-b border-slate-200/80 py-4 ${collapsed ? 'px-2' : 'px-4'}`}>
        <div className={`flex items-center gap-3 ${collapsed ? 'flex-col' : ''}`}>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {currentUser?.prenom || ''} {currentUser?.nom || ''}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2" aria-label="Navigation principale">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.id === view;
          const badgeCount = item.id === 'messages' ? unreadMessageCount : 0;
          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              aria-current={active ? 'page' : undefined}
              aria-label={item.label}
              onClick={() => {
                setView(item.id);
                onSelectItem?.();
              }}
              className={
                active
                  ? `relative flex w-full items-center rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white shadow-[0_10px_26px_rgba(15,23,42,0.12)] ${collapsed ? 'justify-center px-2' : 'gap-3 px-3'}`
                  : `relative flex w-full items-center rounded-xl py-2.5 text-sm font-medium text-slate-700 transition hover:bg-white/70 ${collapsed ? 'justify-center px-2' : 'gap-3 px-3'}`
              }
            >
              <Icon className="h-5 w-5 shrink-0 opacity-90" />
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
              {badgeCount > 0 ? (
                <span className={collapsed ? 'absolute right-1 top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 py-0.5 text-[11px] font-bold text-white' : 'ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 py-0.5 text-[11px] font-bold text-white'}>
                  {badgeCount > 99 ? '99+' : badgeCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

const DEFAULT_NAV_ITEMS = [
  { id: 'news', label: 'Accueil', icon: HomeIcon },
  { id: 'search', label: 'Recherche', icon: SearchIcon },
  { id: 'missions', label: 'Missions', icon: BriefcaseIcon },
  { id: 'messages', label: 'Messages', icon: MessageIcon },
  { id: 'following', label: 'Suivis', icon: BookmarkIcon },
  { id: 'profile', label: 'Profil', icon: UserIcon },
];

export function AppShell({ currentUser, location, view, setView, onLogout, children, navItems: navItemsProp, unreadMessageCount = 0 }) {
  const navItems = navItemsProp?.length ? navItemsProp : DEFAULT_NAV_ITEMS;
  const isLg = useMediaQuery('(min-width: 1024px)');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (isLg) setMobileNavOpen(false);
  }, [isLg]);

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  function toggleNav() {
    if (isLg) setSidebarCollapsed((collapsed) => !collapsed);
    else setMobileNavOpen((open) => !open);
  }

  const menuLabel = isLg
    ? (sidebarCollapsed ? 'Deployer la barre laterale' : 'Replier la barre laterale')
    : (mobileNavOpen ? 'Fermer le menu' : 'Ouvrir le menu');

  return (
    <div className="relative min-h-screen min-h-[100dvh]">
      {/* 🌌 BACKGROUND GLOBAL BRIDGE */}
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-40">
        <BridgeNetwork />
      </div>
      
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-3 sm:gap-3 lg:px-5">
          
          {/* LEFT */}
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 sm:flex-initial">
            <IconButton
              type="button"
              onClick={toggleNav}
              aria-label={menuLabel}
              aria-expanded={isLg ? !sidebarCollapsed : mobileNavOpen}
              aria-controls={isLg ? 'app-sidebar' : mobileNavOpen ? 'app-sidebar-mobile' : undefined}
            >
              <MenuIcon className="h-5 w-5" />
            </IconButton>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-violet-600 to-fuchsia-500 text-white shadow-sm sm:h-11 sm:w-11">
              <SparkIcon className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="font-display truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Bridge
              </p>
            </div>
          </div>

          {/* RIGHT */}
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <div className="hidden items-center gap-2 lg:flex">
              <IconButton
                type="button"
                className="relative"
                onClick={() => setView('messages')}
                aria-label="Messages"
                title="Messages"
              >
                <MessageIcon className="h-5 w-5" />
                {unreadMessageCount > 0 ? (
                  <span className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
                    {unreadMessageCount > 99 ? '99+' : unreadMessageCount}
                  </span>
                ) : null}
              </IconButton>
            </div>

            <IconButton
              type="button"
              onClick={onLogout}
              title="Deconnexion"
              aria-label="Deconnexion"
            >
              <LogoutIcon className="h-5 w-5" />
            </IconButton>
          </div>

        </div>
      </header>

      {mobileNavOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu de navigation">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Fermer le menu"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="absolute left-0 top-0 flex h-full w-[min(18rem,88vw)] flex-col border-r border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-3 py-3">
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100"
                aria-label="Fermer"
                onClick={() => setMobileNavOpen(false)}
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">
              <SidebarNav
                collapsed={false}
                view={view}
                setView={setView}
                currentUser={currentUser}
                location={location}
                navItems={navItems}
                unreadMessageCount={unreadMessageCount}
                id="app-sidebar-mobile"
                onSelectItem={() => setMobileNavOpen(false)}
              />
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex">
        {/* Sidebar - sans padding/margin et qui remplit toute la hauteur */}
        <aside className="hidden lg:block fixed left-0 top-[4rem] h-[calc(100dvh-4rem)] bg-gradient-to-b from-white to-slate-50 border-r border-slate-200/80">
          <div className="flex h-full flex-col w-full">
            <SidebarNav
              collapsed={sidebarCollapsed}
              view={view}
              setView={setView}
              currentUser={currentUser}
              location={location}
              navItems={navItems}
              unreadMessageCount={unreadMessageCount}
              id="app-sidebar"
            />
          </div>
        </aside>

        {/* Main content - avec margin-left pour compenser la sidebar */}
        <main className={`min-w-0 flex-1 transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-[4.5rem]' : 'lg:ml-[16.25rem]'
        }`}>
          <div className="mx-auto max-w-7xl px-3 py-4 sm:px-4 lg:px-5">
            {children}
          </div>
        </main>
      </div>

      {/* Suppression du padding-bottom existant */}
    </div>
  );
}