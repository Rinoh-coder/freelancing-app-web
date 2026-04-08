import { AppShell } from '../app/AppShell.jsx';
import { DirectoryView } from '../app/DirectoryView.jsx';
import { MissionsView } from '../app/MissionsView.jsx';
import { MessagesView } from '../app/MessagesView.jsx';
import { ProfileView } from '../app/ProfileView.jsx';
import { NewsView } from '../app/NewsView.jsx';
import { FreelanceDashboardView } from '../app/FreelanceDashboardView.jsx';
import { PortfolioView } from '../app/PortfolioView.jsx';
import { FollowingView } from './FollowingView.jsx';
import {
  AdminClientsView,
  AdminConversationsView,
  AdminDashboardView,
  AdminFreelancersView,
  AdminMissionsView,
  AdminSearchView,
  AdminUsersView,
} from './AdminViews.jsx';
import { ADMIN_NAV_ITEMS, CLIENT_NAV_ITEMS, FREELANCE_NAV_ITEMS } from './workspaceNav.jsx';

export function AppWorkspace(props) {
  const {
    workspaceKind,
    adminUsers,
    adminFreelancers,
    adminClients,
    adminMissions,
    adminConversations,
    currentUser,
    location,
    view,
    setView,
    onLogout,
    loading,
    freelancers,
    clients,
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
    clientForm,
    setClientForm,
    freelanceForm,
    setFreelanceForm,
    portfolioForm,
    setPortfolioForm,
    showPortfolioForm,
    setShowPortfolioForm,
    portfolioEditingItemId,
    portfolioFocusItemId,
    handleCreatePortfolioItem,
    handleEditPortfolioItem,
    handleTogglePortfolioLike,
    handleOpenPortfolioForm,
    handleClosePortfolioForm,
    setLocation,
    handleCreateMission,
    handleSendMessage,
    handleDownloadMessageAttachment,
    handlePreviewMessageAttachment,
    handleEditMessage,
    handleDeleteMessage,
    handleDeleteConversation,
    handleReportConversation,
    handleReactMessage,
    handleContactFreelancer,
    handleContactClient,
    handleViewFreelancerProfile,
    handleViewPortfolio,
    handleCloseFreelancerProfileSelection,
    handleToggleFollow,
    handleToggleFollowClient,
    handleSaveReview,
    handleUpdateProfile,
    handleUpdateFreelanceProfile,
    handleUpdateMissionVisibility,
    handleUpdateMission,
    handleOpenMissionChat,
    handleApplyToMission,
    handleListMissionApplications,
    handleUpdateApplicationStatus,
    handleUploadAvatar,
    avatarUploading,
    freelanceDashboard,
    dashboardPeriod,
    setDashboardPeriod,
    dashboardSection,
    setDashboardSection,
    refreshFreelanceDashboard,
    search,
    setSearch,
    missionSearch,
    setMissionSearch,
    refreshFreelancers,
    refreshMissions,
    focusedFreelancer,
    focusedFreelancerView,
    setFocusedFreelancerView,
    setFocusedFreelancer,
    selectedFreelancerReviews,
    reviewForm,
    setReviewForm,
    existingFocusedReview,
    followedFreelancers,
    followedClients,
    news,
    children,
    unreadMessageCount,
    refreshAdminData,
    onAdminOpenConversation,
  } = props;

  const navItems =
    workspaceKind === 'admin' ? ADMIN_NAV_ITEMS :
    workspaceKind === 'freelance' ? FREELANCE_NAV_ITEMS :
    CLIENT_NAV_ITEMS;

  const headerTitle =
    view === 'admin-dashboard' ? 'Administration' :
    view === 'admin-users' ? 'Utilisateurs' :
    view === 'admin-freelancers' ? 'Freelances' :
    view === 'admin-clients' ? 'Clients' :
    view === 'admin-conversations' ? 'Discussions' :
    view === 'admin-missions' ? 'Missions' :
    view === 'admin-search' ? 'Recherche' :
    view === 'dashboard' ? 'Tableau de bord' :
    view === 'portfolio' ? 'Portfolio' :
    view === 'search' ? 'Recherche' :
    view === 'missions' ? 'Missions' :
    view === 'messages' ? 'Messages' :
    view === 'following' ? 'Profils suivis' :
    view === 'profile' ? 'Profil' :
    'Accueil';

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
      {!isAdmin && view === 'dashboard' ? (
        <FreelanceDashboardView
          currentUser={currentUser}
          dashboard={freelanceDashboard}
          dashboardPeriod={dashboardPeriod}
          setDashboardPeriod={setDashboardPeriod}
          dashboardSection={dashboardSection}
          setDashboardSection={setDashboardSection}
          onRefreshDashboard={refreshFreelanceDashboard}
          loading={loading}
        />
      ) : null}
      {!isAdmin && view === 'portfolio' ? (
        <PortfolioView
          currentUser={currentUser}
          portfolioOwner={focusedFreelancer}
          portfolioForm={portfolioForm}
          setPortfolioForm={setPortfolioForm}
          showPortfolioForm={showPortfolioForm}
          setShowPortfolioForm={setShowPortfolioForm}
          portfolioEditingItemId={portfolioEditingItemId}
          portfolioFocusItemId={portfolioFocusItemId}
          handleCreatePortfolioItem={handleCreatePortfolioItem}
          handleEditPortfolioItem={handleEditPortfolioItem}
          handleTogglePortfolioLike={handleTogglePortfolioLike}
          handleOpenPortfolioForm={handleOpenPortfolioForm}
          handleClosePortfolioForm={handleClosePortfolioForm}
        />
      ) : null}
      {view === 'news' ? (
        <NewsView
          news={news}
          freelancers={freelancers}
          clients={clients}
          missions={missions}
          currentUser={currentUser}
          workspaceKind={workspaceKind}
          handleContactFreelancer={handleContactFreelancer}
          handleContactClient={handleContactClient}
          handleViewFreelancerProfile={handleViewFreelancerProfile}
          handleToggleFollow={handleToggleFollow}
          handleToggleFollowClient={handleToggleFollowClient}
          followedFreelancers={followedFreelancers}
          followedClients={followedClients}
          handleApplyToMission={handleApplyToMission}
          setView={setView}
          handleViewPortfolio={handleViewPortfolio}
          handleTogglePortfolioLike={handleTogglePortfolioLike}
        />
      ) : null}
      {!isAdmin && view === 'search' ? (
        <DirectoryView
          freelancers={freelancers}
          missions={missions}
          currentUser={currentUser}
          workspaceKind={workspaceKind}
          search={search}
          setSearch={setSearch}
          missionSearch={missionSearch}
          setMissionSearch={setMissionSearch}
          refreshFreelancers={refreshFreelancers}
          refreshMissions={refreshMissions}
          handleContactFreelancer={handleContactFreelancer}
          handleApplyToMission={handleApplyToMission}
          focusedFreelancer={focusedFreelancer}
          focusedFreelancerView={focusedFreelancerView}
          setFocusedFreelancerView={setFocusedFreelancerView}
          setFocusedFreelancer={setFocusedFreelancer}
          handleCloseFreelancerProfileSelection={handleCloseFreelancerProfileSelection}
          selectedFreelancerReviews={selectedFreelancerReviews}
          reviewForm={reviewForm}
          setReviewForm={setReviewForm}
          existingFocusedReview={existingFocusedReview}
          handleSaveReview={handleSaveReview}
          followedFreelancers={followedFreelancers}
          handleToggleFollow={handleToggleFollow}
          handleViewPortfolio={handleViewPortfolio}
          handleTogglePortfolioLike={handleTogglePortfolioLike}
          portfolioFocusItemId={portfolioFocusItemId}
        />
      ) : null}
      {!isAdmin && view === 'missions' ? (
        <MissionsView
          missions={missions}
          missionForm={missionForm}
          setMissionForm={setMissionForm}
          handleCreateMission={handleCreateMission}
          handleUpdateMissionVisibility={handleUpdateMissionVisibility}
          handleUpdateMission={handleUpdateMission}
          handleOpenMissionChat={handleOpenMissionChat}
          handleListMissionApplications={handleListMissionApplications}
          handleUpdateApplicationStatus={handleUpdateApplicationStatus}
          handleContactFreelancer={handleContactFreelancer}
          currentUser={currentUser}
          workspaceKind={workspaceKind}
          allowMissionCreate={workspaceKind === 'client'}
        />
      ) : null}
      {view === 'messages' ? (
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
          handleDownloadMessageAttachment={handleDownloadMessageAttachment}
          handlePreviewMessageAttachment={handlePreviewMessageAttachment}
          handleEditMessage={handleEditMessage}
          handleDeleteMessage={handleDeleteMessage}
          handleDeleteConversation={handleDeleteConversation}
          handleReportConversation={handleReportConversation}
          handleReactMessage={handleReactMessage}
          handleViewFreelancerProfile={handleViewFreelancerProfile}
        />
      ) : null}
      {!isAdmin && view === 'following' ? (
        <FollowingView
          followedFreelancers={followedFreelancers}
          followedClients={followedClients}
          currentUser={currentUser}
          handleContactFreelancer={handleContactFreelancer}
          handleContactClient={handleContactClient}
          handleViewFreelancerProfile={handleViewFreelancerProfile}
          handleToggleFollow={handleToggleFollow}
          handleToggleFollowClient={handleToggleFollowClient}
        />
      ) : null}
      {!isAdmin && view === 'profile' ? (
        <ProfileView
          profileForm={profileForm}
          setProfileForm={setProfileForm}
          clientForm={clientForm}
          setClientForm={setClientForm}
          location={location}
          setLocation={setLocation}
          currentUser={currentUser}
          handleUpdateProfile={handleUpdateProfile}
          freelanceForm={freelanceForm}
          setFreelanceForm={setFreelanceForm}
          handleUpdateFreelanceProfile={handleUpdateFreelanceProfile}
          handleUploadAvatar={handleUploadAvatar}
          avatarUploading={avatarUploading}
          variant={workspaceKind === 'freelance' ? 'freelance' : 'client'}
        />
      ) : null}
      {isAdmin && view === 'admin-dashboard' ? <AdminDashboardView /> : null}
      {isAdmin && view === 'admin-users' ? <AdminUsersView adminUsers={adminUsers} /> : null}
      {isAdmin && view === 'admin-freelancers' ? (
        <AdminFreelancersView freelancers={adminFreelancers} onRefresh={refreshAdminData} />
      ) : null}
      {isAdmin && view === 'admin-clients' ? (
        <AdminClientsView clients={adminClients} onRefresh={refreshAdminData} />
      ) : null}
      {isAdmin && view === 'admin-conversations' ? (
        <AdminConversationsView conversations={adminConversations} onRefresh={refreshAdminData} onOpenConversation={onAdminOpenConversation} />
      ) : null}
      {isAdmin && view === 'admin-missions' ? (
        <AdminMissionsView missions={adminMissions} onRefresh={refreshAdminData} />
      ) : null}
      {isAdmin && view === 'admin-search' ? (
        <AdminSearchView freelancers={adminFreelancers} clients={adminClients} missions={adminMissions} />
      ) : null}
    </AppShell>
  );
}
