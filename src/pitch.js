import {
  FORMAT_SIZES,
  getDefaultShapeForFormat,
  getAvailableShapesForFormat,
  getPositionsForFormatAndShape,
  getMatchPeriods,
  getPeriodShortLabel,
  getPeriodLongLabel,
  getPeriodUnitLabel,
  appState,
  getActiveUserProfile,
  getSelectedTeam,
  getTeamPlayers,
  getPlayerDisplayName,
  getCurrentMatchDoc,
  getQuarterLineupDoc,
  getHistoricalSeasonFairnessSeed,
  getSharedPlayerConflicts,
  getClubSeasonsState,
  resolveMatchSeasonId,
  countLoggedTeamGoals,
  normalizeScoreValue,
  computeFixtureOutcome,
  getRsvpForContext,
  summarizeRsvpResponses,
  applyRsvpToCurrentMatchUnavailable,
  selectTeam,
  selectDate,
  saveMatchMetadata,
  saveQuarterLineup
} from './db.js';
import {
  remapLineupToNewPositions,
  generateFairPeriodLineups,
  computePlayerStats,
  createTimedSwap,
  getNormalizedPeriodSwaps,
  getSlotSubPlanAnnotations,
  getEffectiveSwapMinute,
  formatSubMinute,
  markSwapsCompletedAsPlanned
} from './engine.js';
import { canEditTeam, isClubAdmin } from './permissions.js';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function canEditCurrentTeam() {
  if (appState.mode === 'local' && !appState.userProfile) return true;
  return canEditTeam(getActiveUserProfile(), getSelectedTeam(), appState.allClubTeams);
}

// Milestone 21: 1-Tap Quick Bench Sub State (for fast live / injury subs & planning)
let quickBenchPlayer = '';
let quickBenchMinute = null;
let quickBenchMode = 'planned'; // 'live' | 'planned'
let autoPlanCheckboxTouchedByUser = false;
let lastAutoPlanSyncedPeriodCount = null;

function getLiveTimerInfo() {
  if (typeof window.getCurrentMatchTimerSnapshot === 'function') {
    return window.getCurrentMatchTimerSnapshot();
  }
  return { running: false, elapsedMs: 0, minute: null };
}

function getDefaultSubMinuteForPeriod(periodMins, existingSwaps = []) {
  const dur = Math.max(2, parseFloat(periodMins) || 12);
  const live = getLiveTimerInfo();
  if (live && (live.running || live.elapsedMs > 0) && live.minute !== null) {
    const clampedLive = Math.min(Math.max(1, Math.round(live.minute)), Math.max(1, dur - 1));
    return clampedLive;
  }
  const normalized = getNormalizedPeriodSwaps(existingSwaps, dur);
  const usedMins = new Set(normalized.map(s => Math.round(getEffectiveSwapMinute(s, dur))));
  const half = dur >= 10 ? Math.round(dur / 2) : Math.round((dur / 2) * 2) / 2;
  if (!usedMins.has(Math.round(half))) return half;
  // Stagger cleanly if midpoint is already used
  const candidates = [
    Math.round(dur / 3),
    Math.round((dur * 2) / 3),
    Math.round(dur / 4),
    Math.round((dur * 3) / 4),
    Math.round(half + 5),
    Math.round(half - 5)
  ].filter(m => m >= 1 && m < dur);
  for (const c of candidates) {
    if (!usedMins.has(c)) return c;
  }
  return half;
}

function buildMinutePresetList(periodMins) {
  const dur = Math.max(2, parseFloat(periodMins) || 12);
  const live = getLiveTimerInfo();
  const presets = [];
  if (live && (live.running || live.elapsedMs > 0) && live.minute !== null) {
    const liveMin = Math.min(Math.max(1, Math.round(live.minute)), Math.max(1, dur - 1));
    presets.push({ label: `⏱️ Live ${liveMin}'`, value: liveMin, isLive: true });
  }
  const rawSet = new Set();
  const addClean = val => {
    const v = dur >= 10 ? Math.round(val) : Math.round(val * 2) / 2;
    if (v >= 1 && v < dur) rawSet.add(v);
  };
  if (dur >= 18) {
    addClean(dur / 3);
    addClean(dur / 2);
    addClean((dur * 2) / 3);
    [5, 10, 15, 20, 25].forEach(m => {
      if (m < dur - 1) addClean(m);
    });
  } else {
    addClean(dur / 2);
    addClean(dur / 3);
    addClean((dur * 2) / 3);
  }
  const sorted = Array.from(rawSet).sort((a, b) => a - b).slice(0, 5);
  sorted.forEach(v => {
    presets.push({ label: formatSubMinute(v), value: v, isLive: false });
  });
  return presets;
}

function syncAutoPlanSubsDefault(periodCount) {
  const cb = document.getElementById('autoPlanSubsCheckbox');
  if (!cb) return;
  if (!cb.dataset.m21Bound) {
    cb.dataset.m21Bound = 'true';
    cb.addEventListener('change', () => {
      autoPlanCheckboxTouchedByUser = true;
    });
  }
  if (!autoPlanCheckboxTouchedByUser && lastAutoPlanSyncedPeriodCount !== periodCount) {
    cb.checked = periodCount === 2;
    lastAutoPlanSyncedPeriodCount = periodCount;
  }
}

const ROLE_BADGE_TEXT = {
  GK: '🧤GK',
  DEF: '🛡️DEF',
  MID: '⚙️MID',
  ATT: '⚡ATT'
};

export function getActivePositions(quarter = appState.currentQuarter) {
  const match = getCurrentMatchDoc();
  const qDoc = getQuarterLineupDoc(quarter);
  return getPositionsForFormatAndShape(match.formation || '7v7', qDoc.tacticalShape);
}

export function getTeamSize() {
  const match = getCurrentMatchDoc();
  return FORMAT_SIZES[match.formation || '7v7'] || 7;
}

export function renderHeaderAndMatchBar() {
  // Team selector dropdown (strictly scoped to accessible teams for non-admins & Lead View)
  const teamSelect = document.getElementById('teamSelector');
  if (teamSelect) {
    const activeProfile = getActiveUserProfile();
    const isUnassignedCoach =
      Boolean(activeProfile) &&
      !isClubAdmin(activeProfile) &&
      appState.teams.length === 0;
    if (isUnassignedCoach) {
      teamSelect.disabled = true;
      teamSelect.innerHTML = `<option value="">🔒 No team assigned yet</option>`;
    } else {
      teamSelect.disabled = false;
      const teams = appState.teams.length > 0 ? appState.teams : appState.allClubTeams;
      teamSelect.innerHTML = teams
        .map(t => {
          const selected = t.teamId === appState.selectedTeamId ? 'selected' : '';
          return `<option value="${t.teamId}" ${selected}>🛡️ ${t.name} (${t.ageGroup})</option>`;
        })
        .join('');
    }
  }

  const clubBadge = document.getElementById('clubTitleBadge');
  if (clubBadge && appState.club) {
    clubBadge.innerText = appState.club.shortName || appState.club.name || 'Club';
  }

  const match = getCurrentMatchDoc();
  const periods = getMatchPeriods(match);
  const periodCount = periods.length;

  // Clamp currentQuarter if switching from 4 Quarters -> 2 Halves
  if (appState.currentQuarter > periodCount) {
    appState.currentQuarter = 1;
  }

  const qDoc = getQuarterLineupDoc(appState.currentQuarter);

  const qtrInput = document.getElementById('qtrMins');
  if (qtrInput && document.activeElement !== qtrInput) {
    qtrInput.value = match.qtrMins ?? 12;
  }

  const unitEl = document.getElementById('periodUnitLabel');
  if (unitEl) {
    unitEl.innerText = getPeriodUnitLabel(periodCount);
  }

  syncAutoPlanSubsDefault(periodCount);

  const periodSelect = document.getElementById('periodCountSelect');
  if (periodSelect) {
    periodSelect.value = String(periodCount);
  }

  const copyPrevBtn = document.getElementById('copyPrevQtrBtn');
  if (copyPrevBtn) {
    const unitWord = periodCount === 2 ? 'Half' : periodCount === 3 ? 'Third' : 'Qtr';
    copyPrevBtn.innerText = `Copy Prev ${unitWord}`;
  }

  const fmtSelect = document.getElementById('formationSelect');
  if (fmtSelect) {
    fmtSelect.value = match.formation || '7v7';
  }

  const curShort = getPeriodShortLabel(appState.currentQuarter, periodCount);
  const firstShort = getPeriodShortLabel(1, periodCount);
  const lastShort = getPeriodShortLabel(periodCount, periodCount);

  // Tactical Shape selector for the active period
  const shapeSelect = document.getElementById('tacticalShapeSelect');
  const shapeQuarterLabel = document.getElementById('tacticalShapeQuarterLabel');
  const applyBtn = document.getElementById('applyShapeAllBtn');
  if (shapeQuarterLabel) {
    shapeQuarterLabel.innerText = `${curShort} Formation:`;
  }
  if (applyBtn) {
    applyBtn.innerText = `Apply ${firstShort}–${lastShort}`;
  }
  if (shapeSelect) {
    const shapes = getAvailableShapesForFormat(match.formation || '7v7');
    shapeSelect.innerHTML = shapes
      .map(sh => {
        const selected = sh === qDoc.tacticalShape ? 'selected' : '';
        return `<option value="${sh}" ${selected}>📐 ${sh}</option>`;
      })
      .join('');
  }

  // Render dynamic Period Tabs (2 Halves H1-H2, 3 Thirds T1-T3, or 4 Quarters Q1-Q4)
  const tabsGrid = document.getElementById('periodTabsGrid');
  if (tabsGrid) {
    const colsClass =
      periodCount === 2 ? 'grid-cols-2' : periodCount === 3 ? 'grid-cols-3' : 'grid-cols-4';
    tabsGrid.className = `grid ${colsClass} gap-1.5 mb-1.5`;
    tabsGrid.innerHTML = periods
      .map(pNum => {
        const pLineup = getQuarterLineupDoc(pNum);
        const isCurrent = pNum === appState.currentQuarter;
        const label = getPeriodShortLabel(pNum, periodCount);
        const btnClass = isCurrent
          ? 'q-btn py-1 px-1 rounded font-bold bg-emerald-600 text-white text-[11px] shadow flex flex-col items-center leading-tight'
          : 'q-btn py-1 px-1 rounded font-bold bg-slate-800 text-slate-300 text-[11px] flex flex-col items-center leading-tight';
        return `<button onclick="setQuarter(${pNum})" id="qbtn-${pNum}" data-active="${
          isCurrent ? 'true' : 'false'
        }" class="${btnClass}">
          <span>${label}</span>
          <span class="text-[8.5px] font-normal leading-tight ${
            isCurrent ? 'text-emerald-100' : 'text-slate-400'
          }">${pLineup.tacticalShape}</span>
        </button>`;
      })
      .join('');
  }

  const dateInput = document.getElementById('matchDate');
  if (dateInput && dateInput.value !== appState.selectedDate) {
    dateInput.value = appState.selectedDate;
  }

  const oppInput = document.getElementById('oppositionInput');
  if (oppInput && document.activeElement !== oppInput) {
    oppInput.value = match.opposition || '';
  }

  const venueTypeSelect = document.getElementById('matchVenueTypeSelect');
  if (venueTypeSelect && document.activeElement !== venueTypeSelect) {
    venueTypeSelect.value = match.venueType || 'HOME';
  }

  const kickoffInput = document.getElementById('matchKickoffInput');
  if (kickoffInput && document.activeElement !== kickoffInput) {
    kickoffInput.value = match.kickoffTime || '';
  }

  const venueInput = document.getElementById('matchVenueInput');
  if (venueInput && document.activeElement !== venueInput) {
    venueInput.value = match.venue || '';
  }

  const compSelect = document.getElementById('matchCompetitionSelect');
  if (compSelect && document.activeElement !== compSelect) {
    compSelect.value = match.competition || 'League';
  }

  const teamScoreInput = document.getElementById('matchTeamScoreInput');
  if (teamScoreInput && document.activeElement !== teamScoreInput) {
    teamScoreInput.value =
      match.teamScore !== null && match.teamScore !== undefined ? String(match.teamScore) : '';
  }

  const oppScoreInput = document.getElementById('matchOppScoreInput');
  if (oppScoreInput && document.activeElement !== oppScoreInput) {
    oppScoreInput.value =
      match.oppScore !== null && match.oppScore !== undefined ? String(match.oppScore) : '';
  }

  const loggedGoals = countLoggedTeamGoals(match.matchId, appState.lineupsByMatch);
  const syncGoalsBtn = document.getElementById('matchSyncGoalsBtn');
  if (syncGoalsBtn) {
    syncGoalsBtn.classList.toggle('hidden', loggedGoals <= 0 || !canEditCurrentTeam());
    syncGoalsBtn.innerText = `⚡ Use ${loggedGoals}⚽`;
  }

  const summaryTextEl = document.getElementById('matchDetailsSummaryText');
  if (summaryTextEl) {
    const dateLabel = appState.selectedDate || 'Match Date';
    const koPart = match.kickoffTime ? ` ${match.kickoffTime}` : '';
    const venueIcon =
      match.venueType === 'AWAY' ? '✈️' : match.venueType === 'NEUTRAL' ? '⚖️' : '🏠';
    const oppClean = (match.opposition || '').trim();
    const hasScore =
      normalizeScoreValue(match.teamScore) !== null &&
      normalizeScoreValue(match.oppScore) !== null;
    const scorePart = hasScore ? ` · ${match.teamScore}–${match.oppScore}` : '';
    summaryTextEl.innerText = oppClean
      ? `${dateLabel}${koPart} · ${venueIcon} vs ${oppClean}${scorePart}`
      : `${dateLabel}${koPart} · Match Details${scorePart}`;
  }

  // Enforce Read-Only Viewer controls on Match Header & Pitch Toolbars (Milestone 13)
  const editable = canEditCurrentTeam();
  [
    'periodCountSelect',
    'qtrMins',
    'formationSelect',
    'oppositionInput',
    'matchVenueTypeSelect',
    'matchKickoffInput',
    'matchVenueInput',
    'matchCompetitionSelect',
    'matchTeamScoreInput',
    'matchOppScoreInput',
    'tacticalShapeSelect',
    'applyShapeAllBtn'
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.disabled = !editable;
      el.classList.toggle('opacity-60', !editable);
      el.classList.toggle('cursor-not-allowed', !editable);
    }
  });

  ['pitchActionToolbar', 'copyPrevQtrBtn', 'resetSwapsBtn', 'addEventInlineBtn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', !editable);
  });

  updateMatchHistoryDropdown();
}

export function updateMatchHistoryDropdown() {
  const select = document.getElementById('matchHistorySelect');
  if (!select) return;

  const { seasons, activeSeasonId, selectedSeasonId } = getClubSeasonsState();
  const savedMatches = Object.values(appState.matchesByTeam || {})
    .filter(m => {
      if (!selectedSeasonId || selectedSeasonId === 'ALL') return true;
      return resolveMatchSeasonId(m, seasons, activeSeasonId) === selectedSeasonId;
    })
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  let html = '<option value="">-- Jump to Saved Match --</option>';
  savedMatches.forEach(m => {
    const opp = m.opposition ? ` vs ${m.opposition}` : '';
    const vTag = m.venueType === 'AWAY' ? ' (A)' : m.venueType === 'NEUTRAL' ? ' (N)' : '';
    const outcome = computeFixtureOutcome(m);
    const scoreTag =
      m.teamScore !== null && m.teamScore !== undefined && m.oppScore !== null && m.oppScore !== undefined
        ? ` [${m.teamScore}-${m.oppScore}${outcome ? ' ' + outcome : ''}]`
        : '';
    const selected = m.date === appState.selectedDate ? 'selected' : '';
    html += `<option value="${m.date}" ${selected}>📅 ${m.date}${opp}${vTag}${scoreTag}</option>`;
  });
  select.innerHTML = html;
}

export function setQuarter(q) {
  appState.currentQuarter = q;
  quickBenchPlayer = '';
  renderPitch();
  if (typeof window.renderMatchTimer === 'function') {
    window.renderMatchTimer();
  }
}

export async function onTeamSelectChange(teamId) {
  await selectTeam(teamId);
}

export function onDateInputChange(dateStr) {
  selectDate(dateStr);
}

export async function onConfigQtrMinsChange(val) {
  if (!canEditCurrentTeam()) return;
  const qtrMins = parseFloat(val) || 12;
  await saveMatchMetadata({ qtrMins });
}

export async function onPeriodCountChange(val) {
  if (!canEditCurrentTeam()) return;
  const periodCount = Number(val) || 4;
  if (appState.currentQuarter > periodCount) {
    appState.currentQuarter = 1;
  }
  // Auto-enable staggered sub planning when switching to 2 Halves
  autoPlanCheckboxTouchedByUser = false;
  lastAutoPlanSyncedPeriodCount = null;
  await saveMatchMetadata({ periodCount });
}

export async function onFormationChange(formation) {
  if (!canEditCurrentTeam()) return;
  const defaultShape = getDefaultShapeForFormat(formation);
  await saveMatchMetadata({ formation, tacticalShape: defaultShape });

  // Remap existing lineups in all periods to the new format's default shape
  const newPositions = getPositionsForFormatAndShape(formation, defaultShape);
  for (const q of [1, 2, 3, 4]) {
    const qDoc = getQuarterLineupDoc(q);
    const hasPlayers = Object.keys(qDoc.lineup || {}).length > 0;
    if (hasPlayers || qDoc.tacticalShape) {
      const remapped = remapLineupToNewPositions(qDoc.lineup || {}, newPositions);
      await saveQuarterLineup(q, {
        tacticalShape: defaultShape,
        lineup: remapped
      });
    }
  }
}

export async function onTacticalShapeChange(newShape) {
  if (!canEditCurrentTeam()) return;
  const match = getCurrentMatchDoc();
  const q = appState.currentQuarter;
  const qDoc = getQuarterLineupDoc(q);
  const newPositions = getPositionsForFormatAndShape(match.formation || '7v7', newShape);
  const remappedLineup = remapLineupToNewPositions(qDoc.lineup || {}, newPositions);

  await saveQuarterLineup(q, {
    tacticalShape: newShape,
    lineup: remappedLineup
  });
}

export async function applyShapeToAllQuarters() {
  if (!canEditCurrentTeam()) return;
  const match = getCurrentMatchDoc();
  const periods = getMatchPeriods(match);
  const currentQDoc = getQuarterLineupDoc(appState.currentQuarter);
  const targetShape = currentQDoc.tacticalShape;
  const newPositions = getPositionsForFormatAndShape(match.formation || '7v7', targetShape);

  await saveMatchMetadata({ tacticalShape: targetShape });
  for (const q of periods) {
    const qDoc = getQuarterLineupDoc(q);
    const remapped = remapLineupToNewPositions(qDoc.lineup || {}, newPositions);
    await saveQuarterLineup(q, {
      tacticalShape: targetShape,
      lineup: remapped
    });
  }
  const firstShort = getPeriodShortLabel(1, periods.length);
  const lastShort = getPeriodShortLabel(periods.length, periods.length);
  alert(`✅ Applied formation ${targetShape} across ${firstShort}–${lastShort}!`);
}

export async function onOppositionInputChange(opposition) {
  if (!canEditCurrentTeam()) return;
  await saveMatchMetadata({ opposition: opposition.trim() });
}

export async function onFixtureFieldChange(field, value) {
  if (!canEditCurrentTeam()) return;
  const allowed = ['venueType', 'kickoffTime', 'venue', 'competition'];
  if (!allowed.includes(field)) return;
  await saveMatchMetadata({ [field]: typeof value === 'string' ? value.trim() : value });
}

export async function onMatchScoreChange() {
  if (!canEditCurrentTeam()) return;
  const rawTeam = document.getElementById('matchTeamScoreInput')?.value;
  const rawOpp = document.getElementById('matchOppScoreInput')?.value;
  const teamScore = normalizeScoreValue(rawTeam);
  const oppScore = normalizeScoreValue(rawOpp);
  const current = getCurrentMatchDoc();
  let fixtureStatus = current.fixtureStatus || 'scheduled';
  if (teamScore !== null && oppScore !== null && fixtureStatus === 'scheduled') {
    fixtureStatus = 'completed';
  }
  await saveMatchMetadata({ teamScore, oppScore, fixtureStatus });
}

export async function syncLoggedGoalsToCurrentMatch() {
  if (!canEditCurrentTeam()) return;
  const match = getCurrentMatchDoc();
  const loggedGoals = countLoggedTeamGoals(match.matchId, appState.lineupsByMatch);
  const currentOpp = normalizeScoreValue(document.getElementById('matchOppScoreInput')?.value);
  await saveMatchMetadata({
    teamScore: loggedGoals,
    oppScore: currentOpp !== null ? currentOpp : match.oppScore ?? 0,
    fixtureStatus: 'completed'
  });
}

export async function assignPlayer(posId, playerName) {
  if (!canEditCurrentTeam()) return;
  const q = appState.currentQuarter;
  const qDoc = getQuarterLineupDoc(q);
  const lineup = { ...(qDoc.lineup || {}) };

  Object.keys(lineup).forEach(k => {
    if (lineup[k] === playerName) delete lineup[k];
  });
  if (playerName) {
    lineup[posId] = playerName;
  } else {
    delete lineup[posId];
  }

  await saveQuarterLineup(q, { lineup });
}

export async function toggleUnavailable(playerName) {
  if (!canEditCurrentTeam()) return;
  const q = appState.currentQuarter;
  const qDoc = getQuarterLineupDoc(q);
  const unavail = [...(qDoc.unavailablePlayers || [])];
  const lineup = { ...(qDoc.lineup || {}) };

  const idx = unavail.indexOf(playerName);
  if (idx > -1) {
    unavail.splice(idx, 1);
  } else {
    unavail.push(playerName);
    Object.keys(lineup).forEach(posId => {
      if (lineup[posId] === playerName) delete lineup[posId];
    });
  }

  await saveQuarterLineup(q, { lineup, unavailablePlayers: unavail });
}

export function renderPitch() {
  renderHeaderAndMatchBar();

  const match = getCurrentMatchDoc();
  const periodCount = getMatchPeriods(match).length;
  const team = getSelectedTeam();
  const teamPlayers = getTeamPlayers(team.teamId);
  const playerNames = teamPlayers.map(p => getPlayerDisplayName(p));
  const sharedSet = new Set(
    teamPlayers.filter(p => p.primaryTeamId !== team.teamId).map(p => getPlayerDisplayName(p))
  );
  const preferredMap = {};
  teamPlayers.forEach(p => {
    preferredMap[getPlayerDisplayName(p)] = p.preferredGroup || 'ANY';
  });

  const q = appState.currentQuarter;
  const qObj = getQuarterLineupDoc(q);
  const qData = qObj.lineup || {};
  const unavailSet = new Set(qObj.unavailablePlayers || []);
  const assigned = new Set(Object.values(qData).filter(Boolean));
  const activePositions = getActivePositions(q);
  const periodMins = parseFloat(match.qtrMins) || 12;
  const editable = canEditCurrentTeam();
  const { byPosId, bracketTextByPosId, byIncomingPlayer, normalized: normalizedSwaps } =
    getSlotSubPlanAnnotations(qObj.swaps || [], periodMins);

  // Clear quick bench selection if player is no longer on bench or editable is off
  const subs = playerNames.filter(p => !assigned.has(p) && !unavailSet.has(p));
  if (!editable || (quickBenchPlayer && !subs.includes(quickBenchPlayer))) {
    quickBenchPlayer = '';
  }

  // Adjust pitch container height dynamically for 9v9 / 11v11 or sub annotations
  const pitchContainer = document.getElementById('pitchContainer');
  if (pitchContainer) {
    const isLargePitch = match.formation === '9v9' || match.formation === '11v11';
    const hasSubAnnotations = Object.keys(byPosId).length > 0 || Boolean(quickBenchPlayer);
    const heightClass = isLargePitch
      ? hasSubAnnotations
        ? 'min-h-[540px]'
        : 'min-h-[490px]'
      : hasSubAnnotations
      ? 'min-h-[470px]'
      : 'min-h-[440px]';
    pitchContainer.className = `pitch-bg relative rounded-xl border-4 border-white/80 p-3 shadow-xl flex flex-col justify-between mb-3 ${heightClass}`;
  }

  // 0. Render 1-Tap Quick Bench Sub Banner (Milestone 21)
  renderQuickBenchSubBanner(periodMins, periodCount, q, normalizedSwaps);

  // 1. Render Real-Time Shared Player Conflict Warning Banner (Blueprint Section 4.2)
  const conflictBanner = document.getElementById('conflictWarningBanner');
  const conflictList = document.getElementById('conflictWarningList');
  const conflicts = getSharedPlayerConflicts(q);
  if (conflictBanner && conflictList) {
    if (conflicts.length > 0) {
      conflictBanner.classList.remove('hidden');
      conflictList.innerHTML = conflicts
        .map(
          c =>
            `<div>⚠️ <strong>${escapeHtml(c.playerName)}</strong> is also assigned to <strong>${escapeHtml(
              c.otherTeamName
            )}</strong> (${escapeHtml(c.otherPosId)}) in ${getPeriodShortLabel(c.quarter, periodCount)}.</div>`
        )
        .join('');
    } else {
      conflictBanner.classList.add('hidden');
      conflictList.innerHTML = '';
    }
  }

  // 2. Render Pitch Slots (Starting Lineup + Bracketed Timed Sub Annotations Underneath)
  const slotsContainer = document.getElementById('pitchSlots');
  if (slotsContainer) {
    const rows = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    activePositions.forEach(pos => {
      if (!rows[pos.row]) rows[pos.row] = [];
      rows[pos.row].push(pos);
    });

    let html = '';
    [1, 2, 3, 4, 5].forEach(rowNum => {
      const rowPos = rows[rowNum];
      if (!rowPos || rowPos.length === 0) return;

      const isDenseRow = rowPos.length >= 4;
      html += `<div class="flex justify-around items-start ${
        isDenseRow ? 'px-0.5 gap-1' : 'px-2 gap-2'
      } w-full">`;

      rowPos.forEach(pos => {
        const currentVal = qData[pos.id] || '';
        const options = [`<option value="">-- ${escapeHtml(pos.label)} --</option>`];

        playerNames.forEach(pName => {
          if (unavailSet.has(pName)) return;
          const isTakenElsewhere = assigned.has(pName) && currentVal !== pName;
          const pref = preferredMap[pName];
          const roleTag = pref && ROLE_BADGE_TEXT[pref] ? ` [${ROLE_BADGE_TEXT[pref]}]` : '';
          const sharedTag = sharedSet.has(pName) ? ' 🔗' : '';
          const label = isTakenElsewhere
            ? `${pName}${roleTag}${sharedTag} (On Pitch)`
            : `${pName}${roleTag}${sharedTag}`;
          const selected = currentVal === pName ? 'selected' : '';
          options.push(
            `<option value="${escapeHtml(pName)}" ${selected}>${escapeHtml(label)}</option>`
          );
        });

        const slotSubs = byPosId[pos.id] || [];
        const bracketText = bracketTextByPosId[pos.id] || '';
        const allSlotSubsDone = slotSubs.length > 0 && slotSubs.every(s => s.status === 'done');
        const firstSubId = slotSubs[0]?.id || '';
        const isQuickTarget = Boolean(quickBenchPlayer && currentVal && editable);

        const subAnnotationHtml = bracketText
          ? `<button type="button" data-edit-swap-id="${escapeHtml(firstSubId)}" data-slot-pos="${escapeHtml(
              pos.id
            )}" ${editable ? '' : 'disabled'}
              class="pitch-sub-pill w-full block truncate px-1 py-0.5 text-[9.5px] font-extrabold leading-tight border-t ${
                allSlotSubsDone
                  ? 'bg-emerald-950/95 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-950/95 text-amber-200 border-amber-400/40'
              } ${editable ? 'hover:brightness-125 cursor-pointer' : 'cursor-default'}"
              title="Tap to edit or confirm timed substitution">
              ${escapeHtml(bracketText)}
            </button>`
          : '';

        const quickSubBtnHtml = isQuickTarget
          ? `<button type="button" data-quick-sub-pos="${escapeHtml(pos.id)}"
              class="quick-sub-target-btn w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[9.5px] py-0.5 px-1 border-t border-amber-300 leading-tight truncate">
              ↓ Sub ${escapeHtml(quickBenchPlayer.split(' ')[0])} ON
            </button>`
          : '';

        html += `
          <div class="pitch-node flex-1 min-w-0 text-center ${
            isQuickTarget ? 'ring-2 ring-amber-400 shadow-lg shadow-amber-500/20' : ''
          }" data-role="${pos.group}" data-has-sub="${slotSubs.length > 0 ? 'true' : 'false'}">
            <span class="pitch-node-badge text-[9px] font-bold px-1 py-0.5 rounded-t ${pos.color} text-white block truncate" data-role="${pos.group}">${escapeHtml(pos.label)}</span>
            <select data-pos-id="${escapeHtml(pos.id)}" ${editable ? '' : 'disabled'}
              class="pitch-slot-select w-full bg-slate-900/95 text-white font-semibold ${
                isDenseRow ? 'text-[10px] py-1' : 'text-xs py-1.5'
              } px-0.5 ${slotSubs.length > 0 || isQuickTarget ? '' : 'rounded-b'} border border-white/30 shadow truncate ${
          editable ? '' : 'opacity-80 cursor-not-allowed'
        }">
              ${options.join('')}
            </select>
            ${subAnnotationHtml}
            ${quickSubBtnHtml}
          </div>
        `;
      });
      html += `</div>`;
    });

    slotsContainer.innerHTML = html;
    slotsContainer.querySelectorAll('.pitch-slot-select').forEach(sel => {
      sel.addEventListener('change', e => {
        assignPlayer(sel.getAttribute('data-pos-id'), e.target.value);
      });
    });
    slotsContainer.querySelectorAll('.pitch-sub-pill').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        if (!editable) return;
        const swapId = btn.getAttribute('data-edit-swap-id');
        if (swapId) openSwapModal({ editSwapId: swapId });
      });
    });
    slotsContainer.querySelectorAll('.quick-sub-target-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const posId = btn.getAttribute('data-quick-sub-pos');
        if (posId) executeQuickBenchSub(posId);
      });
    });
  }

  // 3. Render Interactive Starting Bench (1-Tap Sub Entry + Scheduled Sub Times)
  const benchHeading = document.getElementById('subsBenchHeading');
  if (benchHeading) {
    const pShort = getPeriodShortLabel(q, periodCount);
    benchHeading.innerText = editable
      ? `Starting Bench (${pShort}) — Tap Player to Sub ON`
      : `Starting Bench (${pShort})`;
  }
  const benchEl = document.getElementById('subsBench');
  const subBadge = document.getElementById('subCountBadge');
  if (subBadge) subBadge.innerText = `${subs.length} on bench`;
  if (benchEl) {
    benchEl.innerHTML = subs.length
      ? subs
          .map(s => {
            const isShared = sharedSet.has(s);
            const pref = preferredMap[s];
            const isSelected = quickBenchPlayer === s;
            const roleTag =
              pref && ROLE_BADGE_TEXT[pref]
                ? `<span class="role-pill text-[9px] bg-slate-900/80 text-emerald-300 px-1 rounded" data-role="${pref}">${ROLE_BADGE_TEXT[pref]}</span>`
                : '';
            const incomingEntries = byIncomingPlayer[s] || [];
            const subTagHtml =
              incomingEntries.length > 0
                ? incomingEntries
                    .map(entry => {
                      const mStr = formatSubMinute(getEffectiveSwapMinute(entry, periodMins));
                      const doneCls =
                        entry.status === 'done'
                          ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50'
                          : 'bg-amber-500/25 text-amber-200 border-amber-400/50';
                      const icon = entry.status === 'done' ? '✓' : '⏱️';
                      return `<span class="text-[9px] font-extrabold px-1 py-0.2 rounded border ${doneCls}">${icon} ${mStr} ${escapeHtml(
                        entry.posId
                      )}</span>`;
                    })
                    .join('')
                : `<span class="text-[9px] font-bold text-amber-300/90">• unscheduled</span>`;

            return `<button type="button" data-bench-player="${escapeHtml(s)}" ${
              editable ? '' : 'disabled'
            } class="bench-player-btn px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 border transition ${
              isSelected
                ? 'bg-amber-500 text-slate-950 border-amber-300 font-extrabold shadow-md ring-2 ring-amber-300/60'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-200 border-slate-600'
            } ${editable ? 'cursor-pointer' : 'cursor-default opacity-85'}">
              <span>${escapeHtml(s)}</span>
              ${roleTag}
              ${
                isShared
                  ? '<span class="text-[10px] text-sky-300" title="Shared Age-Group Player">🔗</span>'
                  : ''
              }
              ${subTagHtml}
            </button>`;
          })
          .join('')
      : `<span class="text-xs text-slate-500 italic">No subs on bench</span>`;

    benchEl.querySelectorAll('.bench-player-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!editable) return;
        selectQuickBenchPlayer(btn.getAttribute('data-bench-player'));
      });
    });
  }

  // 3B. Render Live Match Playing-Time Fairness Preview (across all periods incl. planned subs)
  renderMatchMinutesPreview(match, playerNames, unavailSet);

  // 4. Render Unavailable / Resting Checkboxes
  const unavailContainer = document.getElementById('unavailableCheckboxes');
  const unavailBadge = document.getElementById('unavailableCountBadge');
  if (unavailBadge) unavailBadge.innerText = `${unavailSet.size} off`;
  if (unavailContainer) {
    unavailContainer.innerHTML = playerNames
      .map(p => {
        const isChecked = unavailSet.has(p) ? 'checked' : '';
        return `
          <label class="flex items-center gap-2 text-xs bg-slate-900/60 p-1.5 rounded border border-slate-700 ${editable ? 'cursor-pointer' : 'opacity-70 cursor-not-allowed'}">
            <input type="checkbox" data-unavail-player="${escapeHtml(p)}" ${isChecked} ${editable ? '' : 'disabled'} class="unavail-checkbox rounded bg-slate-800 border-slate-600 text-emerald-600 focus:ring-0">
            <span class="${isChecked ? 'line-through text-slate-500' : 'text-slate-300'}">${escapeHtml(p)}</span>
          </label>
        `;
      })
      .join('');

    unavailContainer.querySelectorAll('.unavail-checkbox').forEach(cb => {
      cb.addEventListener('change', () => {
        toggleUnavailable(cb.getAttribute('data-unavail-player'));
      });
    });
  }

  // 4B. Render Matchday Parent RSVP Check-In Bar (Milestone 20)
  const rsvpBar = document.getElementById('pitchRsvpBar');
  if (rsvpBar) {
    const rsvpDoc = getRsvpForContext({
      dateStr: appState.selectedDate,
      teamId: team.teamId,
      ageGroup: team.ageGroup
    });
    if (rsvpDoc) {
      const sum = summarizeRsvpResponses(rsvpDoc);
      rsvpBar.innerHTML = `
        <div class="flex items-center justify-between gap-2 text-xs">
          <div class="min-w-0">
            <div class="font-bold text-emerald-300 text-[11px]">📲 Parent RSVP (${sum.respondedCount}/${sum.total})</div>
            <div class="text-[10px] text-slate-300">✅ ${sum.inCount} In · ❓ ${sum.maybeCount} Maybe · ❌ ${sum.outCount} Out</div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${
              editable
                ? `<button type="button" id="pitchQuickSyncRsvpBtn" class="bg-indigo-600/80 hover:bg-indigo-500 text-white font-bold text-[10px] px-2 py-1 rounded">⚡ Sync Off</button>`
                : ''
            }
            <button type="button" onclick="openRsvpManagerModal({ scope: '${rsvpDoc.scope}', teamId: '${team.teamId}', dateStr: '${appState.selectedDate}' })" class="bg-slate-700 hover:bg-slate-600 text-emerald-200 font-bold text-[10px] px-2 py-1 rounded">
              Manage
            </button>
          </div>
        </div>`;
      rsvpBar.querySelector('#pitchQuickSyncRsvpBtn')?.addEventListener('click', async () => {
        const res = await applyRsvpToCurrentMatchUnavailable({ rsvpDoc, treatMaybeAsUnavailable: false });
        alert(`✅ Applied Parent RSVP across ${res.updatedPeriods} periods (${res.unavailableCount} player(s) unavailable).`);
      });
    } else if (editable) {
      rsvpBar.innerHTML = `
        <div class="flex items-center justify-between gap-2 text-xs">
          <span class="text-[11px] text-slate-400">📲 Need parent availability for ${appState.selectedDate}?</span>
          <button type="button" onclick="openRsvpManagerModal({ scope: 'team', teamId: '${team.teamId}', dateStr: '${appState.selectedDate}' })" class="bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 font-bold text-[10px] px-2.5 py-1 rounded shrink-0">
            📲 Parent RSVP Link
          </button>
        </div>`;
    } else {
      rsvpBar.innerHTML = '';
    }
  }

  // 5. Render Timed Substitutions & Sub Plan Log (Milestone 21)
  const swapContainer = document.getElementById('swapLogContainer');
  const swapList = document.getElementById('swapLogList');
  const swapHeading = document.getElementById('swapLogHeading');
  const confirmPeriodBtn = document.getElementById('confirmPlannedSubsBtn');
  const confirmMatchBtn = document.getElementById('confirmAllMatchSubsBtn');
  if (swapContainer && swapList) {
    const periods = getMatchPeriods(match);
    const totalPlannedInPeriod = normalizedSwaps.filter(
      s => !s.isLegacy && s.status !== 'done'
    ).length;
    const totalPlannedInMatch = periods.reduce((acc, pNum) => {
      const pDoc = getQuarterLineupDoc(pNum);
      const pSwaps = getNormalizedPeriodSwaps(pDoc.swaps || [], periodMins);
      return acc + pSwaps.filter(s => !s.isLegacy && s.status !== 'done').length;
    }, 0);

    if (swapHeading) {
      const pShort = getPeriodShortLabel(q, periodCount);
      swapHeading.innerText = `🔄 ${pShort} Sub Plan & Timed Changes (${normalizedSwaps.length})`;
    }
    if (confirmPeriodBtn) {
      confirmPeriodBtn.classList.toggle('hidden', !editable || totalPlannedInPeriod === 0);
    }
    if (confirmMatchBtn) {
      confirmMatchBtn.classList.toggle(
        'hidden',
        !editable || totalPlannedInMatch <= totalPlannedInPeriod
      );
    }

    if (normalizedSwaps.length > 0) {
      swapContainer.classList.remove('hidden');
      swapList.innerHTML = normalizedSwaps
        .map(sw => {
          const effMin = getEffectiveSwapMinute(sw, periodMins);
          const minBadge = sw.isLegacy ? sw.time || '50%' : formatSubMinute(effMin);
          const isDone = sw.status === 'done';
          const statusChip = sw.isLegacy
            ? `<span class="text-[9px] px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 font-bold">50/50</span>`
            : isDone
            ? `<span class="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">✓ Done</span>`
            : `<span class="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">📅 Planned</span>`;
          const desc = sw.isLegacy
            ? escapeHtml(sw.text)
            : sw.kind === 'POS_SWAP'
            ? `Swapped <strong>${escapeHtml(sw.outPlayer)}</strong> (${escapeHtml(
                sw.posId
              )}) ⇄ <strong>${escapeHtml(sw.inPlayer)}</strong> (${escapeHtml(sw.posBId || '')})`
            : `<strong>${escapeHtml(sw.inPlayer)}</strong> ON for <strong>${escapeHtml(
                sw.outPlayer
              )}</strong> (${escapeHtml(sw.posId)})${
                sw.note ? ` <span class="text-slate-400 italic">— ${escapeHtml(sw.note)}</span>` : ''
              }`;

          return `
            <div class="flex items-center justify-between gap-2 bg-slate-900/70 px-2 py-1.5 rounded border ${
              isDone ? 'border-emerald-500/30' : 'border-amber-500/35'
            }">
              <div class="flex items-center gap-1.5 min-w-0 flex-1">
                <span class="font-mono font-extrabold text-[11px] px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700 shrink-0">${escapeHtml(
                  minBadge
                )}</span>
                <div class="min-w-0 flex-1">
                  <div class="text-[11px] text-slate-100 leading-snug truncate">${desc}</div>
                </div>
                ${statusChip}
              </div>
              ${
                editable && !sw.isLegacy
                  ? `<div class="flex items-center gap-1 shrink-0">
                      ${
                        !isDone
                          ? `<button type="button" data-confirm-swap-id="${escapeHtml(
                              sw.id
                            )}" class="confirm-swap-btn bg-emerald-600/80 hover:bg-emerald-500 text-white font-bold text-[10px] px-1.5 py-0.5 rounded" title="Mark substitution done now">✓ Done</button>`
                          : ''
                      }
                      <button type="button" data-edit-swap-id="${escapeHtml(
                        sw.id
                      )}" class="edit-swap-btn text-slate-300 hover:text-white font-bold text-[11px] px-1" title="Edit timed sub">✎</button>
                      <button type="button" data-del-swap-id="${escapeHtml(
                        sw.id
                      )}" class="del-swap-btn text-rose-400 hover:text-rose-300 font-bold text-[11px] px-1" title="Remove sub">✕</button>
                    </div>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

      swapList.querySelectorAll('.confirm-swap-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          confirmSingleSwapLive(btn.getAttribute('data-confirm-swap-id'), { useLiveClock: true });
        });
      });
      swapList.querySelectorAll('.edit-swap-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          openSwapModal({ editSwapId: btn.getAttribute('data-edit-swap-id') });
        });
      });
      swapList.querySelectorAll('.del-swap-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          deleteSwapById(btn.getAttribute('data-del-swap-id'));
        });
      });
    } else {
      swapContainer.classList.add('hidden');
      swapList.innerHTML = '';
    }
  }

  // 6. Render Match Events & Highlights Log across all periods (Milestone 12)
  const eventsContainer = document.getElementById('matchEventsContainer');
  const eventsList = document.getElementById('matchEventsList');
  if (eventsContainer && eventsList) {
    const allMatchEvents = [];
    const periods = getMatchPeriods(match);
    periods.forEach(pNum => {
      const pDoc = getQuarterLineupDoc(pNum);
      (pDoc.events || []).forEach(ev => {
        allMatchEvents.push({ ...ev, periodNum: pNum });
      });
    });

    if (allMatchEvents.length > 0) {
      eventsContainer.classList.remove('hidden');
      eventsList.innerHTML = allMatchEvents
        .map(ev => {
          const icon =
            ev.type === 'GOAL'
              ? '⚽'
              : ev.type === 'SAVE'
              ? '🧤'
              : ev.type === 'STAR'
              ? '🌟'
              : ev.type === 'YELLOW'
              ? '🟨'
              : ev.type === 'RED'
              ? '🟥'
              : '📝';
          const pLabel = getPeriodShortLabel(ev.periodNum, periodCount);
          const minText = ev.minute ? ` ${ev.minute}` : '';
          const assistText = ev.assist ? ` <span class="text-slate-400">(👟 Assist: ${ev.assist})</span>` : '';
          const noteText = ev.note ? ` <span class="text-slate-400">— ${ev.note}</span>` : '';
          const typeLabel =
            ev.type === 'GOAL'
              ? 'Goal'
              : ev.type === 'SAVE'
              ? 'Great Save'
              : ev.type === 'STAR'
              ? 'Effort Star'
              : ev.type === 'YELLOW'
              ? 'Yellow Card'
              : ev.type === 'RED'
              ? 'Red Card'
              : 'Note';

          return `
            <div class="flex items-center justify-between gap-2 bg-slate-900/60 px-2 py-1 rounded border border-slate-700/70">
              <div class="truncate">
                <span class="font-bold text-emerald-400">${pLabel}${minText}:</span>
                <span>${icon} <strong>${ev.player || typeLabel}</strong> (${typeLabel})${assistText}${noteText}</span>
              </div>
              ${
                editable
                  ? `<button data-del-ev-period="${ev.periodNum}" data-del-ev-id="${ev.id}" class="del-match-ev-btn text-rose-400 hover:text-rose-300 font-bold px-1">✕</button>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

      eventsList.querySelectorAll('.del-match-ev-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          removeMatchEvent(
            Number(btn.getAttribute('data-del-ev-period')),
            btn.getAttribute('data-del-ev-id')
          );
        });
      });
    } else {
      eventsContainer.classList.add('hidden');
      eventsList.innerHTML = '';
    }
  }
}

function renderQuickBenchSubBanner(periodMins, periodCount, q, normalizedSwaps) {
  const banner = document.getElementById('quickBenchSubBanner');
  if (!banner) return;
  if (!quickBenchPlayer || !canEditCurrentTeam()) {
    banner.classList.add('hidden');
    banner.innerHTML = '';
    return;
  }

  const pShort = getPeriodShortLabel(q, periodCount);
  const minuteVal =
    quickBenchMinute !== null && Number.isFinite(Number(quickBenchMinute))
      ? quickBenchMinute
      : getDefaultSubMinuteForPeriod(periodMins, normalizedSwaps);
  quickBenchMinute = minuteVal;
  const presets = buildMinutePresetList(periodMins);

  banner.classList.remove('hidden');
  banner.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <div class="font-bold text-amber-200 text-xs">
        🔄 Tap a pitch player to bring <span class="text-white underline">${escapeHtml(
          quickBenchPlayer
        )}</span> ON (${pShort})
      </div>
      <button type="button" onclick="cancelQuickBenchSub()" class="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded font-bold text-[10px]">✕ Cancel</button>
    </div>
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-1.5">
        <span class="text-[10px] font-bold text-slate-300">Sub @</span>
        <input type="number" id="quickBenchMinuteInput" min="0.5" max="${Math.max(
          1,
          periodMins - 0.5
        )}" step="0.5" value="${minuteVal}" oninput="setQuickBenchSubMinute(this.value)"
          class="w-14 bg-slate-950 text-amber-300 text-center font-extrabold px-1 py-0.5 rounded border border-amber-400/60 text-xs">
        <span class="text-[10px] text-slate-400 font-semibold">min</span>
      </div>
      <div class="flex items-center gap-1">
        <button type="button" onclick="setQuickBenchSubMode('live')" class="px-2 py-0.5 rounded text-[10px] font-bold border ${
          quickBenchMode === 'live'
            ? 'bg-emerald-600 text-white border-emerald-400'
            : 'bg-slate-900 text-slate-300 border-slate-700'
        }">⚡ Live Now</button>
        <button type="button" onclick="setQuickBenchSubMode('planned')" class="px-2 py-0.5 rounded text-[10px] font-bold border ${
          quickBenchMode === 'planned'
            ? 'bg-amber-600 text-white border-amber-400'
            : 'bg-slate-900 text-slate-300 border-slate-700'
        }">📅 Plan</button>
      </div>
    </div>
    <div class="flex flex-wrap items-center gap-1">
      ${presets
        .map(
          pr => `<button type="button" onclick="setQuickBenchSubMinute(${pr.value}, ${
            pr.isLive ? 'true' : 'false'
          })" class="px-2 py-0.5 rounded text-[10px] font-bold border ${
            Number(minuteVal) === Number(pr.value)
              ? 'bg-amber-500 text-slate-950 border-amber-300'
              : pr.isLive
              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900'
              : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
          }">${escapeHtml(pr.label)}</button>`
        )
        .join('')}
    </div>
  `;
}

function renderMatchMinutesPreview(match, playerNames, currentPeriodUnavailSet) {
  const wrap = document.getElementById('matchMinutesPreviewWrap');
  const listEl = document.getElementById('matchMinutesPreviewList');
  const avgEl = document.getElementById('matchMinutesAvgBadge');
  if (!wrap || !listEl) return;

  const periods = getMatchPeriods(match);
  const periodMins = parseFloat(match.qtrMins) || 12;
  const hasAnyLineup = periods.some(
    pNum => Object.keys(getQuarterLineupDoc(pNum).lineup || {}).length > 0
  );
  if (!hasAnyLineup || playerNames.length === 0) {
    wrap.classList.add('hidden');
    return;
  }

  const stats = computePlayerStats({
    roster: playerNames,
    matchIds: [match.matchId],
    matchesMap: { [match.matchId]: match },
    lineupsByMatch: appState.lineupsByMatch || {},
    fallbackMatch: match,
    defaultQtrMins: periodMins
  });

  // Exclude players unavailable in ALL periods from the fairness average
  const activeRows = playerNames
    .filter(p => {
      const unavailAll = periods.every(pNum =>
        (getQuarterLineupDoc(pNum).unavailablePlayers || []).includes(p)
      );
      return !unavailAll;
    })
    .map(p => ({ name: p, mins: stats[p]?.TOTAL || 0 }))
    .sort((a, b) => a.mins - b.mins || a.name.localeCompare(b.name));

  if (activeRows.length === 0) {
    wrap.classList.add('hidden');
    return;
  }

  const totalTeamMins = activeRows.reduce((acc, r) => acc + r.mins, 0);
  const avgMins = activeRows.length > 0 ? totalTeamMins / activeRows.length : 0;
  const minVal = activeRows[0]?.mins || 0;
  const maxVal = activeRows[activeRows.length - 1]?.mins || 0;
  const spread = Math.round((maxVal - minVal) * 10) / 10;

  if (avgEl) {
    avgEl.innerText = `Avg ${Math.round(avgMins * 10) / 10}m · Spread ${spread}m`;
  }

  wrap.classList.remove('hidden');
  listEl.innerHTML = activeRows
    .map(r => {
      const mFmt = Number.isInteger(r.mins) ? `${r.mins}m` : `${r.mins.toFixed(1)}m`;
      const isLow = avgMins > 0 && r.mins < avgMins * 0.75;
      const isOffNow = currentPeriodUnavailSet.has(r.name);
      const cls = isLow
        ? 'bg-amber-500/20 text-amber-200 border-amber-500/45'
        : 'bg-slate-900/80 text-slate-200 border-slate-700';
      return `<span class="text-[10px] font-semibold px-1.5 py-0.5 rounded border ${cls}" title="${escapeHtml(
        r.name
      )}: ${mFmt} projected match minutes">${escapeHtml(r.name.split(' ')[0])} <strong class="${
        isLow ? 'text-amber-300' : 'text-emerald-300'
      }">${mFmt}</strong>${isOffNow ? ' 🚫' : ''}</span>`;
    })
    .join('');
}

export function selectQuickBenchPlayer(playerName) {
  if (!canEditCurrentTeam() || !playerName) return;
  if (quickBenchPlayer === playerName) {
    quickBenchPlayer = '';
    renderPitch();
    return;
  }
  const match = getCurrentMatchDoc();
  const periodMins = parseFloat(match.qtrMins) || 12;
  const qObj = getQuarterLineupDoc(appState.currentQuarter);
  const live = getLiveTimerInfo();

  quickBenchPlayer = playerName;
  quickBenchMode = live && (live.running || live.elapsedMs > 0) ? 'live' : 'planned';
  quickBenchMinute = getDefaultSubMinuteForPeriod(periodMins, qObj.swaps || []);
  renderPitch();
  document.getElementById('quickBenchSubBanner')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

export function cancelQuickBenchSub() {
  quickBenchPlayer = '';
  renderPitch();
}

export function setQuickBenchSubMinute(val, forceLive = false) {
  const parsed = parseFloat(val);
  if (Number.isFinite(parsed) && parsed > 0) {
    quickBenchMinute = parsed;
  }
  if (forceLive) {
    quickBenchMode = 'live';
  }
  const match = getCurrentMatchDoc();
  const periodMins = parseFloat(match.qtrMins) || 12;
  const periods = getMatchPeriods(match);
  const qObj = getQuarterLineupDoc(appState.currentQuarter);
  renderQuickBenchSubBanner(
    periodMins,
    periods.length,
    appState.currentQuarter,
    getNormalizedPeriodSwaps(qObj.swaps || [], periodMins)
  );
}

export function setQuickBenchSubMode(mode) {
  quickBenchMode = mode === 'live' ? 'live' : 'planned';
  const match = getCurrentMatchDoc();
  const periodMins = parseFloat(match.qtrMins) || 12;
  const periods = getMatchPeriods(match);
  const qObj = getQuarterLineupDoc(appState.currentQuarter);
  renderQuickBenchSubBanner(
    periodMins,
    periods.length,
    appState.currentQuarter,
    getNormalizedPeriodSwaps(qObj.swaps || [], periodMins)
  );
}

export async function executeQuickBenchSub(posId) {
  if (!canEditCurrentTeam() || !quickBenchPlayer || !posId) return;
  const q = appState.currentQuarter;
  const match = getCurrentMatchDoc();
  const periodMins = parseFloat(match.qtrMins) || 12;
  const qObj = getQuarterLineupDoc(q);
  const qData = qObj.lineup || {};
  const starterAtSlot = qData[posId];
  if (!starterAtSlot) return;

  const subMin =
    quickBenchMinute !== null && Number.isFinite(Number(quickBenchMinute))
      ? Number(quickBenchMinute)
      : getDefaultSubMinuteForPeriod(periodMins, qObj.swaps || []);

  // Determine who is currently occupying `posId` immediately before `subMin` (supports chained subs)
  const existingNorm = getNormalizedPeriodSwaps(qObj.swaps || [], periodMins);
  let outPlayer = starterAtSlot;
  existingNorm.forEach(sw => {
    if (sw.kind === 'SUB' && sw.posId === posId && getEffectiveSwapMinute(sw, periodMins) <= subMin) {
      outPlayer = sw.inPlayer;
    }
  });

  const isLive = quickBenchMode === 'live';
  const newSwap = createTimedSwap({
    kind: 'SUB',
    posId,
    outPlayer,
    inPlayer: quickBenchPlayer,
    minute: subMin,
    actualMinute: isLive ? subMin : null,
    status: isLive ? 'done' : 'planned',
    note: isLive ? 'Live sub' : '',
    periodMins
  });

  const swaps = [...(qObj.swaps || []), newSwap];
  quickBenchPlayer = '';
  await saveQuarterLineup(q, { swaps });
  if (typeof window.renderMatchTimer === 'function') {
    window.renderMatchTimer();
  }
}

export function setSwapModalMinute(val, markLive = false) {
  const input = document.getElementById('swapMinuteInput');
  if (input && Number.isFinite(Number(val))) {
    input.value = String(val);
  }
  if (markLive) {
    const statusSel = document.getElementById('swapStatusSelect');
    if (statusSel) statusSel.value = 'done';
  }
}

export function openSwapModal(opts = {}) {
  if (!canEditCurrentTeam()) return;
  const q = appState.currentQuarter;
  const match = getCurrentMatchDoc();
  const periodCount = getMatchPeriods(match).length;
  const periodMins = parseFloat(match.qtrMins) || 12;
  const pShort = getPeriodShortLabel(q, periodCount);
  const qObj = getQuarterLineupDoc(q);
  const qData = qObj.lineup || {};
  const unavailSet = new Set(qObj.unavailablePlayers || []);
  const activePositions = getActivePositions(q);
  const team = getSelectedTeam();
  const playerNames = getTeamPlayers(team.teamId).map(p => getPlayerDisplayName(p));
  const normalizedSwaps = getNormalizedPeriodSwaps(qObj.swaps || [], periodMins);

  const editSwapId = typeof opts === 'object' && opts?.editSwapId ? opts.editSwapId : '';
  const editingSwap = editSwapId
    ? normalizedSwaps.find(s => s.id === editSwapId && !s.isLegacy) || null
    : null;

  const titleEl = document.getElementById('swapModalTitle');
  const editIdInput = document.getElementById('swapEditId');
  const minuteLabel = document.getElementById('swapMinuteLabel');
  const minuteInput = document.getElementById('swapMinuteInput');
  const presetsWrap = document.getElementById('swapMinutePresets');
  const statusSel = document.getElementById('swapStatusSelect');
  const noteInput = document.getElementById('swapNoteInput');
  const delBtn = document.getElementById('swapDeleteBtn');
  const doneNowBtn = document.getElementById('swapMarkDoneNowBtn');
  const confirmBtn = document.getElementById('swapConfirmBtn');

  if (editIdInput) editIdInput.value = editingSwap ? editingSwap.id : '';
  if (titleEl) {
    titleEl.innerText = editingSwap
      ? `✏️ Edit ${pShort} Timed Substitution`
      : `🔄 Schedule / Record ${pShort} Substitution`;
  }
  if (minuteLabel) {
    minuteLabel.innerText = `Sub Time into ${pShort} (max ${Math.max(1, periodMins - 0.5)}m):`;
  }
  if (minuteInput) {
    minuteInput.max = String(Math.max(1, periodMins - 0.5));
    minuteInput.value = String(
      editingSwap
        ? getEffectiveSwapMinute(editingSwap, periodMins)
        : getDefaultSubMinuteForPeriod(periodMins, normalizedSwaps)
    );
  }
  if (presetsWrap) {
    const presets = buildMinutePresetList(periodMins);
    presetsWrap.innerHTML = presets
      .map(
        pr => `<button type="button" onclick="setSwapModalMinute(${pr.value}, ${
          pr.isLive ? 'true' : 'false'
        })" class="px-2 py-1 rounded text-[10px] font-bold border ${
          pr.isLive
            ? 'bg-emerald-600/25 text-emerald-300 border-emerald-500/50 hover:bg-emerald-600/40'
            : 'bg-slate-800 text-amber-200 border-slate-600 hover:border-amber-400'
        }">${escapeHtml(pr.label)}</button>`
      )
      .join('');
  }
  if (statusSel) {
    const live = getLiveTimerInfo();
    statusSel.value = editingSwap
      ? editingSwap.status
      : live && live.running
      ? 'done'
      : 'planned';
  }
  if (noteInput) {
    noteInput.value = editingSwap ? editingSwap.note || '' : '';
  }
  if (delBtn) delBtn.classList.toggle('hidden', !editingSwap);
  if (doneNowBtn) {
    doneNowBtn.classList.toggle('hidden', !editingSwap || editingSwap.status === 'done');
  }
  if (confirmBtn) {
    confirmBtn.innerText = editingSwap ? '💾 Update Sub' : '💾 Save Sub';
  }

  const selA = document.getElementById('swapPlayerA');
  const selB = document.getElementById('swapPlayerB');

  let htmlA = '<option value="">Select starting position on pitch...</option>';
  activePositions.forEach(pos => {
    if (qData[pos.id]) {
      const selected = editingSwap && editingSwap.posId === pos.id ? 'selected' : '';
      htmlA += `<option value="${escapeHtml(pos.id)}" ${selected}>${escapeHtml(
        qData[pos.id]
      )} (${escapeHtml(pos.label)})</option>`;
    }
  });
  selA.innerHTML = htmlA;

  const assigned = new Set(Object.values(qData).filter(Boolean));
  const bench = playerNames.filter(p => !assigned.has(p) && !unavailSet.has(p));
  // Also allow re-entering players who were planned to come off earlier in this half
  const subbedOffEarlier = Array.from(
    new Set(
      normalizedSwaps
        .filter(s => s.kind === 'SUB' && s.outPlayer && !bench.includes(s.outPlayer))
        .map(s => s.outPlayer)
    )
  );

  let htmlB = '<option value="">Select incoming sub or pitch swap...</option>';
  if (bench.length > 0) {
    htmlB += `<optgroup label="Starting Bench">`;
    bench.forEach(b => {
      const val = `sub_${b}`;
      const selected =
        editingSwap && editingSwap.kind === 'SUB' && editingSwap.inPlayer === b ? 'selected' : '';
      htmlB += `<option value="${escapeHtml(val)}" ${selected}>Sub: ${escapeHtml(b)}</option>`;
    });
    htmlB += `</optgroup>`;
  }
  if (subbedOffEarlier.length > 0) {
    htmlB += `<optgroup label="Subbed Off Earlier (Re-Entry)">`;
    subbedOffEarlier.forEach(p => {
      const val = `sub_${p}`;
      const selected =
        editingSwap && editingSwap.kind === 'SUB' && editingSwap.inPlayer === p ? 'selected' : '';
      htmlB += `<option value="${escapeHtml(val)}" ${selected}>Re-enter: ${escapeHtml(p)}</option>`;
    });
    htmlB += `</optgroup>`;
  }

  htmlB += `<optgroup label="Swap Positions on Pitch">`;
  activePositions.forEach(pos => {
    if (qData[pos.id]) {
      const val = `pos_${pos.id}`;
      const selected =
        editingSwap && editingSwap.kind === 'POS_SWAP' && editingSwap.posBId === pos.id
          ? 'selected'
          : '';
      htmlB += `<option value="${escapeHtml(val)}" ${selected}>Swap w/ ${escapeHtml(
        qData[pos.id]
      )} (${escapeHtml(pos.label)})</option>`;
    }
  });
  htmlB += `</optgroup>`;
  selB.innerHTML = htmlB;

  document.getElementById('swapModal').classList.remove('hidden');
}

export function closeSwapModal() {
  document.getElementById('swapModal').classList.add('hidden');
}

export async function executeSwap() {
  if (!canEditCurrentTeam()) return;
  const posAId = document.getElementById('swapPlayerA')?.value || '';
  const targetB = document.getElementById('swapPlayerB')?.value || '';
  const editId = document.getElementById('swapEditId')?.value || '';
  const rawMinute = parseFloat(document.getElementById('swapMinuteInput')?.value);
  const status = document.getElementById('swapStatusSelect')?.value === 'done' ? 'done' : 'planned';
  const note = document.getElementById('swapNoteInput')?.value?.trim() || '';

  if (!posAId || !targetB) return alert('Please select both players for the substitution.');

  const q = appState.currentQuarter;
  const match = getCurrentMatchDoc();
  const periodMins = parseFloat(match.qtrMins) || 12;
  if (!Number.isFinite(rawMinute) || rawMinute <= 0 || rawMinute >= periodMins) {
    return alert(`Please enter a sub time between 0.5 and ${Math.max(1, periodMins - 0.5)} mins.`);
  }

  const qObj = getQuarterLineupDoc(q);
  const qData = qObj.lineup || {};
  const starterAtA = qData[posAId];
  if (!starterAtA) return alert('Selected position has no starting player assigned.');

  const existingSwaps = [...(qObj.swaps || [])];
  const filteredWithoutSelf = editId ? existingSwaps.filter(s => s.id !== editId) : existingSwaps;
  const normOthers = getNormalizedPeriodSwaps(filteredWithoutSelf, periodMins);

  let nextSwap = null;
  if (targetB.startsWith('sub_')) {
    const subName = targetB.slice(4);
    // Find who occupies posAId just before rawMinute (handles chained subs)
    let outPlayer = starterAtA;
    normOthers.forEach(sw => {
      if (sw.kind === 'SUB' && sw.posId === posAId && getEffectiveSwapMinute(sw, periodMins) <= rawMinute) {
        outPlayer = sw.inPlayer;
      }
    });
    if (subName === outPlayer) {
      return alert(`${subName} is already in ${posAId} at ${formatSubMinute(rawMinute)}.`);
    }
    nextSwap = createTimedSwap({
      id: editId || undefined,
      kind: 'SUB',
      posId: posAId,
      outPlayer,
      inPlayer: subName,
      minute: rawMinute,
      actualMinute: status === 'done' ? rawMinute : null,
      status,
      note,
      periodMins
    });
  } else if (targetB.startsWith('pos_')) {
    const posBId = targetB.slice(4);
    if (posBId === posAId) {
      return alert('Please choose a different position to swap with.');
    }
    const playerB = qData[posBId];
    nextSwap = createTimedSwap({
      id: editId || undefined,
      kind: 'POS_SWAP',
      posId: posAId,
      posBId,
      outPlayer: starterAtA,
      inPlayer: playerB || '',
      minute: rawMinute,
      actualMinute: status === 'done' ? rawMinute : null,
      status,
      note,
      periodMins
    });
  }

  if (!nextSwap) return;

  const updatedSwaps = editId
    ? existingSwaps.map(s => (s.id === editId ? nextSwap : s))
    : [...existingSwaps, nextSwap];

  // Keep Starting Lineup (qData) intact — never overwrite starter!
  await saveQuarterLineup(q, { swaps: updatedSwaps });
  closeSwapModal();
  if (typeof window.renderMatchTimer === 'function') {
    window.renderMatchTimer();
  }
}

export async function deleteSwapById(swapId) {
  if (!canEditCurrentTeam() || !swapId) return;
  const q = appState.currentQuarter;
  const qObj = getQuarterLineupDoc(q);
  const updatedSwaps = (qObj.swaps || []).filter(s => s.id !== swapId);
  await saveQuarterLineup(q, { swaps: updatedSwaps });
  if (typeof window.renderMatchTimer === 'function') {
    window.renderMatchTimer();
  }
}

export async function deleteEditingSwap() {
  const editId = document.getElementById('swapEditId')?.value || '';
  if (!editId) return;
  await deleteSwapById(editId);
  closeSwapModal();
}

export async function confirmSingleSwapLive(swapId, { useLiveClock = true } = {}) {
  if (!canEditCurrentTeam() || !swapId) return;
  const q = appState.currentQuarter;
  const match = getCurrentMatchDoc();
  const periodMins = parseFloat(match.qtrMins) || 12;
  const qObj = getQuarterLineupDoc(q);
  const live = getLiveTimerInfo();

  const updatedSwaps = (qObj.swaps || []).map((raw, idx) => {
    if (raw.id !== swapId) return raw;
    const norm = getNormalizedPeriodSwaps([raw], periodMins)[0];
    if (!norm || norm.isLegacy) return raw;
    let actualMinute = norm.minute;
    if (useLiveClock && live && (live.running || live.elapsedMs > 0) && live.minute !== null) {
      actualMinute = Math.min(Math.max(0.5, Math.round(live.minute * 2) / 2), Math.max(0.5, periodMins - 0.5));
    }
    return createTimedSwap({
      id: norm.id,
      kind: norm.kind,
      posId: norm.posId,
      posBId: norm.posBId,
      outPlayer: norm.outPlayer,
      inPlayer: norm.inPlayer,
      minute: norm.minute,
      actualMinute,
      status: 'done',
      note: norm.note,
      periodMins
    });
  });

  await saveQuarterLineup(q, { swaps: updatedSwaps });
  if (typeof window.renderMatchTimer === 'function') {
    window.renderMatchTimer();
  }
}

export async function markEditingSwapDoneNow() {
  const editId = document.getElementById('swapEditId')?.value || '';
  if (!editId) return;
  await confirmSingleSwapLive(editId, { useLiveClock: true });
  closeSwapModal();
}

export async function confirmAllPlannedSubsInPeriod(periodNum = appState.currentQuarter) {
  if (!canEditCurrentTeam()) return 0;
  const match = getCurrentMatchDoc();
  const periodMins = parseFloat(match.qtrMins) || 12;
  const qObj = getQuarterLineupDoc(periodNum);
  const { swaps, changedCount } = markSwapsCompletedAsPlanned(qObj.swaps || [], periodMins);
  if (changedCount > 0) {
    await saveQuarterLineup(periodNum, { swaps });
    if (typeof window.renderMatchTimer === 'function') {
      window.renderMatchTimer();
    }
  }
  return changedCount;
}

export async function confirmAllPlannedSubsInMatch() {
  if (!canEditCurrentTeam()) return 0;
  const match = getCurrentMatchDoc();
  const periods = getMatchPeriods(match);
  let totalChanged = 0;
  for (const pNum of periods) {
    totalChanged += await confirmAllPlannedSubsInPeriod(pNum);
  }
  return totalChanged;
}

export async function clearSwaps() {
  if (!canEditCurrentTeam()) return;
  const q = appState.currentQuarter;
  await saveQuarterLineup(q, { swaps: [] });
  if (typeof window.renderMatchTimer === 'function') {
    window.renderMatchTimer();
  }
}

// --- MILESTONE 12: LIVE SIDELINE MATCH EVENTS (Goals, Assists, Saves, Effort Stars) ---
export function openEventModal() {
  if (!canEditCurrentTeam()) return;
  const q = appState.currentQuarter;
  const qObj = getQuarterLineupDoc(q);
  const qData = qObj.lineup || {};
  const unavailSet = new Set(qObj.unavailablePlayers || []);
  const team = getSelectedTeam();
  const playerNames = getTeamPlayers(team.teamId).map(p => getPlayerDisplayName(p));

  const assigned = new Set(Object.values(qData).filter(Boolean));
  const onPitch = playerNames.filter(p => assigned.has(p));
  const onBench = playerNames.filter(p => !assigned.has(p) && !unavailSet.has(p));

  const buildPlayerOptions = (placeholder = 'Select player...') => {
    let html = `<option value="">${placeholder}</option>`;
    if (onPitch.length > 0) {
      html += `<optgroup label="Currently on Pitch">`;
      onPitch.forEach(p => {
        html += `<option value="${p.replace(/"/g, '&quot;')}">${p}</option>`;
      });
      html += `</optgroup>`;
    }
    if (onBench.length > 0) {
      html += `<optgroup label="Substitutes Bench">`;
      onBench.forEach(p => {
        html += `<option value="${p.replace(/"/g, '&quot;')}">${p}</option>`;
      });
      html += `</optgroup>`;
    }
    return html;
  };

  const playerSel = document.getElementById('eventPlayerSelect');
  const assistSel = document.getElementById('eventAssistSelect');
  const noteInput = document.getElementById('eventNoteInput');
  const typeSel = document.getElementById('eventTypeSelect');

  if (playerSel) playerSel.innerHTML = buildPlayerOptions('Select player...');
  if (assistSel) assistSel.innerHTML = buildPlayerOptions('None / Unassisted');
  if (noteInput) noteInput.value = '';
  if (typeSel) typeSel.value = 'GOAL';

  onEventTypeSelectChange('GOAL');
  document.getElementById('eventModal')?.classList.remove('hidden');
}

export function closeEventModal() {
  document.getElementById('eventModal')?.classList.add('hidden');
}

export function onEventTypeSelectChange(typeVal) {
  const assistWrap = document.getElementById('eventAssistWrapper');
  if (assistWrap) {
    assistWrap.classList.toggle('hidden', typeVal !== 'GOAL');
  }
}

export async function executeLogEvent() {
  if (!canEditCurrentTeam()) return;
  const type = document.getElementById('eventTypeSelect')?.value || 'GOAL';
  const player = document.getElementById('eventPlayerSelect')?.value || '';
  const assist = type === 'GOAL' ? document.getElementById('eventAssistSelect')?.value || '' : '';
  const note = document.getElementById('eventNoteInput')?.value.trim() || '';

  if (type !== 'NOTE' && !player) {
    return alert('Please select a player for this highlight.');
  }
  if (type === 'NOTE' && !note && !player) {
    return alert('Please enter a note or select a player.');
  }

  const q = appState.currentQuarter;
  const qObj = getQuarterLineupDoc(q);
  const events = [...(qObj.events || [])];
  const minute =
    typeof window.getCurrentMatchMinuteString === 'function'
      ? window.getCurrentMatchMinuteString()
      : '';

  events.push({
    id: `ev_${Date.now()}`,
    type,
    player,
    assist: assist && assist !== player ? assist : '',
    note,
    minute
  });

  await saveQuarterLineup(q, { events });
  closeEventModal();
}

export async function removeMatchEvent(periodNum, eventId) {
  if (!canEditCurrentTeam()) return;
  const qObj = getQuarterLineupDoc(periodNum);
  const updated = (qObj.events || []).filter(e => e.id !== eventId);
  await saveQuarterLineup(periodNum, { events: updated });
}

export async function autoGenerateMatch() {
  if (!canEditCurrentTeam()) return;
  const team = getSelectedTeam();
  const match = getCurrentMatchDoc();
  const periods = getMatchPeriods(match);
  const periodCount = periods.length;
  const teamSize = getTeamSize();
  const teamPlayers = getTeamPlayers(team.teamId);
  const playerNames = teamPlayers.map(p => getPlayerDisplayName(p));

  const preferredMap = {};
  teamPlayers.forEach(p => {
    preferredMap[getPlayerDisplayName(p)] = p.preferredGroup || 'ANY';
  });

  if (playerNames.length < teamSize) {
    alert(
      `You need at least ${teamSize} players in ${team.name} to auto-generate a ${match.formation} lineup (currently have ${playerNames.length}).`
    );
    return;
  }

  const useSeasonFairness =
    document.getElementById('seasonFairnessCheckbox')?.checked !== false;
  const useAutoPlanSubs =
    document.getElementById('autoPlanSubsCheckbox')?.checked === true;
  const periodMins = parseFloat(match.qtrMins) || 12;
  const seasonSeed = useSeasonFairness
    ? getHistoricalSeasonFairnessSeed(team.teamId, appState.selectedDate)
    : {};

  const periodWord =
    periodCount === 2 ? '2 Halves' : periodCount === 3 ? '3 Thirds' : '4 Quarters';
  const fairnessLabel = useSeasonFairness
    ? 'Balancing with Season-to-Date minutes & specialist roles'
    : 'Balancing within this match only';
  const subPlanLabel = useAutoPlanSubs
    ? `Auto-planning staggered timed subs inside each period (${periodMins}m)`
    : 'Between-period rotation only';
  if (
    !confirm(
      `Automatically schedule fair playing time and position rotation across ${periodWord} for ${team.name} (${match.formation})?\n\n• Mode: ${fairnessLabel}\n• Substitutions: ${subPlanLabel}`
    )
  ) {
    return;
  }

  const shapeByPeriod = {};
  const unavailableByPeriod = {};
  periods.forEach(q => {
    const qObj = getQuarterLineupDoc(q);
    shapeByPeriod[q] = qObj.tacticalShape;
    unavailableByPeriod[q] = qObj.unavailablePlayers || [];
  });

  const { lineupsByPeriod, skippedPeriods } = generateFairPeriodLineups({
    playerNames,
    preferredMap,
    periods,
    format: match.formation || '7v7',
    shapeByPeriod,
    defaultShape: match.tacticalShape,
    unavailableByPeriod,
    seasonSeed,
    planInPeriodSubs: useAutoPlanSubs,
    periodMins
  });

  let totalAutoSubs = 0;
  for (const q of periods) {
    if (skippedPeriods.includes(q)) {
      alert(
        `Warning: ${getPeriodLongLabel(q, periodCount)} has fewer than ${teamSize} available players. Skipping auto-fill.`
      );
      continue;
    }
    const generated = lineupsByPeriod[q];
    if (!generated) continue;
    const periodSwaps = generated.swaps || [];
    totalAutoSubs += periodSwaps.length;
    await saveQuarterLineup(q, {
      tacticalShape: generated.tacticalShape,
      lineup: generated.lineup,
      unavailablePlayers: unavailableByPeriod[q] || [],
      swaps: periodSwaps
    });
  }

  if (typeof window.renderMatchTimer === 'function') {
    window.renderMatchTimer();
  }
  const subSummary =
    totalAutoSubs > 0 ? ` with ${totalAutoSubs} staggered timed sub(s) planned` : '';
  alert(`✨ Auto-fair lineup generated across ${periodWord} for ${team.name}${subSummary}!`);
}

export async function copyPreviousQuarter() {
  if (!canEditCurrentTeam()) return;
  const q = appState.currentQuarter;
  if (q === 1) return alert('Select Period 2, 3, or 4 to copy from the previous period.');
  const prevQ = getQuarterLineupDoc(q - 1);
  await saveQuarterLineup(q, {
    tacticalShape: prevQ.tacticalShape,
    lineup: { ...(prevQ.lineup || {}) },
    unavailablePlayers: [...(prevQ.unavailablePlayers || [])],
    swaps: []
  });
}
