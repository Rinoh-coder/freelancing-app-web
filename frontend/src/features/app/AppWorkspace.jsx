//src/features/app/AppWorkspace.jsx

import { AppShell } from '../app/AppShell.jsx';
import { DirectoryView } from '../app/DirectoryView.jsx';
import { MissionsView } from '../app/MissionsView.jsx';
import { MessagesView } from '../app/MessagesView.jsx';
import { ProfileView } from '../app/ProfileView.jsx';
import { NewsView } from '../app/NewsView.jsx';
import { FreelanceDashboardView } from '../app/FreelanceDashboardView.jsx';
import { PortfolioView } from '../app/PortfolioView.jsx';
import { FollowingView } from './FollowingView.jsx';
import { WalletView } from './WalletView.jsx';
import {
  AdminClientsView,
  AdminConversationsView,
  AdminDashboardView,
  AdminDetailPanel,
  AdminFreelancersView,
  AdminMissionsView,
  AdminSearchView,
} from './AdminViews.jsx';
import { CLIENT_NAV_ITEMS, FREELANCE_NAV_ITEMS, buildAdminNavItems } from './workspaceNav.jsx';

export function AppWorkspace(props) {
  const {
    workspaceKind,
    adminFreelancers,
    adminClients,
    adminUsers,
    adminMissions,
    adminConversations,
    adminStats,
    adminFocus,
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
    handleDeleteMission,
    walletData,
    payments,
    cardOperationForm,
    setCardOperationForm,
    paymentFilters,
    setPaymentFilters,
    paymentForm,
    setPaymentForm,
    handleRefreshPayments,
    handleSubmitCardOperation,
    handleCreatePayment,
    handleDownloadReceipt,
    handleListMissionProposals,
    handleCreateMissionProposal,
    handleAcceptMissionProposal,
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
    adminOpenFreelancer,
    adminOpenClient,
    adminOpenMission,
    adminOpenConversationDetail,
    adminCloseFocus,
    adminSetStatus,
    adminDeleteUser,
    adminDeleteMission,
    adminToggleConversationBlock,
    adminToggleConversationVisibility,
  } = props;

  const navItems =
    workspaceKind === 'admin' ? buildAdminNavItems(adminFocus) :
    workspaceKind === 'freelance' ? FREELANCE_NAV_ITEMS :
    CLIENT_NAV_ITEMS;

  const headerTitle =
    view === 'admin-focus' ? (adminFocus?.kind === 'portfolio' ? 'Projet ouvert' : adminFocus?.kind === 'mission' ? 'Mission ouverte' : adminFocus?.kind === 'freelancer' ? 'Profil freelance' : adminFocus?.kind === 'client' ? 'Profil client' : adminFocus?.kind === 'conversation' ? 'Conversation' : 'Vue temporaire') :
    view === 'admin-dashboard' ? 'Administration' :
    view === 'admin-freelancers' ? 'Freelances' :
    view === 'admin-clients' ? 'Clients' :
    view === 'admin-conversations' ? 'Discussions' :
    view === 'admin-missions' ? 'Missions' :
    view === 'admin-search' ? 'Recherche' :
    view === 'dashboard' ? 'Tableau de bord' :
    view === 'portfolio' ? 'Portfolio' :
    view === 'search' ? 'Recherche' :
    view === 'missions' ? 'Missions' :
    view === 'wallet' ? 'BridgeWallet' :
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
          handleOpenMission={adminOpenMission}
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
          handleDeleteMission={handleDeleteMission}
          handleOpenMissionChat={handleOpenMissionChat}
          handleListMissionApplications={handleListMissionApplications}
          handleUpdateApplicationStatus={handleUpdateApplicationStatus}
          handleContactFreelancer={handleContactFreelancer}
          currentUser={currentUser}
          workspaceKind={workspaceKind}
          allowMissionCreate={workspaceKind === 'client'}
        />
      ) : null}
      {view === 'wallet' ? (
        <WalletView
          workspaceKind={workspaceKind}
          currentUser={currentUser}
          missions={missions}
          walletData={walletData}
          payments={payments}
          cardOperationForm={cardOperationForm}
          setCardOperationForm={setCardOperationForm}
          paymentFilters={paymentFilters}
          setPaymentFilters={setPaymentFilters}
          paymentForm={paymentForm}
          setPaymentForm={setPaymentForm}
          handleRefreshPayments={handleRefreshPayments}
          handleSubmitCardOperation={handleSubmitCardOperation}
          handleCreatePayment={handleCreatePayment}
          handleDownloadReceipt={handleDownloadReceipt}
        />
      ) : null}
      {view === 'messages' ? (
        <MessagesView
          conversations={conversations}
          selectedConversationId={selectedConversationId}
          setSelectedConversationId={setSelectedConversationId}
          selectedConversation={selectedConversation}
          messages={messages}
          workspaceKind={workspaceKind}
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
          handleToggleConversationBlock={adminToggleConversationBlock}
          handleToggleConversationVisibility={adminToggleConversationVisibility}
          handleListMissionProposals={handleListMissionProposals}
          handleCreateMissionProposal={handleCreateMissionProposal}
          handleAcceptMissionProposal={handleAcceptMissionProposal}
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
      {isAdmin && view === 'admin-focus' && adminFocus ? <AdminDetailPanel focus={adminFocus} onClose={adminCloseFocus} /> : null}
      {isAdmin && view === 'admin-dashboard' ? <AdminDashboardView stats={adminStats || {}} users={adminUsers} freelancers={adminFreelancers} clients={adminClients} missions={adminMissions} conversations={adminConversations} /> : null}
      {isAdmin && view === 'admin-freelancers' ? (
        <AdminFreelancersView freelancers={adminFreelancers} onRefresh={refreshAdminData} onSetStatus={adminSetStatus} onDelete={adminDeleteUser} onOpenProfile={adminOpenFreelancer} />
      ) : null}
      {isAdmin && view === 'admin-clients' ? (
        <AdminClientsView clients={adminClients} onRefresh={refreshAdminData} onSetStatus={adminSetStatus} onDelete={adminDeleteUser} onOpenProfile={adminOpenClient} />
      ) : null}
      {isAdmin && view === 'admin-conversations' ? (
        <AdminConversationsView
          conversations={adminConversations}
          onRefresh={refreshAdminData}
          onOpenConversation={onAdminOpenConversation}
          onOpenConversationDetail={adminOpenConversationDetail}
          onToggleBlockConversation={adminToggleConversationBlock}
          onToggleVisibilityConversation={adminToggleConversationVisibility}
        />
      ) : null}
      {isAdmin && view === 'admin-missions' ? (
        <AdminMissionsView missions={adminMissions} onRefresh={refreshAdminData} onOpenMission={adminOpenMission} onDeleteMission={adminDeleteMission} />
      ) : null}
      {isAdmin && view === 'admin-search' ? (
        <AdminSearchView freelancers={adminFreelancers} clients={adminClients} missions={adminMissions} onOpenFreelancer={adminOpenFreelancer} onOpenClient={adminOpenClient} onOpenMission={adminOpenMission} />
      ) : null}
    </AppShell>
  );
}
