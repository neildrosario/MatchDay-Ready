import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createTimedSwap,
  formatSubMinute,
  getEffectiveSwapMinute,
  getNormalizedPeriodSwaps,
  getSlotSubPlanAnnotations,
  computePeriodMinutesTimeline,
  computePlayerStats,
  markSwapsCompletedAsPlanned,
  computeStaggeredSubMinutes,
  generateFairPeriodLineups,
  getPositionsForFormatAndShape
} from '../src/engine.js';

function createDeterministicRng(seed = 21) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

describe('Milestone 21: Timed In-Period Substitutions, Timeline Stats & Auto-Staggered Halves (src/engine.js)', () => {
  it('formats minutes cleanly and builds structured timed swaps with within-period clamping', () => {
    assert.equal(formatSubMinute(15), "15'");
    assert.equal(formatSubMinute(12.5), "12.5'");
    assert.equal(formatSubMinute(0), '');

    const sw = createTimedSwap({
      id: 'sub_1',
      kind: 'SUB',
      posId: 'CM',
      outPlayer: 'Sam',
      inPlayer: 'Leo',
      minute: 15,
      status: 'planned',
      periodMins: 30
    });

    assert.equal(sw.minute, 15);
    assert.equal(sw.status, 'planned');
    assert.equal(sw.actualMinute, null);
    assert.equal(sw.time, "15'");
    assert.ok(sw.text.includes('Leo ON for Sam at CM'));
    assert.equal(getEffectiveSwapMinute(sw, 30), 15);

    // Live override via actualMinute takes precedence in stats
    const liveDone = createTimedSwap({
      id: 'sub_2',
      kind: 'SUB',
      posId: 'CM',
      outPlayer: 'Sam',
      inPlayer: 'Leo',
      minute: 15,
      actualMinute: 17,
      status: 'done',
      periodMins: 30
    });
    assert.equal(getEffectiveSwapMinute(liveDone, 30), 17);
  });

  it('tracks exact minutes for U10 7v7 2-half staggered subs (e.g. 15m and 20m swaps)', () => {
    const matchId = 'u10_white_2026-12-14';
    const matchesMap = {
      [matchId]: {
        matchId,
        formation: '7v7',
        tacticalShape: 'GK-2-3-1',
        periodCount: 2,
        qtrMins: 30
      }
    };

    const h1Sub1 = createTimedSwap({
      id: 'h1_s1',
      posId: 'CM',
      outPlayer: 'Sam',
      inPlayer: 'Leo',
      minute: 15,
      status: 'planned',
      periodMins: 30
    });
    const h1Sub2 = createTimedSwap({
      id: 'h1_s2',
      posId: 'RM',
      outPlayer: 'Noah',
      inPlayer: 'Max',
      minute: 20,
      status: 'planned',
      periodMins: 30
    });
    // Live sub confirmed 2 mins late (at 17' instead of 15') in H2
    const h2Sub1 = createTimedSwap({
      id: 'h2_s1',
      posId: 'ATT',
      outPlayer: 'Oscar',
      inPlayer: 'Sam',
      minute: 15,
      actualMinute: 17,
      status: 'done',
      periodMins: 30
    });

    const lineupsByMatch = {
      [matchId]: {
        1: {
          quarter: 1,
          tacticalShape: 'GK-2-3-1',
          lineup: {
            GK: 'Liam',
            LD: 'Jack',
            RD: 'Harry',
            LM: 'Ben',
            CM: 'Sam',
            RM: 'Noah',
            ATT: 'Oscar'
          },
          swaps: [h1Sub2, h1Sub1], // intentionally unsorted to test chronological sorting
          events: []
        },
        2: {
          quarter: 2,
          tacticalShape: 'GK-2-3-1',
          lineup: {
            GK: 'Liam',
            LD: 'Jack',
            RD: 'Harry',
            LM: 'Leo',
            CM: 'Max',
            RM: 'Noah',
            ATT: 'Oscar'
          },
          swaps: [h2Sub1],
          events: []
        }
      }
    };

    const stats = computePlayerStats({
      roster: ['Liam', 'Jack', 'Harry', 'Ben', 'Sam', 'Noah', 'Oscar', 'Leo', 'Max'],
      matchIds: [matchId],
      matchesMap,
      lineupsByMatch
    });

    // H1: Sam plays 15m MID; H2: Sam enters at actualMinute 17' at ATT -> 13m ATT => 28m total
    assert.equal(stats.Sam.MID, 15);
    assert.equal(stats.Sam.ATT, 13);
    assert.equal(stats.Sam.TOTAL, 28);

    // H1: Leo enters at 15' (15m MID); H2: Leo starts full 30m (LM = MID) => 45m MID
    assert.equal(stats.Leo.MID, 45);
    assert.equal(stats.Leo.TOTAL, 45);

    // H1: Noah plays 20m MID (subbed off at 20'); H2: Noah plays 30m MID => 50m MID
    assert.equal(stats.Noah.MID, 50);

    // H1: Max enters at 20' (10m MID); H2: Max plays 30m MID => 40m MID
    assert.equal(stats.Max.MID, 40);

    // H1: Oscar plays 30m ATT; H2: Oscar leaves at 17' (17m ATT) => 47m ATT
    assert.equal(stats.Oscar.ATT, 47);

    // Full-match starters untouched by subs
    assert.equal(stats.Liam.GK, 60);
    assert.equal(stats.Jack.DEF, 60);
  });

  it('handles chained subs in one position, player re-entry in another slot, and on-pitch position swaps', () => {
    const activePositions = getPositionsForFormatAndShape('7v7', 'GK-2-3-1');
    const lineup = {
      GK: 'Liam',
      LD: 'Jack',
      RD: 'Harry',
      LM: 'Ben',
      CM: 'Sam',
      RM: 'Noah',
      ATT: 'Oscar'
    };

    const swaps = [
      // At 10': Leo replaces Sam at CM
      createTimedSwap({ posId: 'CM', outPlayer: 'Sam', inPlayer: 'Leo', minute: 10, periodMins: 30 }),
      // At 20': Max replaces Leo at CM (chained sub at CM!)
      createTimedSwap({ posId: 'CM', outPlayer: 'Leo', inPlayer: 'Max', minute: 20, periodMins: 30 }),
      // At 20': Sam re-enters at ATT for Oscar
      createTimedSwap({ posId: 'ATT', outPlayer: 'Oscar', inPlayer: 'Sam', minute: 20, periodMins: 30 }),
      // At 15': Jack (LD/DEF) and Ben (LM/MID) swap positions on pitch
      createTimedSwap({
        kind: 'POS_SWAP',
        posId: 'LD',
        posBId: 'LM',
        outPlayer: 'Jack',
        inPlayer: 'Ben',
        minute: 15,
        periodMins: 30
      })
    ];

    const { minutesByPlayer, finishingLineup } = computePeriodMinutesTimeline({
      lineup,
      swaps,
      activePositions,
      periodMins: 30
    });

    // Sam: 10m CM (MID) + 10m ATT (ATT) = 20m total
    assert.equal(minutesByPlayer.Sam.MID, 10);
    assert.equal(minutesByPlayer.Sam.ATT, 10);
    assert.equal(minutesByPlayer.Sam.TOTAL, 20);

    // Leo: 10' -> 20' = 10m MID
    assert.equal(minutesByPlayer.Leo.MID, 10);

    // Max: 20' -> 30' = 10m MID
    assert.equal(minutesByPlayer.Max.MID, 10);

    // Oscar: 0' -> 20' = 20m ATT
    assert.equal(minutesByPlayer.Oscar.ATT, 20);

    // Jack & Ben swapped at 15' between DEF and MID
    assert.equal(minutesByPlayer.Jack.DEF, 15);
    assert.equal(minutesByPlayer.Jack.MID, 15);
    assert.equal(minutesByPlayer.Ben.MID, 15);
    assert.equal(minutesByPlayer.Ben.DEF, 15);

    assert.equal(finishingLineup.CM, 'Max');
    assert.equal(finishingLineup.ATT, 'Sam');
    assert.equal(finishingLineup.LD, 'Ben');
    assert.equal(finishingLineup.LM, 'Jack');
  });

  it('builds bracketed tactics-board annotations and marks all planned subs completed as planned', () => {
    const sw1 = createTimedSwap({
      id: 's1',
      posId: 'CM',
      outPlayer: 'Sam',
      inPlayer: 'Leo',
      minute: 10,
      status: 'planned',
      periodMins: 30
    });
    const sw2 = createTimedSwap({
      id: 's2',
      posId: 'CM',
      outPlayer: 'Leo',
      inPlayer: 'Max',
      minute: 20,
      status: 'planned',
      periodMins: 30
    });
    const sw3 = createTimedSwap({
      id: 's3',
      posId: 'RM',
      outPlayer: 'Noah',
      inPlayer: 'Finn',
      minute: 15,
      actualMinute: 16,
      status: 'done',
      periodMins: 30
    });

    const before = getSlotSubPlanAnnotations([sw2, sw1, sw3], 30);
    assert.equal(before.bracketTextByPosId.CM, "(Leo 10' → Max 20')");
    assert.equal(before.bracketTextByPosId.RM, "(✓ Finn 16')");
    assert.equal(before.byIncomingPlayer.Leo[0].posId, 'CM');
    assert.equal(before.byIncomingPlayer.Finn[0].status, 'done');

    // "Subs Completed as Planned" confirms s1 & s2 without changing s3's live 16' minute
    const { swaps: confirmed, changedCount } = markSwapsCompletedAsPlanned([sw1, sw2, sw3], 30);
    assert.equal(changedCount, 2);
    const normConfirmed = getNormalizedPeriodSwaps(confirmed, 30);
    assert.ok(normConfirmed.every(s => s.status === 'done'));
    assert.equal(normConfirmed.find(s => s.id === 's1').actualMinute, 10);
    assert.equal(normConfirmed.find(s => s.id === 's2').actualMinute, 20);
    assert.equal(normConfirmed.find(s => s.id === 's3').actualMinute, 16);

    const after = getSlotSubPlanAnnotations(confirmed, 30);
    assert.equal(after.bracketTextByPosId.CM, "(✓ Leo 10' → ✓ Max 20')");
  });

  it('auto-plans staggered in-half subs for U10 7v7 2-half matches to balance playing time fairly', () => {
    const minutesCheck = computeStaggeredSubMinutes(30, 2);
    assert.deepEqual(minutesCheck, [10, 20]);

    const players = [
      'Keeper1',
      'Sam',
      'Leo',
      'Max',
      'Noah',
      'Jack',
      'Harry',
      'Oscar',
      'Finn'
    ];
    const preferredMap = {
      Keeper1: 'GK',
      Sam: 'DEF',
      Leo: 'DEF',
      Max: 'MID',
      Noah: 'MID',
      Jack: 'MID',
      Harry: 'ATT',
      Oscar: 'ANY',
      Finn: 'ANY'
    };

    const { lineupsByPeriod, skippedPeriods } = generateFairPeriodLineups({
      playerNames: players,
      preferredMap,
      periods: [1, 2],
      format: '7v7',
      defaultShape: 'GK-2-3-1',
      planInPeriodSubs: true,
      periodMins: 30,
      rng: createDeterministicRng(21)
    });

    assert.deepEqual(skippedPeriods, []);
    assert.ok(lineupsByPeriod[1].swaps.length >= 2, 'Half 1 should have staggered planned subs');
    assert.ok(lineupsByPeriod[2].swaps.length >= 2, 'Half 2 should have staggered planned subs');
    assert.equal(lineupsByPeriod[1].lineup.GK, 'Keeper1', 'Specialist GK preserved in H1');
    assert.equal(lineupsByPeriod[2].lineup.GK, 'Keeper1', 'Specialist GK preserved in H2');

    // Verify all planned subs are strictly within (0, 30) and sorted
    for (const q of [1, 2]) {
      const swaps = lineupsByPeriod[q].swaps;
      swaps.forEach(s => {
        assert.ok(s.minute > 0 && s.minute < 30, `Sub minute ${s.minute} must be within half`);
        assert.equal(s.status, 'planned');
      });
    }

    // Compute exact total match minutes across both halves
    const matchId = 'u10_auto_2h';
    const stats = computePlayerStats({
      roster: players,
      matchIds: [matchId],
      matchesMap: {
        [matchId]: {
          matchId,
          formation: '7v7',
          tacticalShape: 'GK-2-3-1',
          periodCount: 2,
          qtrMins: 30
        }
      },
      lineupsByMatch: { [matchId]: lineupsByPeriod }
    });

    const outfieldMins = players.filter(p => p !== 'Keeper1').map(p => stats[p].TOTAL);
    const minOutfield = Math.min(...outfieldMins);
    const maxOutfield = Math.max(...outfieldMins);
    const spread = maxOutfield - minOutfield;

    // Without in-half subs, spread would be 30 mins (60m vs 30m). With staggered subs, spread should be <= 10 mins!
    assert.ok(
      spread <= 10,
      `Expected balanced outfield minutes (spread <= 10m), got spread=${spread}m (${JSON.stringify(
        Object.fromEntries(players.map(p => [p, stats[p].TOTAL]))
      )})`
    );
    assert.ok(minOutfield >= 35, `Every outfield player should play >= 35m in a 60m match, got ${minOutfield}m`);
  });
});
