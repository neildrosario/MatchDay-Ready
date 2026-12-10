import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ROLES,
  PRIMARY_ADMIN_EMAIL,
  isPrimaryAdminEmail,
  isPlatformOwnerAdmin,
  normalizeRole,
  getRoleMeta,
  isProfileActive,
  isClubAdmin,
  isAgeGroupLead,
  isViewer,
  canViewSplitterTab,
  canViewStatsTab,
  canViewAnalyticsTab,
  canViewDevOfficerView,
  canAccessStatsOrAnalyticsView,
  getClubAgeGroups,
  getAccessibleTeamsForProfile,
  getEffectiveUserProfile,
  canEditTeam,
  canDeletePlayer,
  canCreateTeamInAgeGroup,
  canRequestTeamAccess,
  canApproveTeamRequest,
  getApprovableTeamRequests,
  canPublishSquadSplit,
  countActiveAdmins,
  canModifyUserRole,
  canRemoveUser
} from '../src/permissions.js';

const TEAMS = [
  { teamId: 'u8_white', clubId: 'straffan_afc', name: 'U8 White', ageGroup: 'U8' },
  { teamId: 'u10_white', clubId: 'straffan_afc', name: 'U10 White', ageGroup: 'U10' },
  { teamId: 'u10_green', clubId: 'straffan_afc', name: 'U10 Green', ageGroup: 'U10' },
  { teamId: 'u12_blue', clubId: 'straffan_afc', name: 'U12 Blue', ageGroup: 'U12' }
];

const ADMIN = {
  uid: 'admin_1',
  role: 'admin',
  status: 'active',
  clubId: 'straffan_afc',
  assignedTeamIds: [],
  assignedAgeGroups: []
};

const ADMIN_2 = {
  uid: 'admin_2',
  role: 'admin',
  status: 'active',
  clubId: 'straffan_afc',
  assignedTeamIds: [],
  assignedAgeGroups: []
};

const LEAD_U10 = {
  uid: 'lead_u10',
  role: 'lead',
  status: 'active',
  clubId: 'straffan_afc',
  assignedTeamIds: [],
  assignedAgeGroups: ['U10']
};

const COACH_WHITE = {
  uid: 'coach_white',
  role: 'coach',
  status: 'active',
  clubId: 'straffan_afc',
  assignedTeamIds: ['u10_white'],
  assignedAgeGroups: []
};

const COACH_ALL_U10 = {
  uid: 'coach_both',
  role: 'coach',
  status: 'active',
  clubId: 'straffan_afc',
  assignedTeamIds: ['u10_white', 'u10_green'],
  assignedAgeGroups: []
};

const VIEWER_WHITE = {
  uid: 'viewer_1',
  role: 'viewer',
  status: 'active',
  clubId: 'straffan_afc',
  assignedTeamIds: ['u10_white'],
  assignedAgeGroups: []
};

const SUSPENDED_COACH = {
  uid: 'suspended_1',
  role: 'coach',
  status: 'suspended',
  clubId: 'straffan_afc',
  assignedTeamIds: ['u10_white']
};

describe('4-Role RBAC & Access Control (src/permissions.js)', () => {
  it('defines the 4 supported roles and normalizes unknown roles safely to viewer', () => {
    assert.deepEqual(ROLES, ['admin', 'lead', 'coach', 'viewer']);
    assert.equal(normalizeRole('admin'), 'admin');
    assert.equal(normalizeRole('lead'), 'lead');
    assert.equal(normalizeRole('coach'), 'coach');
    assert.equal(normalizeRole('viewer'), 'viewer');
    assert.equal(normalizeRole('superadmin'), 'viewer');
    assert.equal(normalizeRole(undefined), 'viewer');
    assert.equal(getRoleMeta('lead').short, 'LEAD');
    assert.equal(getRoleMeta('unknown').short, 'VIEWER');
  });

  it('evaluates active, admin, age-group lead, and viewer flags accurately', () => {
    assert.equal(isProfileActive(ADMIN), true);
    assert.equal(isProfileActive({ uid: 'legacy', role: 'coach' }), true);
    assert.equal(isProfileActive(SUSPENDED_COACH), false);
    assert.equal(isProfileActive(null), false);

    assert.equal(isClubAdmin(ADMIN), true);
    assert.equal(isClubAdmin(LEAD_U10), false);
    assert.equal(isClubAdmin({ ...ADMIN, status: 'suspended' }), false);

    assert.equal(isAgeGroupLead(LEAD_U10), true);
    assert.equal(isAgeGroupLead(LEAD_U10, 'U10'), true);
    assert.equal(isAgeGroupLead(LEAD_U10, 'U12'), false);
    assert.equal(isAgeGroupLead(COACH_WHITE, 'U10'), false);

    assert.equal(isViewer(VIEWER_WHITE), true);
    assert.equal(isViewer(COACH_WHITE), false);
  });

  it('sorts club age groups naturally (U8 before U10 before U12)', () => {
    assert.deepEqual(getClubAgeGroups(TEAMS), ['U8', 'U10', 'U12']);
  });

  it('filters accessible teams per role and blocks suspended users', () => {
    assert.equal(getAccessibleTeamsForProfile(ADMIN, TEAMS).length, 4);
    assert.deepEqual(
      getAccessibleTeamsForProfile(LEAD_U10, TEAMS).map(t => t.teamId),
      ['u10_white', 'u10_green']
    );
    assert.deepEqual(
      getAccessibleTeamsForProfile(COACH_WHITE, TEAMS).map(t => t.teamId),
      ['u10_white']
    );
    assert.deepEqual(
      getAccessibleTeamsForProfile(VIEWER_WHITE, TEAMS).map(t => t.teamId),
      ['u10_white']
    );
    assert.deepEqual(getAccessibleTeamsForProfile(SUSPENDED_COACH, TEAMS), []);
  });

  it('enforces team edit rights and strictly blocks viewers & suspended accounts', () => {
    assert.equal(canEditTeam(ADMIN, 'u12_blue', TEAMS), true);
    assert.equal(canEditTeam(LEAD_U10, 'u10_green', TEAMS), true);
    assert.equal(canEditTeam(LEAD_U10, 'u12_blue', TEAMS), false);
    assert.equal(canEditTeam(COACH_WHITE, 'u10_white', TEAMS), true);
    assert.equal(canEditTeam(COACH_WHITE, 'u10_green', TEAMS), false);
    assert.equal(canEditTeam(VIEWER_WHITE, 'u10_white', TEAMS), false);
    assert.equal(canEditTeam(SUSPENDED_COACH, 'u10_white', TEAMS), false);
  });

  it('enforces player deletion, team creation, and Squad Splitter publish rules', () => {
    const u10GreenPlayer = { playerId: 'p1', primaryTeamId: 'u10_green', ageGroup: 'U10' };
    assert.equal(canDeletePlayer(ADMIN, u10GreenPlayer, TEAMS), true);
    assert.equal(canDeletePlayer(LEAD_U10, u10GreenPlayer, TEAMS), true);
    assert.equal(canDeletePlayer(COACH_WHITE, u10GreenPlayer, TEAMS), false);
    assert.equal(canDeletePlayer(COACH_ALL_U10, u10GreenPlayer, TEAMS), true);
    assert.equal(canDeletePlayer(VIEWER_WHITE, u10GreenPlayer, TEAMS), false);

    assert.equal(canCreateTeamInAgeGroup(ADMIN, 'U12'), true);
    assert.equal(canCreateTeamInAgeGroup(LEAD_U10, 'U10'), true);
    assert.equal(canCreateTeamInAgeGroup(LEAD_U10, 'U12'), false);
    assert.equal(canCreateTeamInAgeGroup(COACH_WHITE, 'U10'), false);
    assert.equal(canCreateTeamInAgeGroup(VIEWER_WHITE, 'U10'), false);

    assert.equal(canPublishSquadSplit(ADMIN, 'U10', TEAMS), true);
    assert.equal(canPublishSquadSplit(LEAD_U10, 'U10', TEAMS), true);
    assert.equal(canPublishSquadSplit(LEAD_U10, 'U12', TEAMS), false);
    assert.equal(canPublishSquadSplit(COACH_WHITE, 'U10', TEAMS), false);
    assert.equal(canPublishSquadSplit(COACH_ALL_U10, 'U10', TEAMS), true);
    assert.equal(canPublishSquadSplit(VIEWER_WHITE, 'U10', TEAMS), false);
  });

  it('protects the last active Club Admin from demotion, self-removal, or deletion', () => {
    const singleAdminRoster = [ADMIN, LEAD_U10, COACH_WHITE, VIEWER_WHITE];
    assert.equal(countActiveAdmins(singleAdminRoster), 1);

    // Cannot demote the last admin
    assert.equal(canModifyUserRole(ADMIN, ADMIN, 'coach', singleAdminRoster).ok, false);
    // Non-admin cannot modify roles
    assert.equal(canModifyUserRole(LEAD_U10, COACH_WHITE, 'admin', singleAdminRoster).ok, false);
    // Admin can promote another coach
    assert.equal(canModifyUserRole(ADMIN, COACH_WHITE, 'lead', singleAdminRoster).ok, true);
    // Admin cannot remove themselves
    assert.equal(canRemoveUser(ADMIN, ADMIN, singleAdminRoster).ok, false);

    // With 2 active admins, demoting one is allowed, and removing the other is allowed
    const twoAdminRoster = [ADMIN, ADMIN_2, COACH_WHITE];
    assert.equal(countActiveAdmins(twoAdminRoster), 2);
    assert.equal(canModifyUserRole(ADMIN, ADMIN_2, 'lead', twoAdminRoster).ok, true);
    assert.equal(canRemoveUser(ADMIN, ADMIN_2, twoAdminRoster).ok, true);
    // Still cannot remove self
    assert.equal(canRemoveUser(ADMIN, ADMIN, twoAdminRoster).ok, false);
  });

  it('controls Splitter and Stats tab visibility per staff member (default ON for all coaches)', () => {
    // Default ON when flags are omitted (legacy / standard coaches)
    assert.equal(canViewSplitterTab(COACH_WHITE), true);
    assert.equal(canViewStatsTab(COACH_WHITE), true);
    assert.equal(canViewSplitterTab(VIEWER_WHITE), true);
    assert.equal(canViewStatsTab(VIEWER_WHITE), true);

    // Explicit false hides respective tabs for non-admin staff
    const restrictedCoach = { ...COACH_WHITE, canViewSplitter: false, canViewStats: false };
    assert.equal(canViewSplitterTab(restrictedCoach), false);
    assert.equal(canViewStatsTab(restrictedCoach), false);

    const pitchAndStatsOnly = { ...COACH_WHITE, canViewSplitter: false, canViewStats: true };
    assert.equal(canViewSplitterTab(pitchAndStatsOnly), false);
    assert.equal(canViewStatsTab(pitchAndStatsOnly), true);

    // Active admins always retain full access
    assert.equal(canViewSplitterTab({ ...ADMIN, canViewSplitter: false }), true);
    assert.equal(canViewStatsTab({ ...ADMIN, canViewStats: false }), true);

    // Suspended or null profiles are blocked
    assert.equal(canViewSplitterTab(SUSPENDED_COACH), false);
    assert.equal(canViewStatsTab(SUSPENDED_COACH), false);
    assert.equal(canViewSplitterTab(null), false);
    assert.equal(canViewStatsTab(null), false);
  });

  it('allows coaches to request teams and lets Admins & matching Age-Group Leads approve team requests', () => {
    const reqU10 = {
      requestId: 'straffan_afc__c1__u10_green',
      clubId: 'straffan_afc',
      teamId: 'u10_green',
      ageGroup: 'U10',
      uid: 'c1',
      status: 'pending'
    };
    const reqU12 = {
      requestId: 'straffan_afc__c1__u12_blue',
      clubId: 'straffan_afc',
      teamId: 'u12_blue',
      ageGroup: 'U12',
      uid: 'c1',
      status: 'pending'
    };
    const reqOtherClub = {
      requestId: 'other_club__c1__u10_a',
      clubId: 'other_club',
      teamId: 'u10_a',
      ageGroup: 'U10',
      uid: 'c1',
      status: 'pending'
    };
    const reqApproved = { ...reqU10, requestId: 'approved_1', status: 'approved' };

    // Active non-admins can request team access; admins already have all teams; suspended blocked
    assert.equal(canRequestTeamAccess(COACH_WHITE), true);
    assert.equal(canRequestTeamAccess(VIEWER_WHITE), true);
    assert.equal(canRequestTeamAccess(LEAD_U10), true);
    assert.equal(canRequestTeamAccess(ADMIN), false);
    assert.equal(canRequestTeamAccess(SUSPENDED_COACH), false);

    // Admins approve any team in their club (never another club)
    assert.equal(canApproveTeamRequest(ADMIN, reqU10), true);
    assert.equal(canApproveTeamRequest(ADMIN, reqU12), true);
    assert.equal(canApproveTeamRequest(ADMIN, reqOtherClub), false);

    // Age-Group Leads approve ONLY teams in their assigned age groups
    assert.equal(canApproveTeamRequest(LEAD_U10, reqU10), true);
    assert.equal(canApproveTeamRequest(LEAD_U10, reqU12), false);
    assert.equal(canApproveTeamRequest(LEAD_U10, reqOtherClub), false);

    // Regular coaches, viewers, and suspended users cannot approve team requests
    assert.equal(canApproveTeamRequest(COACH_WHITE, reqU10), false);
    assert.equal(canApproveTeamRequest(VIEWER_WHITE, reqU10), false);
    assert.equal(canApproveTeamRequest(SUSPENDED_COACH, reqU10), false);

    // Filtering pending approvable requests
    const allReqs = [reqU10, reqU12, reqOtherClub, reqApproved];
    assert.deepEqual(
      getApprovableTeamRequests(ADMIN, allReqs).map(r => r.requestId),
      ['straffan_afc__c1__u10_green', 'straffan_afc__c1__u12_blue']
    );
    assert.deepEqual(
      getApprovableTeamRequests(LEAD_U10, allReqs).map(r => r.requestId),
      ['straffan_afc__c1__u10_green']
    );
    assert.deepEqual(getApprovableTeamRequests(COACH_WHITE, allReqs), []);
  });

  it('lets Club Admin switch to Lead view scoped strictly to their age group teams (e.g. U10 Green & U10 White)', () => {
    const adminWithU10 = {
      ...ADMIN,
      assignedAgeGroups: ['U10'],
      // Even if assignedTeamIds previously had an unrelated team, Lead mode scopes strictly to assignedAgeGroups
      assignedTeamIds: ['u8_white', 'u10_white', 'u10_green', 'u12_blue']
    };

    // Default admin view sees all 4 club teams
    const asAdmin = getEffectiveUserProfile(adminWithU10, 'admin', TEAMS);
    assert.equal(asAdmin.role, 'admin');
    assert.equal(getAccessibleTeamsForProfile(asAdmin, TEAMS).length, 4);

    // Switched to lead view -> sees ONLY U10 White and U10 Green
    const asLead = getEffectiveUserProfile(adminWithU10, 'lead', TEAMS);
    assert.equal(asLead.role, 'lead');
    assert.equal(asLead.actualRole, 'admin');
    assert.deepEqual(asLead.assignedAgeGroups, ['U10']);
    assert.deepEqual(
      getAccessibleTeamsForProfile(asLead, TEAMS).map(t => t.teamId),
      ['u10_white', 'u10_green']
    );

    // Non-admin cannot use view-as switch
    const coachUnchanged = getEffectiveUserProfile(COACH_WHITE, 'lead', TEAMS);
    assert.equal(coachUnchanged.role, 'coach');
    assert.deepEqual(coachUnchanged.assignedTeamIds, ['u10_white']);

    // Primary owner admin email check is strict and case-insensitive
    assert.equal(PRIMARY_ADMIN_EMAIL, 'neildrosario@gmail.com');
    assert.equal(isPrimaryAdminEmail('neildrosario@gmail.com'), true);
    assert.equal(isPrimaryAdminEmail('  NeilDRosario@Gmail.com  '), true);
    assert.equal(isPrimaryAdminEmail('othercoach@gmail.com'), false);
    assert.equal(isPrimaryAdminEmail(null), false);

    // Overall Platform Owner Admin check (can switch across all clubs)
    assert.equal(isPlatformOwnerAdmin({ ...ADMIN, email: 'neildrosario@gmail.com' }), true);
    assert.equal(isPlatformOwnerAdmin({ ...ADMIN, email: 'otheradmin@club.ie' }), false);
    assert.equal(isPlatformOwnerAdmin({ ...SUSPENDED_COACH, email: 'neildrosario@gmail.com' }), false);
  });

  it('keeps Season Analytics & Development Officer View OFF by default unless activated by Admin', () => {
    // Default OFF for coaches, age-group leads, and viewers when not explicitly activated
    assert.equal(canViewAnalyticsTab(COACH_WHITE), false);
    assert.equal(canViewDevOfficerView(COACH_WHITE), false);
    assert.equal(canViewAnalyticsTab(LEAD_U10), false);
    assert.equal(canViewDevOfficerView(LEAD_U10), false);
    assert.equal(canViewAnalyticsTab(VIEWER_WHITE), false);
    assert.equal(canViewDevOfficerView(VIEWER_WHITE), false);

    // Club Admins have access automatically
    assert.equal(canViewAnalyticsTab(ADMIN), true);
    assert.equal(canViewDevOfficerView(ADMIN), true);

    // Admin activates Analytics only -> unlocks Team Analytics, NOT Dev Officer View
    const analyticsCoach = { ...COACH_WHITE, canViewAnalytics: true };
    assert.equal(canViewAnalyticsTab(analyticsCoach), true);
    assert.equal(canViewDevOfficerView(analyticsCoach), false);

    // Admin activates Development Officer View -> unlocks BOTH Dev Officer View & Analytics
    const devOfficer = {
      ...VIEWER_WHITE,
      canViewStats: false,
      canViewSplitter: false,
      canViewDevOfficer: true
    };
    assert.equal(canViewDevOfficerView(devOfficer), true);
    assert.equal(canViewAnalyticsTab(devOfficer), true);
    assert.equal(canAccessStatsOrAnalyticsView(devOfficer), true);

    // Suspended users stay blocked even if opt-in flags were previously true
    const suspendedDevOfficer = {
      ...SUSPENDED_COACH,
      canViewAnalytics: true,
      canViewDevOfficer: true
    };
    assert.equal(canViewAnalyticsTab(suspendedDevOfficer), false);
    assert.equal(canViewDevOfficerView(suspendedDevOfficer), false);
    assert.equal(canAccessStatsOrAnalyticsView(suspendedDevOfficer), false);
  });
});
