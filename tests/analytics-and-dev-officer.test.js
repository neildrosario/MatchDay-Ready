import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFairnessIndex,
  computeTeamAnalytics,
  computeClubDevOfficerAnalytics,
  generateTeamAnalyticsCsv,
  generateClubDevOfficerCsv
} from '../src/engine.js';

describe('Season Analytics, Club Development Officer View & CSV Exports (src/engine.js)', () => {
  const SEASONS = [
    { seasonId: '2026-27', label: '2026/27', startDate: '2026-08-01', endDate: '2027-06-30', archived: false },
    { seasonId: '2025-26', label: '2025/26', startDate: '2025-08-01', endDate: '2026-06-30', archived: true }
  ];

  const TEAMS = [
    { teamId: 'u8_red', name: 'U8 Red', ageGroup: 'U8', defaultFormation: '5v5', defaultQtrMins: 10 },
    { teamId: 'u10_white', name: 'U10 White', ageGroup: 'U10', defaultFormation: '5v5', defaultQtrMins: 12 },
    { teamId: 'u10_green', name: 'U10 Green', ageGroup: 'U10', defaultFormation: '5v5', defaultQtrMins: 12 }
  ];

  const PLAYERS = [
    { playerId: 'p1', displayName: 'Liam O.', ageGroup: 'U10', primaryTeamId: 'u10_white', allowedTeamIds: ['u10_white', 'u10_green'], preferredGroup: 'GK' },
    { playerId: 'p2', displayName: 'Noah B.', ageGroup: 'U10', primaryTeamId: 'u10_white', allowedTeamIds: ['u10_white'], preferredGroup: 'ATT' },
    { playerId: 'p3', displayName: 'Oscar D.', ageGroup: 'U10', primaryTeamId: 'u10_white', allowedTeamIds: ['u10_white'], preferredGroup: 'DEF' },
    { playerId: 'p4', displayName: 'Sam R.', ageGroup: 'U10', primaryTeamId: 'u10_green', allowedTeamIds: ['u10_green'], preferredGroup: 'ANY' },
    { playerId: 'p5', displayName: 'Max K.', ageGroup: 'U8', primaryTeamId: 'u8_red', allowedTeamIds: ['u8_red'], preferredGroup: 'ANY' },
    { playerId: 'p6', displayName: 'Finn T.', ageGroup: 'U8', primaryTeamId: 'u8_red', allowedTeamIds: ['u8_red'], preferredGroup: 'ANY' }
  ];

  const MATCHES = {
    u10_white_2026_11_14: {
      matchId: 'u10_white_2026_11_14',
      teamId: 'u10_white',
      date: '2026-11-14',
      seasonId: '2026-27',
      formation: '5v5',
      qtrMins: 12,
      periodCount: 4,
      teamScore: 3,
      oppScore: 1,
      fixtureStatus: 'completed'
    },
    u10_white_2026_02_10: {
      matchId: 'u10_white_2026_02_10',
      teamId: 'u10_white',
      date: '2026-02-10',
      seasonId: '2025-26',
      formation: '5v5',
      qtrMins: 12,
      periodCount: 4,
      teamScore: 0,
      oppScore: 2,
      fixtureStatus: 'completed'
    },
    u10_green_2026_11_14: {
      matchId: 'u10_green_2026_11_14',
      teamId: 'u10_green',
      date: '2026-11-14',
      seasonId: '2026-27',
      formation: '5v5',
      qtrMins: 12,
      periodCount: 4,
      teamScore: 2,
      oppScore: 2,
      fixtureStatus: 'completed'
    },
    u8_red_2026_11_14: {
      matchId: 'u8_red_2026_11_14',
      teamId: 'u8_red',
      date: '2026-11-14',
      seasonId: '2026-27',
      formation: '5v5',
      qtrMins: 10,
      periodCount: 4,
      teamScore: 4,
      oppScore: 0,
      fixtureStatus: 'completed'
    }
  };

  const LINEUPS = {
    u10_white_2026_11_14: {
      1: {
        quarter: 1,
        tacticalShape: 'GK-2-2',
        lineup: { GK: 'Liam O.', LD: 'Noah B.', LF: 'Oscar D.' },
        events: [
          { type: 'GOAL', player: 'Noah B.', assist: 'Liam O.' },
          { type: 'STAR', player: 'Liam O.' }
        ]
      },
      2: {
        quarter: 2,
        tacticalShape: 'GK-2-2',
        lineup: { GK: 'Liam O.', LF: 'Noah B.' },
        events: [{ type: 'GOAL', player: 'Noah B.' }]
      },
      3: {
        quarter: 3,
        tacticalShape: 'GK-2-2',
        lineup: { GK: 'Liam O.', LF: 'Noah B.' },
        events: []
      },
      4: {
        quarter: 4,
        tacticalShape: 'GK-2-2',
        lineup: { GK: 'Liam O.', LF: 'Noah B.' },
        events: []
      }
    },
    // Archived season match should be excluded when filtering 2026-27
    u10_white_2026_02_10: {
      1: {
        quarter: 1,
        tacticalShape: 'GK-2-2',
        lineup: { GK: 'Oscar D.' },
        events: [{ type: 'GOAL', player: 'Oscar D.' }]
      }
    },
    u10_green_2026_11_14: {
      1: {
        quarter: 1,
        tacticalShape: 'GK-2-2',
        lineup: { GK: 'Liam O.', LF: 'Sam R.' },
        events: [{ type: 'GOAL', player: 'Sam R.' }]
      },
      2: {
        quarter: 2,
        tacticalShape: 'GK-2-2',
        lineup: { LD: 'Sam R.', LF: 'Liam O.' },
        events: []
      }
    },
    u8_red_2026_11_14: {
      1: {
        quarter: 1,
        tacticalShape: 'GK-2-2',
        lineup: { GK: 'Max K.', LF: 'Finn T.' },
        events: [{ type: 'GOAL', player: 'Finn T.' }, { type: 'STAR', player: 'Max K.' }]
      },
      2: {
        quarter: 2,
        tacticalShape: 'GK-2-2',
        lineup: { LD: 'Max K.', LF: 'Finn T.' },
        events: []
      }
    }
  };

  it('computes playing-time fairness index accurately across balanced and imbalanced squads', () => {
    assert.equal(computeFairnessIndex([36, 36, 36, 36]), 100);
    assert.equal(computeFairnessIndex([48]), 100);
    assert.ok(computeFairnessIndex([48, 48, 12]) < 75);
  });

  it('computes season-scoped Team Analytics, fairness watch, multi-position versatility & leaderboards', () => {
    const res = computeTeamAnalytics({
      team: TEAMS[1], // U10 White
      players: PLAYERS,
      matches: MATCHES,
      lineupsByMatch: LINEUPS,
      seasons: SEASONS,
      activeSeasonId: '2026-27',
      seasonId: '2026-27',
      todayStr: '2026-12-10'
    });

    assert.equal(res.summary.matchesPlayed, 1);
    assert.equal(res.summary.seasonRecord.wins, 1);
    assert.equal(res.summary.seasonRecord.losses, 0); // Archived 2025-26 loss excluded

    const noah = res.playerCards.find(p => p.name === 'Noah B.');
    const oscar = res.playerCards.find(p => p.name === 'Oscar D.');
    assert.equal(noah.totalMins, 48);
    assert.equal(noah.DEF, 12);
    assert.equal(noah.ATT, 36);
    assert.equal(noah.posDiversityCount, 2);
    assert.equal(noah.GOALS, 2);

    // Oscar only played 12m vs squad avg 36m -> 33% -> flagged as under-played
    assert.equal(oscar.totalMins, 12);
    assert.equal(oscar.fairnessTier, 'under');
    assert.equal(res.underPlayedPlayers.length, 1);
    assert.equal(res.underPlayedPlayers[0].name, 'Oscar D.');

    assert.equal(res.leaderboards.topScorers[0].name, 'Noah B.');
    assert.equal(res.leaderboards.topAssists[0].name, 'Liam O.');
    assert.equal(res.leaderboards.topStars[0].name, 'Liam O.');
  });

  it('consolidates ALL club age groups in Club Development Officer Analytics', () => {
    const dev = computeClubDevOfficerAnalytics({
      teams: TEAMS,
      players: PLAYERS,
      matches: MATCHES,
      lineupsByMatch: LINEUPS,
      seasons: SEASONS,
      activeSeasonId: '2026-27',
      seasonId: '2026-27',
      todayStr: '2026-12-10'
    });

    // Age groups sorted naturally: U8 before U10
    assert.deepEqual(
      dev.ageGroups.map(g => g.ageGroup),
      ['U8', 'U10']
    );

    const u8 = dev.ageGroups[0];
    const u10 = dev.ageGroups[1];

    assert.equal(u8.teamsCount, 1);
    assert.equal(u8.registeredPlayers, 2);
    assert.equal(u8.activePlayers, 2);
    assert.equal(u8.fairnessScore, 100);
    assert.equal(u8.wins, 1);

    // U10 consolidates U10 White + U10 Green and deduplicates shared player Liam O. (4 unique players)
    assert.equal(u10.teamsCount, 2);
    assert.equal(u10.registeredPlayers, 4);
    assert.equal(u10.activePlayers, 4);
    assert.equal(u10.sharedPlayersCount, 1);
    assert.equal(u10.matchesPlayed, 2);
    assert.equal(u10.wins, 1);
    assert.equal(u10.draws, 1);

    // Club-wide totals
    assert.equal(dev.clubTotals.ageGroupsCount, 2);
    assert.equal(dev.clubTotals.teamsCount, 3);
    assert.equal(dev.clubTotals.registeredPlayers, 6);
    assert.equal(dev.clubTotals.activePlayers, 6);
    assert.equal(dev.clubTotals.participationRatePct, 100);
    assert.equal(dev.clubTotals.matchesPlayed, 3);
    assert.equal(dev.clubTotals.wins, 2);
    assert.equal(dev.clubTotals.draws, 1);
    assert.equal(dev.clubTotals.totalGoals, 4);

    // Attention alert raised for U10 White's fairness imbalance
    assert.ok(dev.attentionAlerts.some(a => a.teamId === 'u10_white'));

    // Club-wide top scorer is Noah B. (2 goals)
    assert.equal(dev.clubLeaderboards.topScorers[0].name, 'Noah B.');
  });

  it('generates RFC-4180 escaped CSV reports for both Team Analytics and Club Dev Officer View', () => {
    const teamRes = computeTeamAnalytics({
      team: { ...TEAMS[1], name: 'U10 "White", Squad' },
      players: PLAYERS,
      matches: MATCHES,
      lineupsByMatch: LINEUPS,
      seasons: SEASONS,
      activeSeasonId: '2026-27',
      seasonId: '2026-27'
    });
    const teamCsv = generateTeamAnalyticsCsv(teamRes, { clubName: 'Straffan AFC', seasonLabel: '2026/27' });
    assert.match(teamCsv, /^Club,Season,Team,Player,Preferred Role/);
    assert.match(teamCsv, /"U10 ""White"", Squad"/);
    assert.match(teamCsv, /Noah B\./);

    const devRes = computeClubDevOfficerAnalytics({
      teams: TEAMS,
      players: PLAYERS,
      matches: MATCHES,
      lineupsByMatch: LINEUPS,
      seasons: SEASONS,
      activeSeasonId: '2026-27',
      seasonId: '2026-27'
    });
    const clubCsv = generateClubDevOfficerCsv(devRes, { clubName: 'Straffan AFC', seasonLabel: '2026/27' });
    assert.match(clubCsv, /^Club,Season,Age Group,Teams,Registered Players/);
    assert.match(clubCsv, /Straffan AFC,2026\/27,U8,U8 Red/);
    assert.match(clubCsv, /Straffan AFC,2026\/27,U10,U10 Green \| U10 White/);
  });
});
