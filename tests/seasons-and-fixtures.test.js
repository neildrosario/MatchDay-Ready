import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeSeasonId,
  inferSeasonFromDate,
  suggestNextSeason,
  resolveMatchSeasonId,
  getNormalizedClubSeasons,
  normalizeScoreValue,
  countLoggedTeamGoals,
  computeFixtureOutcome,
  resolveFixtureStatus,
  classifyAndSortFixtures,
  computeSeasonSummary,
  formatFixtureDateShort,
  formatFixtureWhatsAppText
} from '../src/engine.js';

describe('Season & Fixture Calendar Engine (src/engine.js)', () => {
  it('infers Aug–Jul football seasons and normalizes season IDs cleanly', () => {
    assert.equal(normalizeSeasonId('2026/27'), '2026-27');
    assert.equal(normalizeSeasonId('2026-2027'), '2026-27');
    assert.equal(normalizeSeasonId('Summer Cup 2026'), 'summer-cup-2026');

    const autumn = inferSeasonFromDate('2026-10-18');
    assert.equal(autumn.seasonId, '2026-27');
    assert.equal(autumn.label, '2026/27');
    assert.equal(autumn.startDate, '2026-08-01');
    assert.equal(autumn.endDate, '2027-06-30');

    const spring = inferSeasonFromDate('2027-03-14');
    assert.equal(spring.seasonId, '2026-27');
    assert.equal(spring.label, '2026/27');

    const next = suggestNextSeason([autumn]);
    assert.equal(next.seasonId, '2027-28');
    assert.equal(next.label, '2027/28');
    assert.equal(next.startDate, '2027-08-01');
  });

  it('normalizes legacy clubs without seasons and resolves match seasonIds accurately', () => {
    const legacy = getNormalizedClubSeasons({ clubId: 'straffan_afc' }, {}, '2026-12-10');
    assert.equal(legacy.seasons.length, 1);
    assert.equal(legacy.activeSeasonId, '2026-27');

    const clubWithSeasons = {
      activeSeasonId: '2026-27',
      seasons: [
        { seasonId: '2025-26', label: '2025/26', startDate: '2025-08-01', endDate: '2026-06-30', archived: true },
        { seasonId: '2026-27', label: '2026/27', startDate: '2026-08-01', endDate: '2027-06-30', archived: false }
      ]
    };
    const { seasons, activeSeasonId } = getNormalizedClubSeasons(clubWithSeasons, {}, '2026-12-10');
    assert.equal(seasons[0].seasonId, '2026-27');
    assert.equal(seasons[1].seasonId, '2025-26');
    assert.equal(activeSeasonId, '2026-27');

    // Explicit seasonId wins
    assert.equal(
      resolveMatchSeasonId({ date: '2026-09-05', seasonId: '2025-26' }, seasons, activeSeasonId),
      '2025-26'
    );
    // Date-range match for legacy match without seasonId
    assert.equal(
      resolveMatchSeasonId({ date: '2026-02-14' }, seasons, activeSeasonId),
      '2025-26'
    );
    assert.equal(
      resolveMatchSeasonId({ date: '2026-11-22' }, seasons, activeSeasonId),
      '2026-27'
    );
  });

  it('classifies upcoming vs results, sorts chronologically, and scopes by team and season', () => {
    const seasons = [
      { seasonId: '2026-27', label: '2026/27', startDate: '2026-08-01', endDate: '2027-06-30', archived: false },
      { seasonId: '2025-26', label: '2025/26', startDate: '2025-08-01', endDate: '2026-06-30', archived: true }
    ];

    const matches = {
      m_past_win: {
        matchId: 'm_past_win',
        teamId: 'u10_white',
        date: '2026-12-05',
        kickoffTime: '10:00',
        opposition: 'Kill Celtic',
        venueType: 'HOME',
        teamScore: 4,
        oppScore: 2,
        seasonId: '2026-27'
      },
      m_past_draw: {
        matchId: 'm_past_draw',
        teamId: 'u10_white',
        date: '2026-11-28',
        kickoffTime: '11:00',
        opposition: 'Maynooth Town',
        venueType: 'AWAY',
        teamScore: 2,
        oppScore: 2,
        seasonId: '2026-27'
      },
      m_upcoming_late: {
        matchId: 'm_upcoming_late',
        teamId: 'u10_white',
        date: '2026-12-19',
        kickoffTime: '11:30',
        opposition: 'Naas AFC',
        venueType: 'AWAY',
        seasonId: '2026-27'
      },
      m_upcoming_soon: {
        matchId: 'm_upcoming_soon',
        teamId: 'u10_white',
        date: '2026-12-12',
        kickoffTime: '09:45',
        opposition: 'Celbridge Town',
        venueType: 'HOME',
        seasonId: '2026-27'
      },
      m_other_team: {
        matchId: 'm_other_team',
        teamId: 'u10_green',
        date: '2026-12-12',
        kickoffTime: '10:30',
        opposition: 'Clane United',
        venueType: 'HOME',
        seasonId: '2026-27'
      },
      m_archived_season: {
        matchId: 'm_archived_season',
        teamId: 'u10_white',
        date: '2026-03-10',
        opposition: 'Leixlip United',
        teamScore: 1,
        oppScore: 3,
        seasonId: '2025-26'
      }
    };

    const classified = classifyAndSortFixtures({
      matches,
      lineupsByMatch: {},
      teamId: 'u10_white',
      seasonId: '2026-27',
      seasons,
      activeSeasonId: '2026-27',
      todayStr: '2026-12-10'
    });

    // Upcoming sorted soonest first
    assert.deepEqual(
      classified.upcoming.map(f => f.matchId),
      ['m_upcoming_soon', 'm_upcoming_late']
    );
    // Results sorted newest first (and archived season excluded)
    assert.deepEqual(
      classified.results.map(f => f.matchId),
      ['m_past_win', 'm_past_draw']
    );

    const summary = computeSeasonSummary(classified.all);
    assert.equal(summary.played, 2);
    assert.equal(summary.wins, 1);
    assert.equal(summary.draws, 1);
    assert.equal(summary.losses, 0);
    assert.equal(summary.goalsFor, 6);
    assert.equal(summary.goalsAgainst, 4);
    assert.equal(summary.goalDiff, 2);
    assert.equal(summary.upcomingCount, 2);
    assert.equal(summary.points, 4);

    // Club-wide (ALL accessible teams) includes u10_green sorted by kickoffTime on same day
    const allTeams = classifyAndSortFixtures({
      matches,
      lineupsByMatch: {},
      teamId: 'ALL',
      accessibleTeamIds: ['u10_white', 'u10_green'],
      seasonId: '2026-27',
      seasons,
      activeSeasonId: '2026-27',
      todayStr: '2026-12-10'
    });
    assert.deepEqual(
      allTeams.upcoming.map(f => f.matchId),
      ['m_upcoming_soon', 'm_other_team', 'm_upcoming_late']
    );
  });

  it('computes outcomes, status, logged goals, and ignores postponed/cancelled in W-D-L', () => {
    assert.equal(normalizeScoreValue(''), null);
    assert.equal(normalizeScoreValue(-1), null);
    assert.equal(normalizeScoreValue('3'), 3);

    assert.equal(computeFixtureOutcome({ teamScore: 3, oppScore: 1 }), 'W');
    assert.equal(computeFixtureOutcome({ teamScore: 2, oppScore: 2 }), 'D');
    assert.equal(computeFixtureOutcome({ teamScore: 0, oppScore: 2 }), 'L');
    assert.equal(computeFixtureOutcome({ teamScore: 3, oppScore: 1, fixtureStatus: 'cancelled' }), null);

    assert.equal(resolveFixtureStatus({ teamScore: 2, oppScore: 1 }), 'completed');
    assert.equal(resolveFixtureStatus({ fixtureStatus: 'postponed', teamScore: 0, oppScore: 0 }), 'postponed');

    const lineupsByMatch = {
      m1: {
        1: { events: [{ type: 'GOAL', player: 'Liam' }, { type: 'SAVE', player: 'Noah' }] },
        3: { events: [{ type: 'GOAL', player: 'Oscar' }, { type: 'GOAL', player: 'Liam' }] }
      }
    };
    assert.equal(countLoggedTeamGoals('m1', lineupsByMatch), 3);

    const summary = computeSeasonSummary([
      { isUpcoming: false, status: 'cancelled', teamScore: 2, oppScore: 0 },
      { isUpcoming: false, status: 'postponed', teamScore: null, oppScore: null },
      { isUpcoming: false, status: 'completed', teamScore: 1, oppScore: 2 }
    ]);
    assert.equal(summary.played, 1);
    assert.equal(summary.losses, 1);
    assert.equal(summary.wins, 0);
  });

  it('formats short dates and WhatsApp fixture announcements cleanly', () => {
    assert.equal(formatFixtureDateShort('2026-12-12'), 'Sat 12 Dec');

    const msg = formatFixtureWhatsAppText({
      clubName: 'Straffan AFC',
      teamName: 'U10 White',
      seasonLabel: '2026/27',
      fixtures: [
        {
          teamId: 'u10_white',
          date: '2026-12-12',
          kickoffTime: '10:30',
          venueType: 'HOME',
          opposition: 'Kill Celtic',
          competition: 'League',
          venue: 'Straffan Main Pitch 1',
          status: 'scheduled'
        },
        {
          teamId: 'u10_white',
          date: '2026-12-19',
          kickoffTime: '11:00',
          venueType: 'AWAY',
          opposition: 'Maynooth Town',
          competition: 'Cup',
          venue: '',
          status: 'postponed'
        }
      ]
    });

    assert.match(msg, /Straffan AFC — U10 White Fixtures \(2026\/27\)/);
    assert.match(msg, /Sat 12 Dec @ 10:30/);
    assert.match(msg, /🏠 Home vs \*Kill Celtic\* \(League\) — 📍 Straffan Main Pitch 1/);
    assert.match(msg, /✈️ Away vs \*Maynooth Town\* \(Cup\) ⚠️ POSTPONED/);
  });
});
