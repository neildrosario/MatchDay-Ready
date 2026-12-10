import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  RSVP_STATUSES,
  generateRsvpToken,
  normalizeRsvpStatus,
  summarizeRsvpResponses,
  mergeRsvpIntoUnavailableList,
  mergeRsvpIntoSplitterAssignments,
  formatRsvpWhatsAppInvite
} from '../src/engine.js';

describe('Matchday Parent RSVP / Availability Check-In Engine (src/engine.js)', () => {
  const SAMPLE_RSVP = {
    token: 'rsvp_abc12345678901',
    clubName: 'Straffan AFC',
    scope: 'ageGroup',
    ageGroup: 'U10',
    teamName: 'U10 Squads',
    date: '2026-12-12',
    kickoffTime: '10:30',
    venueType: 'HOME',
    venue: 'Straffan Main Pitch 1',
    opposition: 'Kill Celtic',
    active: true,
    players: [
      { playerId: 'p1', name: 'Liam O.' },
      { playerId: 'p2', name: 'Noah B.' },
      { playerId: 'p3', name: 'Oscar D.' },
      { playerId: 'p4', name: 'Sam R.' },
      { playerId: 'p5', name: 'Finn G.' }
    ],
    responses: {
      p1: { status: 'IN', note: 'Ready!', parentName: 'Sarah' },
      p2: { status: 'OUT', note: 'Away on holiday', parentName: 'John' },
      p3: { status: 'MAYBE', note: 'Checking sore ankle', parentName: 'Mary' },
      p4: { status: 'IN', note: '', parentName: '' }
    }
  };

  it('generates safe capability tokens and normalizes RSVP statuses', () => {
    assert.deepEqual(RSVP_STATUSES, ['IN', 'OUT', 'MAYBE']);
    const tok = generateRsvpToken(() => 0.25);
    assert.match(tok, /^rsvp_[a-z0-9]{14}$/);

    assert.equal(normalizeRsvpStatus('in'), 'IN');
    assert.equal(normalizeRsvpStatus(' Out '), 'OUT');
    assert.equal(normalizeRsvpStatus('maybe'), 'MAYBE');
    assert.equal(normalizeRsvpStatus('unknown'), null);
  });

  it('summarizes IN / OUT / MAYBE / Pending counts and response rate accurately', () => {
    const sum = summarizeRsvpResponses(SAMPLE_RSVP);
    assert.equal(sum.total, 5);
    assert.equal(sum.respondedCount, 4);
    assert.equal(sum.responseRatePct, 80);
    assert.equal(sum.inCount, 2);
    assert.equal(sum.outCount, 1);
    assert.equal(sum.maybeCount, 1);
    assert.equal(sum.pendingCount, 1);
    assert.equal(sum.outPlayers[0].name, 'Noah B.');
    assert.equal(sum.outPlayers[0].note, 'Away on holiday');
    assert.equal(sum.pendingPlayers[0].name, 'Finn G.');
  });

  it('merges RSVP responses cleanly into Pitch unavailablePlayers list', () => {
    // Liam was previously marked unavailable manually, Finn is unavailable manually (pending RSVP)
    const mergedDefault = mergeRsvpIntoUnavailableList({
      currentUnavailable: ['Liam O.', 'Finn G.'],
      rsvpDoc: SAMPLE_RSVP,
      treatMaybeAsUnavailable: false
    });
    // Liam is IN -> removed; Noah is OUT -> added; Finn is pending -> preserved; Oscar is MAYBE -> stays available
    assert.deepEqual(mergedDefault.sort(), ['Finn G.', 'Noah B.']);

    const mergedStrict = mergeRsvpIntoUnavailableList({
      currentUnavailable: ['Liam O.'],
      rsvpDoc: SAMPLE_RSVP,
      treatMaybeAsUnavailable: true
    });
    // Both Noah (OUT) and Oscar (MAYBE) are marked unavailable
    assert.deepEqual(mergedStrict.sort(), ['Noah B.', 'Oscar D.']);
  });

  it('merges RSVP responses directly into Squad Splitter assignments', () => {
    const teams = [
      { teamId: 'u10_white', name: 'U10 White' },
      { teamId: 'u10_green', name: 'U10 Green' }
    ];
    const players = [
      { playerId: 'p1', primaryTeamId: 'u10_white' },
      { playerId: 'p2', primaryTeamId: 'u10_white' },
      { playerId: 'p3', primaryTeamId: 'u10_green' },
      { playerId: 'p4', primaryTeamId: 'u10_green' },
      { playerId: 'p5', primaryTeamId: 'u10_white' }
    ];
    const currentAssignments = {
      p1: 'OFF', // Replied IN -> should be restored to u10_white
      p2: 'u10_white', // Replied OUT -> should become OFF
      p3: 'u10_green', // Replied MAYBE
      p4: 'u10_green', // Replied IN -> stays u10_green
      p5: 'u10_white' // Pending -> stays u10_white
    };

    const nextDefault = mergeRsvpIntoSplitterAssignments({
      currentAssignments,
      rsvpDoc: SAMPLE_RSVP,
      players,
      teams,
      treatMaybeAsOff: false
    });
    assert.equal(nextDefault.p1, 'u10_white');
    assert.equal(nextDefault.p2, 'OFF');
    assert.equal(nextDefault.p3, 'u10_green');
    assert.equal(nextDefault.p4, 'u10_green');
    assert.equal(nextDefault.p5, 'u10_white');

    const nextStrict = mergeRsvpIntoSplitterAssignments({
      currentAssignments,
      rsvpDoc: SAMPLE_RSVP,
      players,
      teams,
      treatMaybeAsOff: true
    });
    assert.equal(nextStrict.p3, 'OFF');
  });

  it('formats a clean WhatsApp Parent RSVP check-in message with link', () => {
    const msg = formatRsvpWhatsAppInvite({
      rsvpDoc: SAMPLE_RSVP,
      rsvpUrl: 'https://matchday-ready.web.app/?rsvp=rsvp_abc12345678901'
    });
    assert.match(msg, /Straffan AFC \(U10 Squads\) — Matchday Availability Check-In/);
    assert.match(msg, /Sat 12 Dec @ 10:30 vs \*Kill Celtic\*/);
    assert.match(msg, /🏠 Home — 📍 Straffan Main Pitch 1/);
    assert.match(msg, /https:\/\/matchday-ready\.web\.app\/\?rsvp=rsvp_abc12345678901/);
  });
});
