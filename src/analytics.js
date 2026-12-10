import html2canvas from 'html2canvas';
import {
  appState,
  getActiveUserProfile,
  getSelectedTeam,
  getClubSeasonsState,
  selectSeason,
  selectTeam,
  computeTeamAnalytics,
  computeClubDevOfficerAnalytics,
  generateTeamAnalyticsCsv,
  generateClubDevOfficerCsv
} from './db.js';
import {
  canViewStatsTab,
  canViewAnalyticsTab,
  canViewDevOfficerView
} from './permissions.js';

let activeStatsSubTab = 'roster'; // 'roster' | 'team' | 'dev'
let activeLeaderboardTab = 'scorers'; // 'scorers' | 'assists' | 'stars'
let devLeaderboardTab = 'scorers'; // 'scorers' | 'assists' | 'stars'
let devAgeGroupFilter = 'ALL';
let activePlayerCardData = null;

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fairnessColorClasses(score) {
  if (score >= 85) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/15';
  if (score >= 70) return 'text-amber-300 border-amber-500/40 bg-amber-500/15';
  return 'text-rose-300 border-rose-500/40 bg-rose-500/15';
}

function resolveAllowedStatsSubTab(profile) {
  const canRoster = canViewStatsTab(profile);
  const canTeam = canViewAnalyticsTab(profile);
  const canDev = canViewDevOfficerView(profile);

  if (activeStatsSubTab === 'dev' && canDev) return 'dev';
  if (activeStatsSubTab === 'team' && canTeam) return 'team';
  if (activeStatsSubTab === 'roster' && canRoster) return 'roster';

  if (canRoster) return 'roster';
  if (canDev) return 'dev';
  if (canTeam) return 'team';
  return 'roster';
}

export function setStatsSubTab(tab) {
  const profile = getActiveUserProfile();
  if (tab === 'dev' && !canViewDevOfficerView(profile)) return;
  if (tab === 'team' && !canViewAnalyticsTab(profile)) return;
  if (tab === 'roster' && !canViewStatsTab(profile)) return;
  activeStatsSubTab = tab;
  renderStatsAnalyticsShell();
}

export function setAnalyticsLeaderboardTab(tab) {
  activeLeaderboardTab = ['scorers', 'assists', 'stars'].includes(tab) ? tab : 'scorers';
  renderTeamAnalyticsPanel();
}

export function setDevLeaderboardTab(tab) {
  devLeaderboardTab = ['scorers', 'assists', 'stars'].includes(tab) ? tab : 'scorers';
  renderDevOfficerPanel();
}

export function setDevAgeGroupFilter(ag) {
  devAgeGroupFilter = ag || 'ALL';
  renderDevOfficerPanel();
}

export function onAnalyticsSeasonChange(seasonId) {
  selectSeason(seasonId);
}

export async function inspectTeamFromDevOfficer(teamId) {
  if (!teamId) return;
  await selectTeam(teamId);
  activeStatsSubTab = 'team';
  renderStatsAnalyticsShell();
}

export function renderStatsAnalyticsShell() {
  const profile = getActiveUserProfile();
  const canRoster = canViewStatsTab(profile);
  const canTeam = canViewAnalyticsTab(profile);
  const canDev = canViewDevOfficerView(profile);

  activeStatsSubTab = resolveAllowedStatsSubTab(profile);

  const subtabBar = document.getElementById('statsSubtabBar');
  const rosterPanel = document.getElementById('statsRosterPanel');
  const teamPanel = document.getElementById('analyticsTeamPanel');
  const devPanel = document.getElementById('analyticsDevOfficerPanel');

  const visibleTabCount = [canRoster, canTeam, canDev].filter(Boolean).length;
  if (subtabBar) {
    subtabBar.classList.toggle('hidden', visibleTabCount <= 1);
    if (visibleTabCount > 1) {
      const btn = (key, label, activeColor = 'bg-emerald-600 text-white shadow') => {
        const active = activeStatsSubTab === key;
        const cls = active
          ? `flex-1 py-1.5 px-2 text-center font-bold text-[11px] rounded ${activeColor} whitespace-nowrap`
          : 'flex-1 py-1.5 px-2 text-center font-semibold text-[11px] rounded bg-slate-900 text-slate-400 hover:text-slate-200 whitespace-nowrap';
        return `<button type="button" onclick="setStatsSubTab('${key}')" class="${cls}">${label}</button>`;
      };
      const items = [];
      if (canRoster) items.push(btn('roster', '📊 Squad & Mins'));
      if (canTeam) items.push(btn('team', '📈 Analytics', 'bg-indigo-600 text-white shadow'));
      if (canDev) items.push(btn('dev', '🎓 Dev Officer', 'bg-amber-600 text-white shadow'));
      subtabBar.innerHTML = items.join('');
    }
  }

  if (rosterPanel) rosterPanel.classList.toggle('hidden', activeStatsSubTab !== 'roster');
  if (teamPanel) teamPanel.classList.toggle('hidden', activeStatsSubTab !== 'team');
  if (devPanel) devPanel.classList.toggle('hidden', activeStatsSubTab !== 'dev');

  if (activeStatsSubTab === 'team' && canTeam) {
    renderTeamAnalyticsPanel();
  } else if (activeStatsSubTab === 'dev' && canDev) {
    renderDevOfficerPanel();
  }
}

function buildSeasonOptionsHtml(seasons, activeSeasonId, selectedSeasonId) {
  const opts = seasons.map(s => {
    const suffix = s.archived ? ' (Archived)' : s.seasonId === activeSeasonId ? ' (Active)' : '';
    const sel = selectedSeasonId === s.seasonId ? 'selected' : '';
    return `<option value="${escapeHtml(s.seasonId)}" ${sel}>🗓️ ${escapeHtml(s.label)}${suffix}</option>`;
  });
  opts.push(
    `<option value="ALL" ${selectedSeasonId === 'ALL' ? 'selected' : ''}>📚 All Seasons (All-Time)</option>`
  );
  return opts.join('');
}

function getCurrentTeamAnalyticsContext() {
  const team = getSelectedTeam();
  const { seasons, activeSeasonId, selectedSeasonId, selectedSeason } = getClubSeasonsState();
  const data = computeTeamAnalytics({
    team,
    players: appState.players || [],
    matches: appState.allMatches || {},
    lineupsByMatch: appState.lineupsByMatch || {},
    seasons,
    activeSeasonId,
    seasonId: selectedSeasonId
  });
  return {
    data,
    seasons,
    activeSeasonId,
    selectedSeasonId,
    seasonLabel: selectedSeason?.label || 'All Seasons',
    clubName: appState.club?.shortName || appState.club?.name || 'Club'
  };
}

function getCurrentDevOfficerContext() {
  const { seasons, activeSeasonId, selectedSeasonId, selectedSeason } = getClubSeasonsState();
  const data = computeClubDevOfficerAnalytics({
    teams: appState.allClubTeams || [],
    players: appState.players || [],
    matches: appState.allMatches || {},
    lineupsByMatch: appState.lineupsByMatch || {},
    seasons,
    activeSeasonId,
    seasonId: selectedSeasonId
  });
  return {
    data,
    seasons,
    activeSeasonId,
    selectedSeasonId,
    seasonLabel: selectedSeason?.label || 'All Seasons',
    clubName: appState.club?.shortName || appState.club?.name || 'Club'
  };
}

export function renderTeamAnalyticsPanel() {
  const container = document.getElementById('analyticsTeamPanel');
  if (!container) return;
  if (!canViewAnalyticsTab(getActiveUserProfile())) {
    container.innerHTML = '';
    return;
  }

  const { data, seasons, activeSeasonId, selectedSeasonId } = getCurrentTeamAnalyticsContext();
  const { team, playerCards, leaderboards, summary, underPlayedPlayers } = data;
  const rec = summary.seasonRecord;
  const maxMins = Math.max(1, summary.maxMins);
  const avgPctOfMax = Math.min(100, Math.round((summary.avgMinsPerPlayer / maxMins) * 100));

  // Fairness Bar Chart Rows
  const chartRowsHtml =
    playerCards.length === 0
      ? `<p class="text-[11px] text-slate-400 italic py-2">No players in ${escapeHtml(team.name)} yet.</p>`
      : playerCards
          .map(p => {
            const gkW = (p.GK / maxMins) * 100;
            const defW = (p.DEF / maxMins) * 100;
            const midW = (p.MID / maxMins) * 100;
            const attW = (p.ATT / maxMins) * 100;
            const tierBadge =
              p.fairnessTier === 'under'
                ? `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">⚠️ ${p.fairnessPct}%</span>`
                : p.fairnessTier === 'high'
                ? `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40">${p.fairnessPct}%</span>`
                : p.fairnessTier === 'balanced'
                ? `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">${p.fairnessPct}%</span>`
                : `<span class="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-900 text-slate-500 border border-slate-700">0m</span>`;

            return `
              <button type="button" data-open-player-card="${escapeHtml(p.playerId)}" class="analytics-player-card-trigger w-full text-left bg-slate-900/60 hover:bg-slate-900 border border-slate-700/80 rounded-lg p-2 space-y-1 transition">
                <div class="flex items-center justify-between gap-2 text-[11px]">
                  <span class="font-bold text-white truncate">${escapeHtml(p.name)}</span>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="font-mono font-bold text-emerald-400">${p.totalMins}m</span>
                    ${tierBadge}
                  </div>
                </div>
                <div class="relative w-full h-2.5 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                  ${gkW > 0 ? `<div style="width:${gkW.toFixed(2)}%" class="h-full bg-purple-500" title="GK ${p.GK}m"></div>` : ''}
                  ${defW > 0 ? `<div style="width:${defW.toFixed(2)}%" class="h-full bg-sky-500" title="DEF ${p.DEF}m"></div>` : ''}
                  ${midW > 0 ? `<div style="width:${midW.toFixed(2)}%" class="h-full bg-amber-500" title="MID ${p.MID}m"></div>` : ''}
                  ${attW > 0 ? `<div style="width:${attW.toFixed(2)}%" class="h-full bg-rose-500" title="ATT ${p.ATT}m"></div>` : ''}
                  ${
                    summary.avgMinsPerPlayer > 0
                      ? `<div style="left:${avgPctOfMax}%" class="absolute top-0 bottom-0 w-0.5 bg-white/80 pointer-events-none" title="Squad Avg: ${summary.avgMinsPerPlayer}m"></div>`
                      : ''
                  }
                </div>
              </button>
            `;
          })
          .join('');

  // Leaderboards
  const lbData =
    activeLeaderboardTab === 'assists'
      ? { list: leaderboards.topAssists, metric: 'ASSISTS', icon: '👟', unit: 'Assists' }
      : activeLeaderboardTab === 'stars'
      ? { list: leaderboards.topStars, metric: 'STARS', icon: '🌟', unit: 'Stars / Saves' }
      : { list: leaderboards.topScorers, metric: 'GOALS', icon: '⚽', unit: 'Goals' };

  const lbRowsHtml =
    lbData.list.length === 0
      ? `<p class="text-[11px] text-slate-400 italic py-2 text-center">No ${lbData.unit.toLowerCase()} logged in this season yet.</p>`
      : lbData.list
          .slice(0, 8)
          .map((p, idx) => {
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
            return `
              <button type="button" data-open-player-card="${escapeHtml(p.playerId)}" class="analytics-player-card-trigger w-full flex items-center justify-between gap-2 bg-slate-900/70 hover:bg-slate-900 px-2.5 py-1.5 rounded border border-slate-700/80 text-xs transition">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="font-bold text-slate-300 w-5 text-center shrink-0">${medal}</span>
                  <span class="font-bold text-white truncate">${escapeHtml(p.name)}</span>
                  <span class="text-[10px] text-slate-400 shrink-0">${p.matchesAppeared}m · ${p.totalMins}m</span>
                </div>
                <span class="font-mono font-extrabold text-emerald-300 shrink-0">${lbData.icon} ${p[lbData.metric]}</span>
              </button>
            `;
          })
          .join('');

  // Player Season Cards Grid
  const cardsGridHtml =
    playerCards.length === 0
      ? `<p class="text-[11px] text-slate-400 italic">No players found.</p>`
      : playerCards
          .map(p => {
            const totalZ = Math.max(1, p.GK + p.DEF + p.MID + p.ATT);
            return `
              <button type="button" data-open-player-card="${escapeHtml(p.playerId)}" class="analytics-player-card-trigger text-left bg-slate-900/80 hover:bg-slate-900 border border-slate-700 rounded-lg p-2.5 space-y-1.5 transition">
                <div class="flex items-start justify-between gap-1">
                  <span class="font-bold text-white text-xs truncate">${escapeHtml(p.name)}</span>
                  <span class="font-mono font-extrabold text-[11px] text-emerald-400 shrink-0">${p.totalMins}m</span>
                </div>
                <div class="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>${p.matchesAppeared} match(es)</span>
                  <span>${p.posDiversityCount} zone(s)</span>
                </div>
                <div class="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden flex">
                  ${p.GK > 0 ? `<div style="width:${(p.GK / totalZ) * 100}%" class="h-full bg-purple-500"></div>` : ''}
                  ${p.DEF > 0 ? `<div style="width:${(p.DEF / totalZ) * 100}%" class="h-full bg-sky-500"></div>` : ''}
                  ${p.MID > 0 ? `<div style="width:${(p.MID / totalZ) * 100}%" class="h-full bg-amber-500"></div>` : ''}
                  ${p.ATT > 0 ? `<div style="width:${(p.ATT / totalZ) * 100}%" class="h-full bg-rose-500"></div>` : ''}
                </div>
                <div class="flex flex-wrap items-center gap-1 text-[9.5px] font-bold">
                  ${p.GOALS > 0 ? `<span class="text-emerald-300">⚽${p.GOALS}</span>` : ''}
                  ${p.ASSISTS > 0 ? `<span class="text-sky-300">👟${p.ASSISTS}</span>` : ''}
                  ${p.STARS > 0 ? `<span class="text-amber-300">🌟${p.STARS}</span>` : ''}
                  ${p.GOALS === 0 && p.ASSISTS === 0 && p.STARS === 0 ? `<span class="text-slate-500 font-normal">Tap for Season Card →</span>` : ''}
                </div>
              </button>
            `;
          })
          .join('');

  const lbPill = (key, label) => {
    const active = activeLeaderboardTab === key;
    return `<button type="button" onclick="setAnalyticsLeaderboardTab('${key}')" class="flex-1 py-1 px-2 rounded font-bold text-[11px] ${
      active ? 'bg-indigo-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
    }">${label}</button>`;
  };

  container.innerHTML = `
    <!-- Header, Season Selector & Coach Exports -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-3 space-y-2.5 text-xs">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <h3 class="text-sm font-bold text-indigo-300 truncate">📈 ${escapeHtml(team.name)} — Season Analytics</h3>
          <p class="text-[11px] text-slate-400">Playing-time fairness, leaderboards, player cards &amp; exports</p>
        </div>
      </div>

      <div class="flex items-center gap-1.5">
        <select onchange="onAnalyticsSeasonChange(this.value)" aria-label="Analytics Season" class="flex-1 bg-slate-900 text-emerald-300 font-bold px-2.5 py-1.5 rounded border border-emerald-500/40 text-xs">
          ${buildSeasonOptionsHtml(seasons, activeSeasonId, selectedSeasonId)}
        </select>
        <button type="button" onclick="exportTeamAnalyticsCsvUI()" class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] px-2.5 py-1.5 rounded shrink-0 shadow" title="Download CSV spreadsheet">
          📥 CSV
        </button>
        <button type="button" onclick="exportTeamAnalyticsPdfUI()" class="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] px-2.5 py-1.5 rounded shrink-0 shadow" title="Open printable PDF season report">
          🖨️ PDF
        </button>
      </div>
    </div>

    <!-- 4-Card KPI Strip -->
    <div class="grid grid-cols-4 gap-1.5">
      <div class="bg-slate-800 border ${fairnessColorClasses(summary.fairnessScore)} rounded-lg p-2 text-center">
        <div class="text-base font-extrabold">${summary.fairnessScore}%</div>
        <div class="text-[9px] text-slate-300 font-semibold">Fairness</div>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold text-white">${summary.avgMinsPerPlayer}m</div>
        <div class="text-[9px] text-slate-400 font-semibold">Avg Mins</div>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold text-sky-400">${summary.multiPosPct}%</div>
        <div class="text-[9px] text-slate-400 font-semibold">Multi-Pos</div>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold text-emerald-400">${rec.wins}-${rec.draws}-${rec.losses}</div>
        <div class="text-[9px] text-slate-400 font-semibold">${summary.matchesPlayed} Played</div>
      </div>
    </div>

    ${
      underPlayedPlayers.length > 0
        ? `<div class="bg-rose-950/35 border border-rose-500/40 rounded-lg p-2.5 text-xs space-y-1">
            <div class="font-bold text-rose-300">⚠️ Playing-Time Watch (${underPlayedPlayers.length} below 80% of squad avg)</div>
            <div class="text-[11px] text-slate-200">${underPlayedPlayers
              .map(p => `<strong>${escapeHtml(p.name)}</strong> (${p.totalMins}m · ${p.fairnessPct}%)`)
              .join(' • ')}</div>
          </div>`
        : ''
    }

    <!-- Visual Playing-Time Fairness Chart -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-3 space-y-2 text-xs">
      <div class="flex items-center justify-between gap-2">
        <h4 class="font-bold text-white">⚖️ Playing-Time Fairness Chart</h4>
        <span class="text-[10px] text-slate-400">White tick = Avg (${summary.avgMinsPerPlayer}m)</span>
      </div>
      <div class="flex items-center gap-2 text-[9.5px] font-bold text-slate-300">
        <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-purple-500 inline-block"></span>GK</span>
        <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-sky-500 inline-block"></span>DEF</span>
        <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>MID</span>
        <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-rose-500 inline-block"></span>ATT</span>
      </div>
      <div class="space-y-1.5">${chartRowsHtml}</div>
    </div>

    <!-- Top Scorers / Assists / Effort Stars Leaderboards -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-3 space-y-2 text-xs">
      <h4 class="font-bold text-amber-300">🏆 Season Leaderboards</h4>
      <div class="bg-slate-950/60 p-1 rounded-lg flex gap-1 border border-slate-700/80">
        ${lbPill('scorers', `⚽ Scorers (${summary.totalGoals})`)}
        ${lbPill('assists', `👟 Assists (${summary.totalAssists})`)}
        ${lbPill('stars', `🌟 POTM (${summary.totalStars})`)}
      </div>
      <div class="space-y-1.5">${lbRowsHtml}</div>
    </div>

    <!-- Player Season Cards Grid -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-3 space-y-2 text-xs">
      <div class="flex items-center justify-between">
        <h4 class="font-bold text-emerald-400">🪪 Player Season Cards (${playerCards.length})</h4>
        <span class="text-[10px] text-slate-400">Tap any card to export PNG</span>
      </div>
      <div class="grid grid-cols-2 gap-2">${cardsGridHtml}</div>
    </div>
  `;

  container.querySelectorAll('.analytics-player-card-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-open-player-card');
      const found = playerCards.find(p => p.playerId === pid);
      if (found) openPlayerCardModal(found, data.summary);
    });
  });
}

/* --------------------------------------------------------------------------
   Club Development Officer Consolidated View (All Club Age Groups & Teams)
   -------------------------------------------------------------------------- */
export function renderDevOfficerPanel() {
  const container = document.getElementById('analyticsDevOfficerPanel');
  if (!container) return;
  if (!canViewDevOfficerView(getActiveUserProfile())) {
    container.innerHTML = '';
    return;
  }

  const { data, seasons, activeSeasonId, selectedSeasonId, clubName } = getCurrentDevOfficerContext();
  const { ageGroups, attentionAlerts, clubLeaderboards, clubTotals } = data;

  const filteredAgeGroups =
    devAgeGroupFilter === 'ALL'
      ? ageGroups
      : ageGroups.filter(g => g.ageGroup === devAgeGroupFilter);

  const filteredAlerts =
    devAgeGroupFilter === 'ALL'
      ? attentionAlerts
      : attentionAlerts.filter(a => a.ageGroup === devAgeGroupFilter);

  // Age-group filter pills
  const agPillsHtml = [
    `<button type="button" onclick="setDevAgeGroupFilter('ALL')" class="px-2.5 py-1 rounded-full text-[10px] font-bold border ${
      devAgeGroupFilter === 'ALL'
        ? 'bg-amber-600 border-amber-400 text-white'
        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
    }">All Ages (${ageGroups.length})</button>`,
    ...ageGroups.map(
      g =>
        `<button type="button" onclick="setDevAgeGroupFilter('${escapeHtml(
          g.ageGroup
        )}')" class="px-2.5 py-1 rounded-full text-[10px] font-bold border ${
          devAgeGroupFilter === g.ageGroup
            ? 'bg-amber-600 border-amber-400 text-white'
            : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
        }">${escapeHtml(g.ageGroup)} (${g.teamsCount})</button>`
    )
  ].join('');

  // Consolidated Age-Group Cards
  const agCardsHtml =
    filteredAgeGroups.length === 0
      ? `<p class="text-xs text-slate-400 italic text-center py-3">No teams or matches recorded yet for this selection.</p>`
      : filteredAgeGroups
          .map(g => {
            const teamRowsHtml = g.teamSummaries
              .map(
                t => `
                <div class="flex items-center justify-between gap-2 bg-slate-950/70 px-2.5 py-1.5 rounded border border-slate-800 text-[11px]">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="font-bold text-white truncate">🛡️ ${escapeHtml(t.teamName)}</span>
                      <span class="text-[9px] text-slate-400">${escapeHtml(t.format)} · ${t.matchesPlayed}P (${t.wins}-${t.draws}-${t.losses})</span>
                    </div>
                    <div class="text-[10px] text-slate-400">
                      ${t.activePlayersCount}/${t.squadSize} active · Avg ${t.avgMinsPerPlayer}m · Fairness <strong class="${
                        t.fairnessScore >= 85
                          ? 'text-emerald-400'
                          : t.fairnessScore >= 70
                          ? 'text-amber-300'
                          : 'text-rose-400'
                      }">${t.fairnessScore}%</strong>
                      ${t.underPlayedCount > 0 ? ` · <span class="text-rose-300">⚠️ ${t.underPlayedCount} under</span>` : ''}
                    </div>
                  </div>
                  <button type="button" data-dev-inspect-team="${escapeHtml(
                    t.teamId
                  )}" class="dev-inspect-team-btn bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 px-2 py-1 rounded font-bold text-[10px] shrink-0">
                    📈 Inspect
                  </button>
                </div>`
              )
              .join('');

            return `
              <div class="bg-slate-800/95 border border-slate-700 rounded-lg p-3 space-y-2.5 text-xs">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="flex items-center gap-1.5">
                      <span class="text-sm font-extrabold text-amber-300">${escapeHtml(g.ageGroup)}</span>
                      <span class="text-[10px] bg-slate-900 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 font-semibold">${g.teamsCount} team(s)</span>
                      <span class="text-[10px] bg-slate-900 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30 font-semibold">${g.matchesPlayed}P · ${g.wins}-${g.draws}-${g.losses}</span>
                    </div>
                    <div class="text-[10px] text-slate-400 mt-0.5">
                      ${g.activePlayers}/${g.registeredPlayers} players active (${g.participationRatePct}%) · 🔗 ${g.sharedPlayersCount} shared · 🧤 ${g.gkCoverageCount} GK cov
                    </div>
                  </div>
                  <span class="text-[10px] font-extrabold px-2 py-0.5 rounded border ${fairnessColorClasses(g.fairnessScore)} shrink-0">
                    ⚖️ ${g.fairnessScore}%
                  </span>
                </div>

                <!-- Participation & Multi-Pos Bars -->
                <div class="grid grid-cols-2 gap-2 text-[10px]">
                  <div class="bg-slate-900/70 p-1.5 rounded border border-slate-700/70 space-y-1">
                    <div class="flex justify-between text-slate-300"><span>Participation</span><strong>${g.participationRatePct}%</strong></div>
                    <div class="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div style="width:${g.participationRatePct}%" class="h-full bg-emerald-500"></div>
                    </div>
                  </div>
                  <div class="bg-slate-900/70 p-1.5 rounded border border-slate-700/70 space-y-1">
                    <div class="flex justify-between text-slate-300"><span>Multi-Position Dev</span><strong>${g.multiPosPct}%</strong></div>
                    <div class="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div style="width:${g.multiPosPct}%" class="h-full bg-sky-500"></div>
                    </div>
                  </div>
                </div>

                <!-- Teams inside this Age Group -->
                <div class="space-y-1.5 pt-1 border-t border-slate-700/70">
                  ${teamRowsHtml}
                </div>
              </div>
            `;
          })
          .join('');

  // Club-wide Leaderboards (respecting optional age-group filter)
  const rawLb =
    devLeaderboardTab === 'assists'
      ? { list: clubLeaderboards.topAssists, key: 'ASSISTS', icon: '👟', label: 'Assists' }
      : devLeaderboardTab === 'stars'
      ? { list: clubLeaderboards.topStars, key: 'STARS', icon: '🌟', label: 'Effort / POTM' }
      : { list: clubLeaderboards.topScorers, key: 'GOALS', icon: '⚽', label: 'Goals' };

  const lbFiltered =
    devAgeGroupFilter === 'ALL'
      ? rawLb.list
      : rawLb.list.filter(r => r.ageGroup === devAgeGroupFilter);

  const clubLbHtml =
    lbFiltered.length === 0
      ? `<p class="text-[11px] text-slate-400 italic text-center py-2">No ${rawLb.label.toLowerCase()} logged yet.</p>`
      : lbFiltered
          .slice(0, 10)
          .map((p, idx) => {
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
            return `
              <div class="flex items-center justify-between gap-2 bg-slate-900/75 px-2.5 py-1.5 rounded border border-slate-700/80 text-xs">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="font-bold text-slate-300 w-5 text-center shrink-0">${medal}</span>
                  <div class="min-w-0">
                    <div class="font-bold text-white truncate">${escapeHtml(p.name)}</div>
                    <div class="text-[10px] text-slate-400 truncate">${escapeHtml(p.ageGroup)} · ${escapeHtml(p.teamLabel)}</div>
                  </div>
                </div>
                <span class="font-mono font-extrabold text-amber-300 shrink-0">${rawLb.icon} ${p[rawLb.key]}</span>
              </div>
            `;
          })
          .join('');

  const devLbPill = (key, label) => {
    const active = devLeaderboardTab === key;
    return `<button type="button" onclick="setDevLeaderboardTab('${key}')" class="flex-1 py-1 px-2 rounded font-bold text-[11px] ${
      active ? 'bg-amber-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
    }">${label}</button>`;
  };

  container.innerHTML = `
    <!-- Development Officer Header & Club Exports -->
    <div class="bg-slate-800 border border-amber-500/40 rounded-lg p-3 space-y-2.5 text-xs">
      <div>
        <div class="flex items-center gap-1.5">
          <h3 class="text-sm font-bold text-amber-300">🎓 Club Development Officer View</h3>
        </div>
        <p class="text-[11px] text-slate-400">Consolidated pathway overview across all ${clubTotals.ageGroupsCount} age group(s) &amp; ${clubTotals.teamsCount} team(s) in ${escapeHtml(clubName)}</p>
      </div>

      <div class="flex items-center gap-1.5">
        <select onchange="onAnalyticsSeasonChange(this.value)" aria-label="Club Analytics Season" class="flex-1 bg-slate-900 text-emerald-300 font-bold px-2.5 py-1.5 rounded border border-emerald-500/40 text-xs">
          ${buildSeasonOptionsHtml(seasons, activeSeasonId, selectedSeasonId)}
        </select>
        <button type="button" onclick="exportClubDevOfficerCsvUI()" class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] px-2.5 py-1.5 rounded shrink-0 shadow" title="Download Club-Wide CSV report">
          📥 CSV
        </button>
        <button type="button" onclick="exportClubDevOfficerPdfUI()" class="bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px] px-2.5 py-1.5 rounded shrink-0 shadow" title="Open printable Club-Wide PDF report">
          🖨️ PDF
        </button>
      </div>

      <!-- Age Group Filter Strip -->
      <div class="flex flex-wrap gap-1 pt-1 border-t border-slate-700/70">${agPillsHtml}</div>
    </div>

    <!-- Club-Wide 6-Card Consolidated KPI Grid -->
    <div class="grid grid-cols-3 gap-1.5">
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold text-white">${clubTotals.ageGroupsCount} <span class="text-xs text-slate-400">/ ${clubTotals.teamsCount}T</span></div>
        <div class="text-[9.5px] text-slate-400 font-semibold">Ages / Teams</div>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold text-emerald-400">${clubTotals.activePlayers}/${clubTotals.registeredPlayers}</div>
        <div class="text-[9.5px] text-slate-400 font-semibold">Active (${clubTotals.participationRatePct}%)</div>
      </div>
      <div class="bg-slate-800 border ${fairnessColorClasses(clubTotals.clubFairnessScore)} rounded-lg p-2 text-center">
        <div class="text-base font-extrabold">${clubTotals.clubFairnessScore}%</div>
        <div class="text-[9.5px] text-slate-300 font-semibold">Club Fairness</div>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold text-sky-400">${clubTotals.matchesPlayed}</div>
        <div class="text-[9.5px] text-slate-400 font-semibold">${clubTotals.wins}-${clubTotals.draws}-${clubTotals.losses} W-D-L</div>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold text-indigo-300">${clubTotals.multiPosPct}%</div>
        <div class="text-[9.5px] text-slate-400 font-semibold">Multi-Pos Dev</div>
      </div>
      <div class="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center">
        <div class="text-base font-extrabold ${clubTotals.underPlayedTotal > 0 ? 'text-rose-400' : 'text-emerald-400'}">${clubTotals.underPlayedTotal}</div>
        <div class="text-[9.5px] text-slate-400 font-semibold">Under-Played</div>
      </div>
    </div>

    ${
      filteredAlerts.length > 0
        ? `<div class="bg-amber-950/35 border border-amber-500/40 rounded-lg p-3 space-y-1.5 text-xs">
            <div class="font-bold text-amber-300">🎯 Development Officer Attention (${filteredAlerts.length})</div>
            ${filteredAlerts
              .slice(0, 6)
              .map(
                a => `
                <div class="flex items-center justify-between gap-2 bg-slate-900/70 px-2.5 py-1.5 rounded border ${
                  a.severity === 'high' ? 'border-rose-500/40' : 'border-amber-500/30'
                }">
                  <div class="min-w-0">
                    <div class="font-bold ${a.severity === 'high' ? 'text-rose-300' : 'text-amber-200'} text-[11px] truncate">${escapeHtml(a.title)}</div>
                    <div class="text-[10px] text-slate-400 truncate">${escapeHtml(a.detail)}</div>
                  </div>
                  ${
                    a.teamId
                      ? `<button type="button" data-dev-inspect-team="${escapeHtml(a.teamId)}" class="dev-inspect-team-btn bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-600 px-2 py-0.5 rounded font-bold text-[10px] shrink-0">View</button>`
                      : ''
                  }
                </div>`
              )
              .join('')}
          </div>`
        : `<div class="bg-emerald-950/30 border border-emerald-500/35 rounded-lg p-2.5 text-[11px] text-emerald-200">
            ✅ All active teams are maintaining healthy playing-time balance across the club pathway.
          </div>`
    }

    <!-- Consolidated Age-Group Pathway Cards -->
    <div class="space-y-2.5">
      <h4 class="text-[11px] font-bold uppercase tracking-wider text-amber-300 px-0.5">🏟️ Consolidated Age-Group Pathway</h4>
      ${agCardsHtml}
    </div>

    <!-- Club-Wide Leaderboards -->
    <div class="bg-slate-800 border border-slate-700 rounded-lg p-3 space-y-2 text-xs">
      <h4 class="font-bold text-amber-300">🏆 Club-Wide Leaderboards ${devAgeGroupFilter !== 'ALL' ? `(${escapeHtml(devAgeGroupFilter)})` : '(All Ages)'}</h4>
      <div class="bg-slate-950/60 p-1 rounded-lg flex gap-1 border border-slate-700/80">
        ${devLbPill('scorers', `⚽ Scorers (${clubTotals.totalGoals})`)}
        ${devLbPill('assists', `👟 Assists (${clubTotals.totalAssists})`)}
        ${devLbPill('stars', `🌟 POTM (${clubTotals.totalStars})`)}
      </div>
      <div class="space-y-1.5">${clubLbHtml}</div>
    </div>
  `;

  container.querySelectorAll('.dev-inspect-team-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      inspectTeamFromDevOfficer(btn.getAttribute('data-dev-inspect-team'));
    });
  });
}

/* --------------------------------------------------------------------------
   Player Season Card Modal & PNG Export
   -------------------------------------------------------------------------- */
export function openPlayerCardModal(playerCard, teamSummary) {
  activePlayerCardData = playerCard;
  const modal = document.getElementById('playerCardModal');
  const body = document.getElementById('playerCardExportTarget');
  if (!modal || !body || !playerCard) return;

  const { selectedSeason } = getClubSeasonsState();
  const seasonLabel = selectedSeason?.label || 'All Seasons';
  const clubName = appState.club?.shortName || appState.club?.name || 'MatchDay Ready';
  const logoUrl = appState.club?.logoDataUrl || '';
  const totalZ = Math.max(1, playerCard.GK + playerCard.DEF + playerCard.MID + playerCard.ATT);

  const posBar = (label, val, color) => {
    const pct = Math.round((val / totalZ) * 100);
    return `
      <div class="space-y-0.5">
        <div class="flex justify-between text-[11px]">
          <span class="font-bold text-slate-300">${label}</span>
          <span class="font-mono text-white font-bold">${val}m (${pct}%)</span>
        </div>
        <div class="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
          <div style="width:${pct}%" class="h-full ${color}"></div>
        </div>
      </div>`;
  };

  body.innerHTML = `
    <div class="bg-slate-900 border-2 border-emerald-500/50 rounded-xl p-4 space-y-3 text-white">
      <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-700">
        <div class="min-w-0">
          <div class="text-[10px] uppercase tracking-wider font-bold text-emerald-400">${escapeHtml(clubName)} • ${escapeHtml(seasonLabel)}</div>
          <div class="text-lg font-extrabold text-white truncate">${escapeHtml(playerCard.name)}</div>
          <div class="text-[11px] text-slate-300">🛡️ ${escapeHtml(playerCard.teamName)} ${playerCard.ageGroup ? `(${escapeHtml(playerCard.ageGroup)})` : ''}</div>
        </div>
        ${
          logoUrl
            ? `<div class="w-12 h-12 rounded-full bg-white p-1 border-2 border-emerald-400/70 shrink-0 flex items-center justify-center overflow-hidden">
                 <img src="${escapeHtml(logoUrl)}" alt="Club Crest" class="w-full h-full object-contain rounded-full">
               </div>`
            : `<div class="w-11 h-11 rounded-full bg-emerald-600/25 border border-emerald-400/60 flex items-center justify-center text-lg shrink-0">⚽</div>`
        }
      </div>

      <div class="grid grid-cols-3 gap-2 text-center">
        <div class="bg-slate-800 rounded-lg p-2 border border-slate-700">
          <div class="text-base font-extrabold text-emerald-400">${playerCard.totalMins}m</div>
          <div class="text-[9.5px] text-slate-400">Total Mins</div>
        </div>
        <div class="bg-slate-800 rounded-lg p-2 border border-slate-700">
          <div class="text-base font-extrabold text-white">${playerCard.matchesAppeared}</div>
          <div class="text-[9.5px] text-slate-400">Matches</div>
        </div>
        <div class="bg-slate-800 rounded-lg p-2 border border-slate-700">
          <div class="text-base font-extrabold text-sky-400">${playerCard.fairnessPct || 0}%</div>
          <div class="text-[9.5px] text-slate-400">vs Squad Avg</div>
        </div>
      </div>

      <div class="space-y-1.5 pt-1">
        <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Positional Development (${playerCard.posDiversityCount} zone${playerCard.posDiversityCount === 1 ? '' : 's'})</div>
        ${posBar('🧤 Goalkeeper (GK)', playerCard.GK, 'bg-purple-500')}
        ${posBar('🛡️ Defence (DEF)', playerCard.DEF, 'bg-sky-500')}
        ${posBar('⚙️ Midfield (MID)', playerCard.MID, 'bg-amber-500')}
        ${posBar('⚡ Attack (ATT)', playerCard.ATT, 'bg-rose-500')}
      </div>

      <div class="grid grid-cols-3 gap-2 pt-2 border-t border-slate-700 text-center">
        <div class="bg-slate-800/80 rounded p-1.5">
          <div class="font-extrabold text-sm text-emerald-300">⚽ ${playerCard.GOALS}</div>
          <div class="text-[9.5px] text-slate-400">Goals</div>
        </div>
        <div class="bg-slate-800/80 rounded p-1.5">
          <div class="font-extrabold text-sm text-sky-300">👟 ${playerCard.ASSISTS}</div>
          <div class="text-[9.5px] text-slate-400">Assists</div>
        </div>
        <div class="bg-slate-800/80 rounded p-1.5">
          <div class="font-extrabold text-sm text-amber-300">🌟 ${playerCard.STARS}</div>
          <div class="text-[9.5px] text-slate-400">Stars/Saves</div>
        </div>
      </div>

      <div class="text-[10px] text-slate-400 text-center pt-1">
        Avg ${playerCard.avgMinsPerMatch}m/match • Squad Avg ${teamSummary?.avgMinsPerPlayer || 0}m • MatchDay Ready
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

export function closePlayerCardModal() {
  activePlayerCardData = null;
  document.getElementById('playerCardModal')?.classList.add('hidden');
}

export async function downloadPlayerCardPngUI() {
  const target = document.getElementById('playerCardExportTarget');
  if (!target || !activePlayerCardData) return;
  const canvas = await html2canvas(target, {
    backgroundColor: '#0f172a',
    scale: 2
  });
  const link = document.createElement('a');
  const safeName = activePlayerCardData.name.replace(/[^a-z0-9]+/gi, '-');
  link.download = `PlayerCard-${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/* --------------------------------------------------------------------------
   CSV & Printable PDF Season Report Exports
   -------------------------------------------------------------------------- */
function downloadTextFile(content, filename, mimeType = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportTeamAnalyticsCsvUI() {
  if (!canViewAnalyticsTab(getActiveUserProfile())) return;
  const { data, clubName, seasonLabel } = getCurrentTeamAnalyticsContext();
  const csv = generateTeamAnalyticsCsv(data, { clubName, seasonLabel });
  const safeTeam = (data.team?.name || 'team').replace(/[^a-z0-9]+/gi, '-');
  const safeSeason = seasonLabel.replace(/[^a-z0-9]+/gi, '-');
  downloadTextFile(csv, `SeasonAnalytics-${safeTeam}-${safeSeason}.csv`);
}

export function exportClubDevOfficerCsvUI() {
  if (!canViewDevOfficerView(getActiveUserProfile())) return;
  const { data, clubName, seasonLabel } = getCurrentDevOfficerContext();
  const csv = generateClubDevOfficerCsv(data, { clubName, seasonLabel });
  const safeClub = clubName.replace(/[^a-z0-9]+/gi, '-');
  const safeSeason = seasonLabel.replace(/[^a-z0-9]+/gi, '-');
  downloadTextFile(csv, `ClubDevOfficerReport-${safeClub}-${safeSeason}.csv`);
}

function openPrintableReportWindow(title, bodyHtml) {
  const win = window.open('', '_blank', 'width=960,height=800');
  if (!win) {
    return alert('Pop-up blocked — please allow pop-ups to open the printable PDF report.');
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 24px; line-height: 1.4; }
    .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #059669; padding-bottom: 12px; margin-bottom: 18px; }
    .hdr h1 { margin: 0; font-size: 20px; color: #064e3b; }
    .hdr p { margin: 4px 0 0; font-size: 12px; color: #475569; }
    .logo { width: 52px; height: 52px; object-fit: contain; border-radius: 50%; border: 1px solid #cbd5e1; padding: 2px; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
    .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; text-align: center; background: #f8fafc; }
    .kpi strong { display: block; font-size: 18px; color: #0f172a; }
    .kpi span { font-size: 11px; color: #64748b; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: .04em; color: #065f46; margin: 18px 0 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; margin-bottom: 16px; }
    th, td { border: 1px solid #e2e8f0; padding: 6px 8px; text-align: left; }
    th { background: #f1f5f9; font-weight: 700; }
    td.num, th.num { text-align: center; }
    .warn { color: #b91c1c; font-weight: 700; }
    .good { color: #047857; font-weight: 700; }
    .print-bar { margin-bottom: 14px; display: flex; gap: 8px; }
    .print-btn { background: #059669; color: #fff; border: 0; padding: 8px 14px; border-radius: 6px; font-weight: 700; cursor: pointer; }
    @media print { .print-bar { display: none; } body { margin: 10px; } }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
  </div>
  ${bodyHtml}
</body>
</html>`);
  win.document.close();
}

export function exportTeamAnalyticsPdfUI() {
  if (!canViewAnalyticsTab(getActiveUserProfile())) return;
  const { data, clubName, seasonLabel } = getCurrentTeamAnalyticsContext();
  const { team, playerCards, summary } = data;
  const rec = summary.seasonRecord;
  const logo = appState.club?.logoDataUrl || '';

  const rows = playerCards
    .map(
      p => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td class="num">${p.matchesAppeared}</td>
        <td class="num"><strong>${p.totalMins}m</strong></td>
        <td class="num ${p.fairnessTier === 'under' ? 'warn' : p.fairnessTier === 'balanced' ? 'good' : ''}">${p.fairnessPct}%</td>
        <td class="num">${p.GK}m</td>
        <td class="num">${p.DEF}m</td>
        <td class="num">${p.MID}m</td>
        <td class="num">${p.ATT}m</td>
        <td class="num">${p.GOALS}</td>
        <td class="num">${p.ASSISTS}</td>
        <td class="num">${p.STARS}</td>
      </tr>`
    )
    .join('');

  const html = `
    <div class="hdr">
      <div>
        <h1>${escapeHtml(clubName)} — ${escapeHtml(team.name)} Season Report</h1>
        <p>Season: ${escapeHtml(seasonLabel)} • Generated ${new Date().toLocaleDateString()} • MatchDay Ready</p>
      </div>
      ${logo ? `<img src="${escapeHtml(logo)}" class="logo" alt="Club Crest">` : ''}
    </div>
    <div class="kpis">
      <div class="kpi"><strong>${summary.fairnessScore}%</strong><span>Playing-Time Fairness</span></div>
      <div class="kpi"><strong>${summary.avgMinsPerPlayer}m</strong><span>Avg Minutes / Player</span></div>
      <div class="kpi"><strong>${summary.multiPosPct}%</strong><span>Multi-Position Dev</span></div>
      <div class="kpi"><strong>${rec.wins}-${rec.draws}-${rec.losses}</strong><span>Record (${summary.matchesPlayed}P · ${rec.goalsFor}:${rec.goalsAgainst})</span></div>
    </div>
    <h2>Player Playing-Time &amp; Highlights Breakdown</h2>
    <table>
      <thead>
        <tr>
          <th>Player</th><th class="num">Matches</th><th class="num">Total</th><th class="num">Fairness</th>
          <th class="num">GK</th><th class="num">DEF</th><th class="num">MID</th><th class="num">ATT</th>
          <th class="num">Goals</th><th class="num">Assists</th><th class="num">Stars</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  openPrintableReportWindow(`${clubName} ${team.name} Season Report (${seasonLabel})`, html);
}

export function exportClubDevOfficerPdfUI() {
  if (!canViewDevOfficerView(getActiveUserProfile())) return;
  const { data, clubName, seasonLabel } = getCurrentDevOfficerContext();
  const { ageGroups, clubTotals } = data;
  const logo = appState.club?.logoDataUrl || '';

  const rows = ageGroups
    .map(
      g => `
      <tr>
        <td><strong>${escapeHtml(g.ageGroup)}</strong></td>
        <td>${escapeHtml(g.teamNames.join(', '))}</td>
        <td class="num">${g.activePlayers}/${g.registeredPlayers} (${g.participationRatePct}%)</td>
        <td class="num">${g.matchesPlayed} (${g.wins}-${g.draws}-${g.losses})</td>
        <td class="num">${g.avgMinsPerPlayer}m</td>
        <td class="num ${g.fairnessScore < 75 ? 'warn' : 'good'}">${g.fairnessScore}%</td>
        <td class="num">${g.multiPosPct}%</td>
        <td class="num">${g.underPlayedCount}</td>
      </tr>`
    )
    .join('');

  const html = `
    <div class="hdr">
      <div>
        <h1>${escapeHtml(clubName)} — Club Development Officer Report</h1>
        <p>Season: ${escapeHtml(seasonLabel)} • All Age Groups Consolidated • Generated ${new Date().toLocaleDateString()}</p>
      </div>
      ${logo ? `<img src="${escapeHtml(logo)}" class="logo" alt="Club Crest">` : ''}
    </div>
    <div class="kpis">
      <div class="kpi"><strong>${clubTotals.ageGroupsCount} / ${clubTotals.teamsCount}</strong><span>Age Groups / Teams</span></div>
      <div class="kpi"><strong>${clubTotals.activePlayers}/${clubTotals.registeredPlayers} (${clubTotals.participationRatePct}%)</strong><span>Active Participation</span></div>
      <div class="kpi"><strong>${clubTotals.clubFairnessScore}%</strong><span>Club Fairness Index</span></div>
      <div class="kpi"><strong>${clubTotals.multiPosPct}%</strong><span>Multi-Position Dev</span></div>
    </div>
    <h2>Consolidated Age-Group Pathway Summary</h2>
    <table>
      <thead>
        <tr>
          <th>Age Group</th><th>Teams</th><th class="num">Active / Reg</th><th class="num">Matches (W-D-L)</th>
          <th class="num">Avg Mins</th><th class="num">Fairness</th><th class="num">Multi-Pos</th><th class="num">Under-Played</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  openPrintableReportWindow(`${clubName} Development Officer Report (${seasonLabel})`, html);
}
