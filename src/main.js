import './style.css';
import './theme-glass-turf.css';
import './theme-neo.css';
import {
  initUiTheme,
  setUiTheme,
  toggleUiTheme,
  dismissGlassPreviewBanner
} from './theme.js';
import { initNeoUi, runNeoViewTransition, syncNeoView, getViewTransitionDirection } from './neo.js';
import { appState, getActiveUserProfile, subscribeAppState } from './db.js';
import {
  initAuth,
  showAuthModal,
  hideAuthModal,
  toggleAuthMode,
  handleEmailAuthSubmit,
  handleGoogleSignIn,
  handleSwitchGoogleAccount,
  handleSwitchAdminRoleView,
  handleChangeAdminLeadAgeGroup,
  handleRecoverLocalSandboxUI,
  useLocalSandboxCoach,
  handleLogout,
  handleSaveFirebaseConfigUI,
  handleDisconnectFirebaseUI,
  renderAuthStatusBanner,
  renderAccessGate,
  renderClubSwitcher,
  openClubHubModal,
  closeClubHubModal,
  toggleOnboardingTab,
  handleSubmitJoinCodeUI,
  handleCancelJoinRequestUI,
  handleRequestTeamAccessUI,
  handleCancelTeamRequestUI,
  handleApproveTeamRequestUI,
  handleRejectTeamRequestUI,
  handleRecheckAccessUI,
  handleRegisterNewClubUI,
  handleSwitchClubUI,
  handleClaimAdditionalInviteUI,
  dismissClaimedInviteNotice
} from './auth.js';
import {
  renderPitch,
  setQuarter,
  onTeamSelectChange,
  onDateInputChange,
  onConfigQtrMinsChange,
  onPeriodCountChange,
  onFormationChange,
  onTacticalShapeChange,
  applyShapeToAllQuarters,
  onOppositionInputChange,
  onFixtureFieldChange,
  onMatchScoreChange,
  syncLoggedGoalsToCurrentMatch,
  openSwapModal,
  closeSwapModal,
  executeSwap,
  clearSwaps,
  selectQuickBenchPlayer,
  cancelQuickBenchSub,
  setQuickBenchSubMinute,
  setQuickBenchSubMode,
  executeQuickBenchSub,
  setSwapModalMinute,
  deleteSwapById,
  deleteEditingSwap,
  confirmSingleSwapLive,
  markEditingSwapDoneNow,
  confirmAllPlannedSubsInPeriod,
  confirmAllPlannedSubsInMatch,
  openEventModal,
  closeEventModal,
  onEventTypeSelectChange,
  executeLogEvent,
  autoGenerateMatch,
  copyPreviousQuarter
} from './pitch.js';
import {
  renderStats,
  renderAdminCoachesPanel,
  handleAddPlayerUI,
  handleBulkAddPlayersUI,
  handleClearTeamPlayersUI,
  handleCreateTeamUI,
  handleInviteCoachUI,
  handleCopyJoinCodeUI,
  handleRotateJoinCodeUI,
  handleToggleJoinCodeActiveUI,
  handleImportLegacyUI,
  closeBetaImportModal,
  handleConfirmLocalBetaImport,
  handleBetaFileSelect,
  handleBetaSheetDbOrJsonImport
} from './stats.js';
import {
  renderSquadSplitter,
  autoSplitAgeGroupPlayers,
  resetSplitterToPrimary,
  applyRsvpToSquadSplitter,
  handleQuickAddAgeGroupTeam,
  handlePublishSquadSplit,
  copySquadSplitWhatsApp
} from './splitter.js';
import {
  initPublicRsvpModeIfPresent,
  exitParentRsvpToApp,
  selectPublicRsvpPlayer,
  setPublicRsvpStatus,
  setPublicRsvpSearch,
  handlePublicRsvpSubmit,
  openRsvpManagerModal,
  closeRsvpManagerModal,
  renderRsvpManagerModal,
  copyActiveRsvpWhatsApp,
  copyActiveRsvpLink,
  applyActiveRsvpToPitchUI,
  applyActiveRsvpToSplitterUI,
  toggleActiveRsvpClosedUI,
  deleteActiveRsvpUI
} from './rsvp.js';
import {
  renderFixturesCalendar,
  setFixtureFilter,
  setFixtureTeamScope,
  onSeasonSelectChange,
  openFixtureOnPitch,
  openSeasonAdminFromFixtures,
  copyFixturesWhatsApp,
  openFixtureModal,
  closeFixtureModal,
  setFixtureVenueTypeUI,
  syncLoggedGoalsToFixtureForm,
  handleSaveFixtureSubmit
} from './fixtures.js';
import { exportTeamSheet } from './export.js';
import {
  initMatchTimer,
  renderMatchTimer,
  toggleMatchTimer,
  resetMatchTimer,
  acknowledgeMidSubAlert,
  advanceToNextPeriodFromTimer,
  toggleScreenWakeLock,
  getCurrentMatchMinuteString,
  getCurrentMatchTimerSnapshot,
  confirmDueSubFromTimer,
  dismissDueSubFromTimer,
  confirmPlannedSubsFromFullTime
} from './timer.js';
import {
  renderAdminDashboard,
  renderAdminNavBadge,
  renderHeaderClubLogo,
  openClubLogoUpload,
  setAdminSubTab,
  setAdminMemberRoleFilter,
  setAdminMemberSearch
} from './admin.js';
import {
  renderStatsAnalyticsShell,
  setStatsSubTab,
  setAnalyticsLeaderboardTab,
  setDevLeaderboardTab,
  setDevAgeGroupFilter,
  onAnalyticsSeasonChange,
  inspectTeamFromDevOfficer,
  closePlayerCardModal,
  downloadPlayerCardPngUI,
  exportTeamAnalyticsCsvUI,
  exportTeamAnalyticsPdfUI,
  exportClubDevOfficerCsvUI,
  exportClubDevOfficerPdfUI
} from './analytics.js';
import {
  isClubAdmin,
  canViewSplitterTab,
  canAccessStatsOrAnalyticsView
} from './permissions.js';
import { initSwipeNavigation } from './swipe.js';

let currentView = 'pitch';

function getVisibleViews() {
  const activeProfile = getActiveUserProfile();
  const views = ['pitch', 'fixtures'];
  if (canViewSplitterTab(activeProfile)) views.push('splitter');
  if (canAccessStatsOrAnalyticsView(activeProfile)) views.push('stats');
  if (isClubAdmin(activeProfile)) views.push('admin');
  return views;
}

export function switchView(view) {
  const activeProfile = getActiveUserProfile();
  if (view === 'admin' && !isClubAdmin(activeProfile)) {
    view = 'pitch';
  }
  if (view === 'splitter' && !canViewSplitterTab(activeProfile)) {
    view = 'pitch';
  }
  if (view === 'stats' && !canAccessStatsOrAnalyticsView(activeProfile)) {
    view = 'pitch';
  }
  const prevView = currentView;
  currentView = view;
  const direction = getViewTransitionDirection(prevView, view, getVisibleViews());
  runNeoViewTransition(() => applyViewSwitch(view), { direction });
}

function applyViewSwitch(view) {
  document.getElementById('view-pitch')?.classList.toggle('hidden', view !== 'pitch');
  document.getElementById('view-fixtures')?.classList.toggle('hidden', view !== 'fixtures');
  document.getElementById('view-splitter')?.classList.toggle('hidden', view !== 'splitter');
  document.getElementById('view-stats')?.classList.toggle('hidden', view !== 'stats');
  document.getElementById('view-admin')?.classList.toggle('hidden', view !== 'admin');

  const btnPitch = document.getElementById('nav-pitch');
  const btnFixtures = document.getElementById('nav-fixtures');
  const btnSplitter = document.getElementById('nav-splitter');
  const btnStats = document.getElementById('nav-stats');
  const btnAdmin = document.getElementById('nav-admin');

  const activeClass =
    'flex-1 py-1.5 px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 font-bold text-[11px] bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 transition';
  const inactiveClass =
    'flex-1 py-1.5 px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 font-semibold text-[11px] text-slate-400 hover:text-slate-200 border border-transparent transition';
  const adminActiveClass =
    'relative flex-1 py-1.5 px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 font-bold text-[11px] bg-purple-600/25 text-purple-200 border border-purple-400/50 transition';
  const adminInactiveClass =
    'relative flex-1 py-1.5 px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 font-semibold text-[11px] text-purple-300/80 hover:text-purple-200 border border-transparent transition';

  if (btnPitch) {
    btnPitch.className = view === 'pitch' ? activeClass : inactiveClass;
    btnPitch.setAttribute('aria-current', view === 'pitch' ? 'page' : 'false');
  }
  if (btnFixtures) {
    btnFixtures.className = view === 'fixtures' ? activeClass : inactiveClass;
    btnFixtures.setAttribute('aria-current', view === 'fixtures' ? 'page' : 'false');
  }
  if (btnSplitter) {
    btnSplitter.className = view === 'splitter' ? activeClass : inactiveClass;
    btnSplitter.setAttribute('aria-current', view === 'splitter' ? 'page' : 'false');
  }
  if (btnStats) {
    btnStats.className = view === 'stats' ? activeClass : inactiveClass;
    btnStats.setAttribute('aria-current', view === 'stats' ? 'page' : 'false');
  }
  if (btnAdmin) {
    btnAdmin.className = view === 'admin' ? adminActiveClass : adminInactiveClass;
    btnAdmin.setAttribute('aria-current', view === 'admin' ? 'page' : 'false');
  }
  renderAdminNavBadge();

  if (view === 'pitch') {
    renderPitch();
  } else if (view === 'fixtures') {
    renderFixturesCalendar();
  } else if (view === 'splitter') {
    renderSquadSplitter();
  } else if (view === 'admin') {
    renderAdminDashboard();
  } else {
    renderStats();
  }
  syncNeoView(view);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

// Expose global UI actions for inline attributes or direct inspection
Object.assign(window, {
  switchView,
  setQuarter,
  onTeamSelectChange,
  onDateInputChange,
  onConfigQtrMinsChange,
  onPeriodCountChange,
  onFormationChange,
  onTacticalShapeChange,
  applyShapeToAllQuarters,
  onOppositionInputChange,
  onFixtureFieldChange,
  onMatchScoreChange,
  syncLoggedGoalsToCurrentMatch,
  openSwapModal,
  closeSwapModal,
  executeSwap,
  clearSwaps,
  selectQuickBenchPlayer,
  cancelQuickBenchSub,
  setQuickBenchSubMinute,
  setQuickBenchSubMode,
  executeQuickBenchSub,
  setSwapModalMinute,
  deleteSwapById,
  deleteEditingSwap,
  confirmSingleSwapLive,
  markEditingSwapDoneNow,
  confirmAllPlannedSubsInPeriod,
  confirmAllPlannedSubsInMatch,
  openEventModal,
  closeEventModal,
  onEventTypeSelectChange,
  executeLogEvent,
  autoGenerateMatch,
  copyPreviousQuarter,
  renderStats,
  renderAdminCoachesPanel,
  handleAddPlayerUI,
  handleBulkAddPlayersUI,
  handleClearTeamPlayersUI,
  handleCreateTeamUI,
  handleInviteCoachUI,
  handleCopyJoinCodeUI,
  handleRotateJoinCodeUI,
  handleToggleJoinCodeActiveUI,
  handleImportLegacyUI,
  closeBetaImportModal,
  handleConfirmLocalBetaImport,
  handleBetaFileSelect,
  handleBetaSheetDbOrJsonImport,
  renderSquadSplitter,
  autoSplitAgeGroupPlayers,
  resetSplitterToPrimary,
  applyRsvpToSquadSplitter,
  handleQuickAddAgeGroupTeam,
  handlePublishSquadSplit,
  copySquadSplitWhatsApp,
  exitParentRsvpToApp,
  selectPublicRsvpPlayer,
  setPublicRsvpStatus,
  setPublicRsvpSearch,
  handlePublicRsvpSubmit,
  openRsvpManagerModal,
  closeRsvpManagerModal,
  renderRsvpManagerModal,
  copyActiveRsvpWhatsApp,
  copyActiveRsvpLink,
  applyActiveRsvpToPitchUI,
  applyActiveRsvpToSplitterUI,
  toggleActiveRsvpClosedUI,
  deleteActiveRsvpUI,
  renderFixturesCalendar,
  setFixtureFilter,
  setFixtureTeamScope,
  onSeasonSelectChange,
  openFixtureOnPitch,
  openSeasonAdminFromFixtures,
  copyFixturesWhatsApp,
  openFixtureModal,
  closeFixtureModal,
  setFixtureVenueTypeUI,
  syncLoggedGoalsToFixtureForm,
  handleSaveFixtureSubmit,
  renderStatsAnalyticsShell,
  setStatsSubTab,
  setAnalyticsLeaderboardTab,
  setDevLeaderboardTab,
  setDevAgeGroupFilter,
  onAnalyticsSeasonChange,
  inspectTeamFromDevOfficer,
  closePlayerCardModal,
  downloadPlayerCardPngUI,
  exportTeamAnalyticsCsvUI,
  exportTeamAnalyticsPdfUI,
  exportClubDevOfficerCsvUI,
  exportClubDevOfficerPdfUI,
  exportTeamSheet,
  toggleMatchTimer,
  resetMatchTimer,
  acknowledgeMidSubAlert,
  advanceToNextPeriodFromTimer,
  toggleScreenWakeLock,
  getCurrentMatchMinuteString,
  getCurrentMatchTimerSnapshot,
  confirmDueSubFromTimer,
  dismissDueSubFromTimer,
  confirmPlannedSubsFromFullTime,
  renderMatchTimer,
  showAuthModal,
  hideAuthModal,
  toggleAuthMode,
  handleEmailAuthSubmit,
  handleGoogleSignIn,
  handleSwitchGoogleAccount,
  handleSwitchAdminRoleView,
  handleChangeAdminLeadAgeGroup,
  handleRecoverLocalSandboxUI,
  useLocalSandboxCoach,
  handleLogout,
  handleSaveFirebaseConfigUI,
  handleDisconnectFirebaseUI,
  renderAccessGate,
  renderClubSwitcher,
  openClubHubModal,
  closeClubHubModal,
  toggleOnboardingTab,
  handleSubmitJoinCodeUI,
  handleCancelJoinRequestUI,
  handleRequestTeamAccessUI,
  handleCancelTeamRequestUI,
  handleApproveTeamRequestUI,
  handleRejectTeamRequestUI,
  handleRecheckAccessUI,
  handleRegisterNewClubUI,
  handleSwitchClubUI,
  handleClaimAdditionalInviteUI,
  dismissClaimedInviteNotice,
  renderAdminDashboard,
  renderAdminNavBadge,
  renderHeaderClubLogo,
  openClubLogoUpload,
  setAdminSubTab,
  setAdminMemberRoleFilter,
  setAdminMemberSearch,
  setUiTheme,
  toggleUiTheme,
  dismissGlassPreviewBanner
});

document.addEventListener('DOMContentLoaded', () => {
  initUiTheme();

  // Milestone 20: Standalone Parent RSVP Check-In mode (?rsvp=<token>) — zero login required
  if (initPublicRsvpModeIfPresent()) {
    return;
  }

  subscribeAppState(() => {
    renderAuthStatusBanner();
    renderAccessGate();
    renderAdminNavBadge();
    renderHeaderClubLogo();
    renderPitch();
    renderMatchTimer();
    renderAdminCoachesPanel();
    renderRsvpManagerModal();
    const activeProfile = getActiveUserProfile();
    if (currentView === 'admin' && !isClubAdmin(activeProfile)) {
      switchView('pitch');
      return;
    }
    if (currentView === 'splitter' && !canViewSplitterTab(activeProfile)) {
      switchView('pitch');
      return;
    }
    if (currentView === 'stats' && !canAccessStatsOrAnalyticsView(activeProfile)) {
      switchView('pitch');
      return;
    }
    if (currentView === 'fixtures') {
      renderFixturesCalendar();
    } else if (currentView === 'splitter') {
      renderSquadSplitter();
    } else if (currentView === 'stats') {
      renderStats();
    } else if (currentView === 'admin') {
      renderAdminDashboard();
    }
  });

  initAuth();
  initMatchTimer();
  initSwipeNavigation({
    getCurrentView: () => currentView,
    getVisibleViews,
    onSwitchView: switchView
  });
  renderPitch();
  initNeoUi({ getCurrentView: () => currentView });

  // Register PWA Service Worker (Milestone 10)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
});
