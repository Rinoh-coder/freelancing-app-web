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
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    media.addEventListener('change', onChange);
    onChange();
    return () => media.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

function SidebarNav({ collapsed, view, setView, currentUser, navItems, unreadMessageCount, id, onSelectItem }) {
  return (
    <div id={id} className="flex h-full min-h-0 flex-col">
      {/* User block */}
      <div className={`shrink-0 border-b border-slate-100 py-5 ${collapsed ? 'px-3' : 'px-5'}`}>
        <div className={`flex items-center gap-3 ${collapsed ? 'flex-col' : ''}`}>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-slate-800 tracking-tight">
                {currentUser?.prenom || ''} {currentUser?.nom || ''}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">Connecté</p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Nav */}
      <nav
        className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-3"
        aria-label="Navigation principale"
      >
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
                  ? `relative flex w-full items-center rounded-xl bg-gradient-to-b from-slate-900 to-slate-800 py-2.5 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(15,23,42,0.18),0_1px_4px_rgba(15,23,42,0.12)] ring-1 ring-slate-700/30 transition-all duration-150 ${collapsed ? 'justify-center px-2.5' : 'gap-3 px-3.5'}`
                  : `relative flex w-full items-center rounded-xl py-2.5 text-sm font-medium text-slate-500 transition-all duration-150 hover:bg-slate-100/80 hover:text-slate-900 active:scale-[0.98] ${collapsed ? 'justify-center px-2.5' : 'gap-3 px-3.5'}`
              }
            >
              <Icon
                className={`h-[18px] w-[18px] shrink-0 transition-opacity duration-150 ${active ? 'opacity-100' : 'opacity-60 group-hover:opacity-80'}`}
              />
              {!collapsed ? (
                <span className="truncate">{item.label}</span>
              ) : null}
              {badgeCount > 0 ? (
                <span
                  className={
                    collapsed
                      ? 'absolute right-1 top-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-blue-500 px-1 py-0.5 text-[10px] font-bold text-white shadow-sm'
                      : 'ml-auto inline-flex min-w-[18px] items-center justify-center rounded-full bg-blue-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm'
                  }
                >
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
  { id: 'news',      label: 'Accueil',   icon: HomeIcon },
  { id: 'search',    label: 'Recherche', icon: SearchIcon },
  { id: 'missions',  label: 'Missions',  icon: BriefcaseIcon },
  { id: 'messages',  label: 'Messages',  icon: MessageIcon },
  { id: 'following', label: 'Suivis',    icon: BookmarkIcon },
  { id: 'profile',   label: 'Profil',    icon: UserIcon },
];

export function AppShell({
  currentUser,
  location,
  view,
  setView,
  onLogout,
  children,
  navItems: navItemsProp,
  unreadMessageCount = 0,
}) {
  const navItems = navItemsProp?.length ? navItemsProp : DEFAULT_NAV_ITEMS;
  const isLg = useMediaQuery('(min-width: 1024px)');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (isLg) setMobileNavOpen(false);
  }, [isLg]);

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMobileNavOpen(false); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  function toggleNav() {
    if (isLg) setSidebarCollapsed((c) => !c);
    else setMobileNavOpen((o) => !o);
  }

  const menuLabel = isLg
    ? (sidebarCollapsed ? 'Déployer la barre latérale' : 'Replier la barre latérale')
    : (mobileNavOpen ? 'Fermer le menu' : 'Ouvrir le menu');

  return (
    <div className="relative min-h-screen min-h-[100dvh]">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-40">
        <BridgeNetwork />
      </div>

      {/* ── Header ── */}
      <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-white/95 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2.5 sm:gap-3 lg:px-5">

          {/* Left */}
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3 sm:flex-initial">
            <IconButton
              type="button"
              onClick={toggleNav}
              aria-label={menuLabel}
              aria-expanded={isLg ? !sidebarCollapsed : mobileNavOpen}
              aria-controls={isLg ? 'app-sidebar' : mobileNavOpen ? 'app-sidebar-mobile' : undefined}
              className="text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 transition-all duration-150"
            >
              <MenuIcon className="h-5 w-5" />
            </IconButton>

            {/* Logo */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-blue-600 via-violet-600 to-fuchsia-500 text-white shadow-md ring-1 ring-violet-500/20 sm:h-10 sm:w-10">
              <SparkIcon className="h-[18px] w-[18px]" />
            </div>

            <div className="min-w-0">
              <p className="font-display truncate text-[15px] font-bold tracking-tight text-slate-900 sm:text-base">
                Bridge
              </p>
            </div>
          </div>

          {/* Right */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <div className="hidden items-center lg:flex">
              <IconButton
                type="button"
                className="relative text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 transition-all duration-150"
                onClick={() => setView('messages')}
                aria-label="Messages"
                title="Messages"
              >
                <MessageIcon className="h-[18px] w-[18px]" />
                {unreadMessageCount > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[16px] items-center justify-center rounded-full bg-blue-500 px-1 py-px text-[9px] font-bold text-white shadow-sm">
                    {unreadMessageCount > 99 ? '99+' : unreadMessageCount}
                  </span>
                ) : null}
              </IconButton>
            </div>

            {/* Divider */}
            <div className="hidden h-4 w-px bg-slate-200 mx-1 lg:block" />

            <IconButton
              type="button"
              onClick={onLogout}
              title="Déconnexion"
              aria-label="Déconnexion"
              className="text-slate-400 hover:text-slate-900 hover:bg-slate-100/80 transition-all duration-150"
            >
              <LogoutIcon className="h-[18px] w-[18px]" />
            </IconButton>
          </div>
        </div>
      </header>

      {/* ── Mobile nav overlay ── */}
      {mobileNavOpen ? (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation"
        >
          {/* Backdrop */}
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity"
            aria-label="Fermer le menu"
            onClick={() => setMobileNavOpen(false)}
          />
          {/* Drawer */}
          <div className="absolute left-0 top-0 flex h-full w-[min(17rem,88vw)] flex-col border-r border-slate-100 bg-white/98 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-all duration-150 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Fermer"
                onClick={() => setMobileNavOpen(false)}
              >
                <CloseIcon className="h-4 w-4" />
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

      {/* ── Layout ── */}
      <div className="flex">
        {/* Sidebar desktop */}
        <aside
          className={`hidden lg:flex lg:flex-col fixed left-0 top-[3.625rem] h-[calc(100dvh-3.625rem)] bg-gradient-to-b from-slate-50/80 to-white border-r border-slate-100 transition-all duration-200 ease-out ${
            sidebarCollapsed ? 'w-[4rem]' : 'w-[15.5rem]'
          }`}
        >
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
        </aside>

        {/* Main */}
        <main
          className={`min-w-0 flex-1 transition-all duration-200 ease-out ${
            sidebarCollapsed ? 'lg:ml-[4rem]' : 'lg:ml-[15.5rem]'
          }`}
        >
          <div className="mx-auto max-w-7xl px-3 py-5 sm:px-5 lg:px-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}