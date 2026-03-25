import { AppShell } from '../app/AppShell.jsx';
import { DirectoryView } from '../app/DirectoryView.jsx';
import { MissionsView } from '../app/MissionsView.jsx';
import { MessagesView } from '../app/MessagesView.jsx';
import { ProfileView } from '../app/ProfileView.jsx';
import { NewsView } from '../app/NewsView.jsx';
import { FollowingView } from './FollowingView.jsx';
import { AdminDashboardView, AdminUsersView } from './AdminViews.jsx';
import { ADMIN_NAV_ITEMS, CLIENT_NAV_ITEMS, FREELANCE_NAV_ITEMS } from './workspaceNav.jsx';

export function AppWorkspace(props) {
  const {
    workspaceKind,
    adminUsers,
    currentUser,
    location,
    view,
    setView,
    onLogout,
    loading,
    freelancers,
    missions,
    conversations,
    selectedConversationId,
    setSelectedConversationId,
    selectedConversation,
    messages,
    messageText,
    setMessageText,
    missionForm,
    setMissionForm,
    profileForm,
    setProfileForm,
    freelanceForm,
    setFreelanceForm,
    setLocation,
    handleCreateMission,
    handleSendMessage,
    handleEditMessage,
    handleDeleteMessage,
    handleDeleteConversation,
    handleReactMessage,
    handleContactFreelancer,
    handleViewFreelancerProfile,
    handleToggleFollow,
    handleSaveReview,
    handleUpdateProfile,
    handleUpdateFreelanceProfile,
    search,
    setSearch,
    missionSearch,
    setMissionSearch,
    refreshFreelancers,
    refreshMissions,
    focusedFreelancer,
    selectedFreelancerReviews,
    reviewForm,
    setReviewForm,
    existingFocusedReview,
    followedFreelancers,
    news,
    children,
    unreadMessageCount,
  } = props;

  const navItems =
    workspaceKind === 'admin' ? ADMIN_NAV_ITEMS :
    workspaceKind === 'freelance' ? FREELANCE_NAV_ITEMS :
    CLIENT_NAV_ITEMS;

  const headerTitle =
    view === 'admin-dashboard' ? 'Administration' :
    view === 'admin-users' ? 'Utilisateurs' :
    view === 'search' ? 'Recherche' :
    view === 'missions' ? 'Missions' :
    view === 'messages' ? 'Messages' :
    view === 'following' ? 'Profils suivis' :
    view === 'profile' ? 'Profil' :
    'Actualites';

  const isAdmin = workspaceKind === 'admin';

  return (
    <AppShell
      currentUser={currentUser}
      location={location}
      view={view}
      setView={setView}
      onLogout={onLogout}
      headerTitle={headerTitle}
      loading={loading}
      navItems={navItems}
      unreadMessageCount={unreadMessageCount}
    >
      {children}
      {!isAdmin && view === 'news' ? (
        <NewsView
          news={news}
          freelancers={freelancers}
          missions={missions}
          handleContactFreelancer={handleContactFreelancer}
          handleViewFreelancerProfile={handleViewFreelancerProfile}
          handleToggleFollow={handleToggleFollow}
          followedFreelancers={followedFreelancers}
          setView={setView}
        />
      ) : null}
      {!isAdmin && view === 'search' ? (
        <DirectoryView
          freelancers={freelancers}
          missions={missions}
          search={search}
          setSearch={setSearch}
          missionSearch={missionSearch}
          setMissionSearch={setMissionSearch}
          refreshFreelancers={refreshFreelancers}
          refreshMissions={refreshMissions}
          handleContactFreelancer={handleContactFreelancer}
          focusedFreelancer={focusedFreelancer}
          selectedFreelancerReviews={selectedFreelancerReviews}
          reviewForm={reviewForm}
          setReviewForm={setReviewForm}
          existingFocusedReview={existingFocusedReview}
          handleSaveReview={handleSaveReview}
          followedFreelancers={followedFreelancers}
          handleToggleFollow={handleToggleFollow}
        />
      ) : null}
      {!isAdmin && view === 'missions' ? (
        <MissionsView
          missions={missions}
          missionForm={missionForm}
          setMissionForm={setMissionForm}
          handleCreateMission={handleCreateMission}
          currentUser={currentUser}
          workspaceKind={workspaceKind}
          allowMissionCreate={workspaceKind === 'client'}
        />
      ) : null}
      {!isAdmin && view === 'messages' ? (
        <MessagesView
          conversations={conversations}
          selectedConversationId={selectedConversationId}
          setSelectedConversationId={setSelectedConversationId}
          selectedConversation={selectedConversation}
          messages={messages}
          currentUser={currentUser}
          messageText={messageText}
          setMessageText={setMessageText}
          handleSendMessage={handleSendMessage}
          handleEditMessage={handleEditMessage}
          handleDeleteMessage={handleDeleteMessage}
          handleDeleteConversation={handleDeleteConversation}
          handleReactMessage={handleReactMessage}
        />
      ) : null}
      {!isAdmin && view === 'following' ? (
        <FollowingView
          followedFreelancers={followedFreelancers}
          handleContactFreelancer={handleContactFreelancer}
          handleViewFreelancerProfile={handleViewFreelancerProfile}
          handleToggleFollow={handleToggleFollow}
        />
      ) : null}
      {!isAdmin && view === 'profile' ? (
        <ProfileView
          profileForm={profileForm}
          setProfileForm={setProfileForm}
          location={location}
          setLocation={setLocation}
          currentUser={currentUser}
          handleUpdateProfile={handleUpdateProfile}
          freelanceForm={freelanceForm}
          setFreelanceForm={setFreelanceForm}
          handleUpdateFreelanceProfile={handleUpdateFreelanceProfile}
          variant={workspaceKind === 'freelance' ? 'freelance' : 'client'}
        />
      ) : null}
      {isAdmin && view === 'admin-dashboard' ? <AdminDashboardView /> : null}
      {isAdmin && view === 'admin-users' ? <AdminUsersView adminUsers={adminUsers} /> : null}
    </AppShell>
  );
}
