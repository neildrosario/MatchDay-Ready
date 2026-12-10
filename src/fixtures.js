import {
  appState,
  getActiveUserProfile,
  getSelectedTeam,
  getClubSeasonsState,
  selectSeason,
  selectTeamAndDate,
  saveFixture,
  deleteFixture,
  FIXTURE_COMPETITIONS,
  classifyAndSortFixtures,
  computeSeasonSummary,
  countLoggedTeamGoals,
  formatFixtureDateShort,
  formatFixtureWhatsAppText,
  getRsvpForContext,
  summarizeRsvpResponses
} from './db.js';
import { canEditTeam, isClubAdmin } from './permissions.js';

let fixtureFilter = 'all'; // 'all' | 'upcoming' | 'results'
let fixtureTeamScope = 'team'; // 'team' | 'all'
let editingMatchId = '';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getEditableTeams() {
  const activeProfile = getActiveUserProfile();
  const baseTeams = appState.teams.length > 0 ? appState.teams : appState.allClubTeams;
  if (appState.mode === 'local' && !appState.userProfile) return baseTeams;
  return baseTeams.filter(t => canEditTeam(activeProfile, t, appState.allClubTeams));
}

function canEditAnyFixtureInScope() {
  const editableTeams = getEditableTeams();
  if (fixtureTeamScope === 'all') return editableTeams.length > 0;
  const selected = getSelectedTeam();
  return editableTeams.some(t => t.teamId === selected.teamId);
}

export function setFixtureFilter(filter) {
  fixtureFilter = ['all', 'upcoming', 'results'].includes(filter) ? filter : 'all';
  renderFixturesCalendar();
}

export function setFixtureTeamScope(scope) {
  fixtureTeamScope = scope === 'all' ? 'all' : 'team';
  renderFixturesCalendar();
}

export function onSeasonSelectChange(seasonId) {
  selectSeason(seasonId);
}

export function openFixtureOnPitch(teamId, dateStr) {
  selectTeamAndDate(teamId, dateStr);
  if (typeof window.switchView === 'function') {
    window.switchView('pitch');
  }
}

function renderFixtureCardHtml(f, { showTeamBadge, canEdit }) {
  const teamObj = appState.allClubTeams.find(t => t.teamId === f.teamId);
  const teamName = teamObj ? teamObj.name : f.teamId;
  const dateShort = formatFixtureDateShort(f.date);

  const venueBadge =
    f.venueType === 'AWAY'
      ? `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40">✈️ AWAY</span>`
      : f.venueType === 'NEUTRAL'
      ? `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">⚖️ NEUTRAL</span>`
      : `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">🏠 HOME</span>`;

  const compBadge = `<span class="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">${escapeHtml(
    f.competition || 'League'
  )}</span>`;

  const teamBadge = showTeamBadge
    ? `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">🛡️ ${escapeHtml(
        teamName
      )}</span>`
    : '';

  const hasScore = f.teamScore !== null && f.oppScore !== null;
  let rightStatusHtml = '';
  if (f.status === 'postponed') {
    rightStatusHtml = `<span class="text-[10px] font-extrabold px-2 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">POSTPONED</span>`;
  } else if (f.status === 'cancelled') {
    rightStatusHtml = `<span class="text-[10px] font-extrabold px-2 py-1 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">CANCELLED</span>`;
  } else if (hasScore) {
    const outcomeClass =
      f.outcome === 'W'
        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
        : f.outcome === 'L'
        ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
        : 'bg-amber-500/20 text-amber-300 border-amber-500/50';
    rightStatusHtml = `
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="font-mono font-extrabold text-sm text-white bg-slate-900 px-2 py-0.5 rounded border border-slate-700">${f.teamScore} – ${f.oppScore}</span>
        <span class="text-[10px] font-extrabold w-5 h-5 rounded flex items-center justify-center border ${outcomeClass}">${f.outcome}</span>
      </div>`;
  } else if (f.isUpcoming) {
    rightStatusHtml = `<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-emerald-300 border border-emerald-500/30 shrink-0">${
      f.kickoffTime ? `🕒 ${escapeHtml(f.kickoffTime)}` : 'Scheduled'
    }</span>`;
  } else {
    rightStatusHtml = `<span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-700 shrink-0">${
      f.loggedGoals > 0 ? `⚽ ${f.loggedGoals} logged` : 'No score'
    }</span>`;
  }

  const isSelectedNow = f.teamId === appState.selectedTeamId && f.date === appState.selectedDate;
  const borderClass = isSelectedNow
    ? 'border-emerald-500/70'
    : f.status === 'cancelled'
    ? 'border-rose-500/30 opacity-70'
    : f.status === 'postponed'
    ? 'border-amber-500/40'
    : 'border-slate-700';

  const rsvpDoc = getRsvpForContext({
    dateStr: f.date,
    teamId: f.teamId,
    ageGroup: teamObj?.ageGroup || ''
  });
  const rsvpSummary = rsvpDoc ? summarizeRsvpResponses(rsvpDoc) : null;
  const rsvpBadgeHtml = rsvpSummary
    ? `<div class="text-[10px] text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 rounded px-2 py-0.5 inline-flex items-center gap-1.5 mt-1">
         <span>📲 RSVP:</span>
         <strong>✅ ${rsvpSummary.inCount}</strong>
         <span class="text-amber-300">❓ ${rsvpSummary.maybeCount}</span>
         <span class="text-rose-300">❌ ${rsvpSummary.outCount}</span>
       </div>`
    : '';

  return `
    <div class="bg-slate-800/95 border ${borderClass} rounded-lg p-3 space-y-2 text-xs shadow">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0 space-y-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-extrabold text-emerald-400 text-[11px]">📅 ${escapeHtml(dateShort)}</span>
            ${
              f.kickoffTime && !f.isUpcoming
                ? `<span class="text-[10px] text-slate-400">🕒 ${escapeHtml(f.kickoffTime)}</span>`
                : ''
            }
            ${venueBadge}
            ${compBadge}
            ${teamBadge}
          </div>
          <div class="font-bold text-white text-sm truncate">
            ${f.opposition ? `vs ${escapeHtml(f.opposition)}` : 'Opposition TBC'}
          </div>
          ${
            f.venue
              ? `<div class="text-[11px] text-slate-400 truncate">📍 ${escapeHtml(f.venue)}</div>`
              : ''
          }
          ${rsvpBadgeHtml}
          ${
            f.scoreNotes
              ? `<div class="text-[10px] text-slate-300 italic bg-slate-900/60 px-2 py-1 rounded border border-slate-700/70">${escapeHtml(
                  f.scoreNotes
                )}</div>`
              : ''
          }
        </div>
        ${rightStatusHtml}
      </div>

      <div class="flex items-center gap-1.5 pt-1.5 border-t border-slate-700/70">
        <button type="button" data-open-pitch-team="${escapeHtml(f.teamId)}" data-open-pitch-date="${escapeHtml(
          f.date
        )}" class="fixture-open-pitch-btn flex-1 bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 border border-emerald-500/40 py-1.5 px-2 rounded font-bold text-[11px] transition">
          🏟️ ${isSelectedNow ? 'Active on Pitch' : 'Open Pitch'}
        </button>
        ${
          f.isUpcoming && (canEdit || rsvpDoc)
            ? `<button type="button" onclick="openRsvpManagerModal({ scope: 'team', teamId: '${escapeHtml(
                f.teamId
              )}', dateStr: '${escapeHtml(
                f.date
              )}' })" class="bg-sky-600/25 hover:bg-sky-600/40 text-sky-200 border border-sky-500/40 py-1.5 px-2 rounded font-bold text-[11px]" title="Parent Availability Check-In Link">
                📲 RSVP
              </button>`
            : ''
        }
        ${
          canEdit
            ? `<button type="button" data-edit-fixture="${escapeHtml(
                f.matchId
              )}" class="fixture-edit-btn bg-slate-700 hover:bg-slate-600 text-slate-200 py-1.5 px-2.5 rounded font-semibold text-[11px]">
                ${hasScore || !f.isUpcoming ? '📝 Score / Edit' : '✏️ Edit'}
              </button>
              <button type="button" data-del-fixture="${escapeHtml(
                f.matchId
              )}" data-del-label="${escapeHtml(
                `${dateShort}${f.opposition ? ' vs ' + f.opposition : ''}`
              )}" class="fixture-del-btn bg-rose-600/20 hover:bg-rose-600/35 text-rose-300 border border-rose-500/30 py-1.5 px-2 rounded font-bold text-[11px]" title="Delete Fixture">✕</button>`
            : ''
        }
      </div>
    </div>
  `;
}

export function renderFixturesCalendar() {
  const seasonSelect = document.getElementById('fixturesSeasonSelect');
  const archivedBadge = document.getElementById('fixturesSeasonArchivedBadge');
  const summaryGrid = document.getElementById('fixturesSummaryGrid');
  const filterBar = document.getElementById('fixturesFilterBar');
  const listContainer = document.getElementById('fixturesListContainer');
  const addBtn = document.getElementById('fixturesAddBtn');
  const scopeTeamBtn = document.getElementById('fixturesScopeTeamBtn');
  const scopeAllBtn = document.getElementById('fixturesScopeAllBtn');
  const scopeToggleWrap = document.getElementById('fixturesScopeToggleWrap');

  if (!listContainer) return;

  const { seasons, activeSeasonId, selectedSeasonId, isSelectedSeasonArchived } =
    getClubSeasonsState();
  const activeProfile = getActiveUserProfile();
  const selectedTeam = getSelectedTeam();
  const accessibleTeams = appState.teams.length > 0 ? appState.teams : appState.allClubTeams;
  const accessibleTeamIds = accessibleTeams.map(t => t.teamId);

  if (accessibleTeams.length <= 1) {
    fixtureTeamScope = 'team';
  }
  if (scopeToggleWrap) {
    scopeToggleWrap.classList.toggle('hidden', accessibleTeams.length <= 1);
  }
  if (scopeTeamBtn && scopeAllBtn) {
    const activeCls = 'flex-1 py-1 px-2 rounded font-bold text-[11px] bg-emerald-600 text-white shadow';
    const inactiveCls = 'flex-1 py-1 px-2 rounded font-semibold text-[11px] text-slate-400 hover:text-slate-200';
    scopeTeamBtn.className = fixtureTeamScope === 'team' ? activeCls : inactiveCls;
    scopeTeamBtn.textContent = `🛡️ ${selectedTeam.name || 'Team'}`;
    scopeAllBtn.className = fixtureTeamScope === 'all' ? activeCls : inactiveCls;
    scopeAllBtn.textContent = `🏟️ All Teams (${accessibleTeams.length})`;
  }

  // Season Selector dropdown
  if (seasonSelect) {
    const options = seasons.map(s => {
      const isAct = s.seasonId === activeSeasonId;
      const suffix = s.archived ? ' (Archived)' : isAct ? ' (Active)' : '';
      const sel = selectedSeasonId === s.seasonId ? 'selected' : '';
      return `<option value="${escapeHtml(s.seasonId)}" ${sel}>🗓️ ${escapeHtml(s.label)}${suffix}</option>`;
    });
    options.push(
      `<option value="ALL" ${selectedSeasonId === 'ALL' ? 'selected' : ''}>📚 All Seasons</option>`
    );
    seasonSelect.innerHTML = options.join('');
  }

  if (archivedBadge) {
    archivedBadge.classList.toggle('hidden', !isSelectedSeasonArchived);
  }

  const targetTeamId = fixtureTeamScope === 'all' ? 'ALL' : selectedTeam.teamId;
  const { upcoming, results, all } = classifyAndSortFixtures({
    matches: appState.allMatches || {},
    lineupsByMatch: appState.lineupsByMatch || {},
    teamId: targetTeamId,
    accessibleTeamIds,
    seasonId: selectedSeasonId,
    seasons,
    activeSeasonId
  });

  const summary = computeSeasonSummary(all);

  // Add Fixture CTA visibility (RBAC + archived season guard)
  const canCreate = canEditAnyFixtureInScope() && !isSelectedSeasonArchived;
  if (addBtn) {
    addBtn.classList.toggle('hidden', !canCreate);
  }

  // Season Record KPI Strip
  if (summaryGrid) {
    const gdLabel = summary.goalDiff > 0 ? `+${summary.goalDiff}` : String(summary.goalDiff);
    summaryGrid.innerHTML = `
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold text-white">${summary.played}</div>
        <div class="text-[9.5px] text-slate-400 font-semibold">Played</div>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold text-emerald-400">${summary.wins}-${summary.draws}-${summary.losses}</div>
        <div class="text-[9.5px] text-slate-400 font-semibold">W–D–L</div>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold text-sky-400">${summary.goalsFor}:${summary.goalsAgainst}</div>
        <div class="text-[9.5px] text-slate-400 font-semibold">Goals (${gdLabel})</div>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold text-amber-400">${summary.upcomingCount}</div>
        <div class="text-[9.5px] text-slate-400 font-semibold">Upcoming</div>
      </div>
    `;
  }

  // Filter Pills
  if (filterBar) {
    const pills = [
      { key: 'all', label: `All (${all.length})` },
      { key: 'upcoming', label: `Upcoming (${upcoming.length})` },
      { key: 'results', label: `Results (${results.length})` }
    ];
    filterBar.innerHTML = pills
      .map(p => {
        const active = fixtureFilter === p.key;
        const cls = active
          ? 'flex-1 py-1.5 px-2 rounded-lg font-bold text-[11px] bg-emerald-600 text-white shadow'
          : 'flex-1 py-1.5 px-2 rounded-lg font-semibold text-[11px] bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700';
        return `<button type="button" onclick="setFixtureFilter('${p.key}')" class="${cls}">${p.label}</button>`;
      })
      .join('');
  }

  // Render grouped sections
  const showTeamBadge = fixtureTeamScope === 'all';
  const editableCheck = f => {
    if (appState.mode === 'local' && !appState.userProfile) return true;
    return canEditTeam(activeProfile, f.teamId, appState.allClubTeams);
  };

  let html = '';

  if (fixtureFilter === 'all' || fixtureFilter === 'upcoming') {
    if (upcoming.length > 0) {
      html += `
        <div class="space-y-2">
          <div class="flex items-center justify-between px-0.5">
            <h4 class="text-[11px] font-bold uppercase tracking-wider text-emerald-400">📅 Upcoming Fixtures (${upcoming.length})</h4>
          </div>
          ${upcoming
            .map(f => renderFixtureCardHtml(f, { showTeamBadge, canEdit: editableCheck(f) }))
            .join('')}
        </div>`;
    } else if (fixtureFilter === 'upcoming') {
      html += `
        <div class="bg-slate-800/80 border border-slate-700 rounded-lg p-5 text-center space-y-1.5">
          <div class="text-xl">📅</div>
          <div class="text-xs font-bold text-white">No Upcoming Fixtures Scheduled</div>
          <p class="text-[11px] text-slate-400">Tap <strong>+ Schedule Fixture</strong> above to add your next match with kick-off time, venue, and Home/Away details.</p>
        </div>`;
    }
  }

  if (fixtureFilter === 'all' || fixtureFilter === 'results') {
    if (results.length > 0) {
      html += `
        <div class="space-y-2">
          <div class="flex items-center justify-between px-0.5">
            <h4 class="text-[11px] font-bold uppercase tracking-wider text-sky-300">🏁 Results &amp; Past Matches (${results.length})</h4>
          </div>
          ${results
            .map(f => renderFixtureCardHtml(f, { showTeamBadge, canEdit: editableCheck(f) }))
            .join('')}
        </div>`;
    } else if (fixtureFilter === 'results') {
      html += `
        <div class="bg-slate-800/80 border border-slate-700 rounded-lg p-5 text-center space-y-1.5">
          <div class="text-xl">🏁</div>
          <div class="text-xs font-bold text-white">No Results Recorded Yet</div>
          <p class="text-[11px] text-slate-400">Matches with final scores or past match dates for this season will appear here.</p>
        </div>`;
    }
  }

  if (!html) {
    html = `
      <div class="bg-slate-800/80 border border-slate-700 rounded-lg p-5 text-center space-y-2">
        <div class="text-2xl">🗓️</div>
        <div class="text-xs font-bold text-white">No Fixtures in This Season Yet</div>
        <p class="text-[11px] text-slate-400 leading-relaxed">
          Schedule upcoming League, Cup, or Friendly matches with kick-off times and venues—or tap any saved match on the Pitch to track scorelines automatically.
        </p>
        ${
          canCreate
            ? `<button type="button" onclick="openFixtureModal()" class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-lg shadow mt-1">
                + Schedule First Fixture
              </button>`
            : ''
        }
      </div>`;
  }

  // Admin quick shortcut to manage / archive seasons
  if (isClubAdmin(activeProfile)) {
    html += `
      <div class="pt-1 text-center">
        <button type="button" onclick="openSeasonAdminFromFixtures()" class="text-[11px] text-purple-300 hover:text-purple-200 underline font-semibold">
          🎓 Manage or Archive Club Seasons in Admin →
        </button>
      </div>`;
  }

  listContainer.innerHTML = html;

  // Bind card actions
  listContainer.querySelectorAll('.fixture-open-pitch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      openFixtureOnPitch(
        btn.getAttribute('data-open-pitch-team'),
        btn.getAttribute('data-open-pitch-date')
      );
    });
  });

  listContainer.querySelectorAll('.fixture-edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      openFixtureModal(btn.getAttribute('data-edit-fixture'));
    });
  });

  listContainer.querySelectorAll('.fixture-del-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const mId = btn.getAttribute('data-del-fixture');
      const label = btn.getAttribute('data-del-label') || 'this fixture';
      if (!confirm(`Delete fixture (${label}) and any saved lineups for it?`)) return;
      try {
        await deleteFixture(mId);
      } catch (err) {
        alert(err.message || 'Could not delete fixture.');
      }
    });
  });
}

export function openSeasonAdminFromFixtures() {
  if (typeof window.setAdminSubTab === 'function') {
    window.setAdminSubTab('season');
  }
  if (typeof window.switchView === 'function') {
    window.switchView('admin');
  }
}

export async function copyFixturesWhatsApp() {
  const { seasons, activeSeasonId, selectedSeasonId, selectedSeason } = getClubSeasonsState();
  const selectedTeam = getSelectedTeam();
  const accessibleTeams = appState.teams.length > 0 ? appState.teams : appState.allClubTeams;
  const targetTeamId = fixtureTeamScope === 'all' ? 'ALL' : selectedTeam.teamId;

  const { upcoming } = classifyAndSortFixtures({
    matches: appState.allMatches || {},
    lineupsByMatch: appState.lineupsByMatch || {},
    teamId: targetTeamId,
    accessibleTeamIds: accessibleTeams.map(t => t.teamId),
    seasonId: selectedSeasonId,
    seasons,
    activeSeasonId
  });

  const text = formatFixtureWhatsAppText({
    clubName: appState.club?.shortName || appState.club?.name || 'Club',
    teamName: fixtureTeamScope === 'all' ? 'All Teams' : selectedTeam.name,
    seasonLabel: selectedSeason?.label || 'All Seasons',
    fixtures: upcoming,
    allClubTeams: appState.allClubTeams
  });

  try {
    await navigator.clipboard.writeText(text);
    alert('📋 Upcoming fixture schedule copied to clipboard for WhatsApp!');
  } catch (_) {
    prompt('Copy this fixture schedule for WhatsApp:', text);
  }
}

/* --------------------------------------------------------------------------
   Fixture Create / Edit & Scoreline Modal (#fixtureModal)
   -------------------------------------------------------------------------- */
export function setFixtureVenueTypeUI(venueType) {
  const input = document.getElementById('fixtureVenueTypeInput');
  if (input) input.value = venueType;
  ['HOME', 'AWAY', 'NEUTRAL'].forEach(vt => {
    const btn = document.getElementById(`fixtureVenueBtn-${vt}`);
    if (!btn) return;
    const active = vt === venueType;
    btn.className = active
      ? 'flex-1 py-1.5 px-2 rounded font-bold text-[11px] bg-emerald-600 text-white shadow'
      : 'flex-1 py-1.5 px-2 rounded font-semibold text-[11px] bg-slate-900 text-slate-400 border border-slate-700 hover:text-slate-200';
  });
}

export function openFixtureModal(matchId = '') {
  const editableTeams = getEditableTeams();
  if (editableTeams.length === 0) {
    return alert('Read-only viewers cannot create or edit fixtures.');
  }

  editingMatchId = matchId || '';
  const existing = editingMatchId ? appState.allMatches[editingMatchId] : null;
  const { seasons, activeSeasonId, selectedSeasonId } = getClubSeasonsState();

  const titleEl = document.getElementById('fixtureModalTitle');
  const teamSel = document.getElementById('fixtureTeamSelect');
  const dateInput = document.getElementById('fixtureDateInput');
  const timeInput = document.getElementById('fixtureTimeInput');
  const oppInput = document.getElementById('fixtureOppositionInput');
  const venueInput = document.getElementById('fixtureVenueInput');
  const compSel = document.getElementById('fixtureCompetitionSelect');
  const seasonSel = document.getElementById('fixtureSeasonSelect');
  const statusSel = document.getElementById('fixtureStatusSelect');
  const teamScoreInput = document.getElementById('fixtureTeamScoreInput');
  const oppScoreInput = document.getElementById('fixtureOppScoreInput');
  const notesInput = document.getElementById('fixtureScoreNotesInput');
  const syncGoalsBtn = document.getElementById('fixtureSyncGoalsBtn');
  const saveBtn = document.getElementById('fixtureSaveBtn');

  if (titleEl) {
    titleEl.textContent = existing ? '✏️ Edit Fixture & Scoreline' : '📅 Schedule New Fixture';
  }
  if (saveBtn) {
    saveBtn.textContent = existing ? '💾 Save Fixture Changes' : '📅 Save Fixture';
  }

  if (teamSel) {
    const defaultTeamId = existing?.teamId || getSelectedTeam().teamId;
    teamSel.innerHTML = editableTeams
      .map(
        t =>
          `<option value="${escapeHtml(t.teamId)}" ${
            t.teamId === defaultTeamId ? 'selected' : ''
          }>🛡️ ${escapeHtml(t.name)} (${escapeHtml(t.ageGroup || '')})</option>`
      )
      .join('');
  }

  if (dateInput) {
    dateInput.value = existing?.date || appState.selectedDate || new Date().toISOString().slice(0, 10);
  }
  if (timeInput) timeInput.value = existing?.kickoffTime || '';
  if (oppInput) oppInput.value = existing?.opposition || '';
  if (venueInput) venueInput.value = existing?.venue || '';

  setFixtureVenueTypeUI(existing?.venueType || 'HOME');

  if (compSel) {
    const curComp = existing?.competition || 'League';
    compSel.innerHTML = FIXTURE_COMPETITIONS.map(
      c => `<option value="${escapeHtml(c)}" ${c === curComp ? 'selected' : ''}>${escapeHtml(c)}</option>`
    ).join('');
  }

  if (seasonSel) {
    const defaultSeason =
      existing?.seasonId ||
      (selectedSeasonId && selectedSeasonId !== 'ALL' ? selectedSeasonId : activeSeasonId);
    seasonSel.innerHTML = seasons
      .map(s => {
        const sel = s.seasonId === defaultSeason ? 'selected' : '';
        const tag = s.archived ? ' (Archived)' : s.seasonId === activeSeasonId ? ' (Active)' : '';
        return `<option value="${escapeHtml(s.seasonId)}" ${sel}>${escapeHtml(s.label)}${tag}</option>`;
      })
      .join('');
  }

  if (statusSel) {
    statusSel.value = existing?.fixtureStatus || 'scheduled';
  }
  if (teamScoreInput) {
    teamScoreInput.value =
      existing?.teamScore !== null && existing?.teamScore !== undefined ? String(existing.teamScore) : '';
  }
  if (oppScoreInput) {
    oppScoreInput.value =
      existing?.oppScore !== null && existing?.oppScore !== undefined ? String(existing.oppScore) : '';
  }
  if (notesInput) {
    notesInput.value = existing?.scoreNotes || '';
  }

  if (syncGoalsBtn) {
    const loggedGoals = existing ? countLoggedTeamGoals(existing.matchId, appState.lineupsByMatch) : 0;
    syncGoalsBtn.classList.toggle('hidden', loggedGoals <= 0);
    syncGoalsBtn.textContent = `⚡ Sync Logged Goals (${loggedGoals})`;
    syncGoalsBtn.dataset.loggedGoals = String(loggedGoals);
  }

  document.getElementById('fixtureModal')?.classList.remove('hidden');
}

export function closeFixtureModal() {
  editingMatchId = '';
  document.getElementById('fixtureModal')?.classList.add('hidden');
}

export function syncLoggedGoalsToFixtureForm() {
  const btn = document.getElementById('fixtureSyncGoalsBtn');
  const teamScoreInput = document.getElementById('fixtureTeamScoreInput');
  const statusSel = document.getElementById('fixtureStatusSelect');
  if (!btn || !teamScoreInput) return;
  teamScoreInput.value = btn.dataset.loggedGoals || '0';
  if (statusSel && statusSel.value === 'scheduled') {
    statusSel.value = 'completed';
  }
}

export async function handleSaveFixtureSubmit(event) {
  if (event) event.preventDefault();
  const teamId = document.getElementById('fixtureTeamSelect')?.value;
  const date = document.getElementById('fixtureDateInput')?.value;
  const kickoffTime = document.getElementById('fixtureTimeInput')?.value || '';
  const venueType = document.getElementById('fixtureVenueTypeInput')?.value || 'HOME';
  const opposition = document.getElementById('fixtureOppositionInput')?.value || '';
  const venue = document.getElementById('fixtureVenueInput')?.value || '';
  const competition = document.getElementById('fixtureCompetitionSelect')?.value || 'League';
  const seasonId = document.getElementById('fixtureSeasonSelect')?.value || '';
  const fixtureStatus = document.getElementById('fixtureStatusSelect')?.value || 'scheduled';
  const teamScore = document.getElementById('fixtureTeamScoreInput')?.value;
  const oppScore = document.getElementById('fixtureOppScoreInput')?.value;
  const scoreNotes = document.getElementById('fixtureScoreNotesInput')?.value || '';

  try {
    await saveFixture({
      prevMatchId: editingMatchId,
      teamId,
      date,
      kickoffTime,
      venueType,
      opposition,
      venue,
      competition,
      seasonId,
      fixtureStatus,
      teamScore,
      oppScore,
      scoreNotes
    });
    closeFixtureModal();
    renderFixturesCalendar();
  } catch (err) {
    alert(err.message || 'Could not save fixture.');
  }
}
