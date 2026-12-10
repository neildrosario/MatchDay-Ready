import {
  appState,
  getActiveUserProfile,
  getSelectedTeam,
  getRsvpByTokenFromState,
  getRsvpForContext,
  createOrRefreshRsvpPoll,
  toggleRsvpPollActive,
  deleteRsvpPoll,
  submitParentRsvpResponse,
  subscribePublicRsvpByToken,
  applyRsvpToCurrentMatchUnavailable,
  summarizeRsvpResponses,
  formatRsvpWhatsAppInvite,
  formatFixtureDateShort
} from './db.js';
import { canEditTeam } from './permissions.js';

let activeModalRsvpToken = '';
let publicRsvpUnsubscribe = null;
let publicRsvpDoc = null;
let publicSelectedPlayerId = '';
let publicSelectedStatus = 'IN';
let publicSearchQuery = '';
let publicSavedToast = '';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildRsvpShareUrl(token) {
  return `${window.location.origin}/?rsvp=${encodeURIComponent(token)}`;
}

export function getPublicRsvpTokenFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('rsvp') || '').trim();
  } catch (_) {
    return '';
  }
}

/* --------------------------------------------------------------------------
   1. Standalone Parent Check-In Page (?rsvp=<token>) — Zero Login Required
   -------------------------------------------------------------------------- */
export function initPublicRsvpModeIfPresent() {
  const token = getPublicRsvpTokenFromUrl();
  if (!token) return false;

  const screen = document.getElementById('parentRsvpScreen');
  if (!screen) return false;

  // Hide Coach UI chrome completely for a clean parent experience
  document.querySelector('header')?.classList.add('hidden');
  document.querySelector('main')?.classList.add('hidden');
  document.getElementById('bottomNav')?.classList.add('hidden');
  document.getElementById('neoFloatLayer')?.classList.add('hidden');
  screen.classList.remove('hidden');

  screen.innerHTML = `
    <div class="max-w-md mx-auto p-4 text-center space-y-3 pt-12">
      <div class="text-3xl">⚽</div>
      <div class="text-sm font-bold text-white">Loading Matchday Availability Check-In...</div>
      <p class="text-xs text-slate-400">Connecting to your club's live roster</p>
    </div>`;

  if (publicRsvpUnsubscribe) {
    try {
      publicRsvpUnsubscribe();
    } catch (_) {}
  }

  publicRsvpUnsubscribe = subscribePublicRsvpByToken(
    token,
    docData => {
      publicRsvpDoc = docData;
      renderParentRsvpScreen();
    },
    err => {
      screen.innerHTML = `
        <div class="max-w-md mx-auto p-4 pt-10">
          <div class="bg-slate-800 border border-rose-500/40 rounded-xl p-5 text-center space-y-3">
            <div class="text-3xl">⚠️</div>
            <div class="text-sm font-bold text-rose-300">Could Not Load Availability Check-In</div>
            <p class="text-xs text-slate-300">${escapeHtml(err?.message || 'Please check your link or ask your coach to share a fresh RSVP link.')}</p>
            <button type="button" onclick="exitParentRsvpToApp()" class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-lg">Open MatchDay Ready</button>
          </div>
        </div>`;
    }
  );

  return true;
}

export function exitParentRsvpToApp() {
  const url = new URL(window.location.href);
  url.searchParams.delete('rsvp');
  window.location.href = url.toString();
}

export function selectPublicRsvpPlayer(playerId) {
  publicSelectedPlayerId = playerId;
  publicSavedToast = '';
  const resp = publicRsvpDoc?.responses?.[playerId];
  publicSelectedStatus = resp?.status || 'IN';
  renderParentRsvpScreen();
  const noteInput = document.getElementById('publicRsvpNoteInput');
  const parentInput = document.getElementById('publicRsvpParentNameInput');
  if (noteInput) noteInput.value = resp?.note || '';
  if (parentInput) parentInput.value = resp?.parentName || '';
}

export function setPublicRsvpStatus(status) {
  publicSelectedStatus = status;
  renderParentRsvpScreen();
}

export function setPublicRsvpSearch(q) {
  publicSearchQuery = (q || '').trim().toLowerCase();
  renderParentRsvpScreen();
  const inp = document.getElementById('publicRsvpSearchInput');
  if (inp) {
    inp.focus();
    const len = inp.value.length;
    inp.setSelectionRange(len, len);
  }
}

export async function handlePublicRsvpSubmit(event) {
  if (event) event.preventDefault();
  if (!publicRsvpDoc || !publicRsvpDoc.active) return;
  if (!publicSelectedPlayerId) {
    return alert('Please tap your child / player name first.');
  }
  const note = document.getElementById('publicRsvpNoteInput')?.value || '';
  const parentName = document.getElementById('publicRsvpParentNameInput')?.value || '';
  const submitBtn = document.getElementById('publicRsvpSubmitBtn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';
  }
  try {
    await submitParentRsvpResponse({
      token: publicRsvpDoc.token,
      playerId: publicSelectedPlayerId,
      status: publicSelectedStatus,
      note,
      parentName
    });
    const pName =
      (publicRsvpDoc.players || []).find(p => p.playerId === publicSelectedPlayerId)?.name || 'Player';
    const icon = publicSelectedStatus === 'IN' ? '✅' : publicSelectedStatus === 'OUT' ? '❌' : '❓';
    publicSavedToast = `${icon} Saved ${pName} as ${publicSelectedStatus}! Your coach sees this live.`;
    renderParentRsvpScreen();
  } catch (err) {
    alert(err.message || 'Could not save availability. Please try again.');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = '💾 Save Availability';
    }
  }
}

function renderParentRsvpScreen() {
  const screen = document.getElementById('parentRsvpScreen');
  if (!screen) return;

  if (!publicRsvpDoc) {
    screen.innerHTML = `
      <div class="max-w-md mx-auto p-4 pt-10">
        <div class="bg-slate-800 border border-slate-700 rounded-xl p-5 text-center space-y-3">
          <div class="text-3xl">🔍</div>
          <div class="text-sm font-bold text-white">RSVP Link Not Found</div>
          <p class="text-xs text-slate-400">This matchday check-in link may have expired or been removed by the coach.</p>
          <button type="button" onclick="exitParentRsvpToApp()" class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-lg">Open MatchDay Ready</button>
        </div>
      </div>`;
    return;
  }

  const r = publicRsvpDoc;
  const summary = summarizeRsvpResponses(r);
  const dateShort = formatFixtureDateShort(r.date);
  const ko = r.kickoffTime ? ` • 🕒 ${escapeHtml(r.kickoffTime)}` : '';
  const venueTag =
    r.venueType === 'AWAY' ? '✈️ Away' : r.venueType === 'NEUTRAL' ? '⚖️ Neutral' : '🏠 Home';
  const isClosed = r.active === false;

  const filteredPlayers = (r.players || []).filter(p =>
    !publicSearchQuery || (p.name || '').toLowerCase().includes(publicSearchQuery)
  );

  const selectedPlayerObj = (r.players || []).find(p => p.playerId === publicSelectedPlayerId) || null;
  const existingResp = selectedPlayerObj ? r.responses?.[selectedPlayerObj.playerId] : null;

  const statusBtn = (val, icon, label, activeCls) => {
    const active = publicSelectedStatus === val;
    return `
      <button type="button" onclick="setPublicRsvpStatus('${val}')" class="flex-1 py-3 px-2 rounded-xl font-extrabold text-xs border-2 transition flex flex-col items-center gap-1 ${
        active
          ? activeCls
          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
      }">
        <span class="text-lg leading-none">${icon}</span>
        <span>${label}</span>
      </button>`;
  };

  const playerPillsHtml =
    filteredPlayers.length === 0
      ? `<p class="text-xs text-slate-400 italic py-2 text-center">No players match your search.</p>`
      : filteredPlayers
          .map(p => {
            const resp = r.responses?.[p.playerId];
            const st = resp?.status || '';
            const isSel = p.playerId === publicSelectedPlayerId;
            const chip =
              st === 'IN'
                ? `<span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">✅ IN</span>`
                : st === 'OUT'
                ? `<span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">❌ OUT</span>`
                : st === 'MAYBE'
                ? `<span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">❓ MAYBE</span>`
                : `<span class="text-[10px] text-slate-500 px-1.5 py-0.5">Tap to reply</span>`;

            return `
              <button type="button" onclick="selectPublicRsvpPlayer('${escapeHtml(
                p.playerId
              )}')" class="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-left transition ${
                isSel
                  ? 'bg-emerald-600/20 border-emerald-400 shadow'
                  : 'bg-slate-900/80 border-slate-700 hover:border-slate-500'
              }">
                <div class="min-w-0">
                  <div class="font-bold text-white text-xs truncate">${escapeHtml(p.name)}</div>
                  ${
                    resp?.note
                      ? `<div class="text-[10px] text-slate-400 truncate italic">"${escapeHtml(resp.note)}"</div>`
                      : ''
                  }
                </div>
                <div class="shrink-0">${chip}</div>
              </button>`;
          })
          .join('');

  screen.innerHTML = `
    <div class="max-w-md mx-auto p-3 pb-10 space-y-3">
      <!-- Branded Match Header Card -->
      <div class="bg-slate-800 border border-emerald-500/40 rounded-xl p-4 shadow-xl space-y-2.5">
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">${escapeHtml(
              r.clubName || 'MatchDay Ready'
            )} • Matchday Check-In</div>
            <h1 class="text-base font-extrabold text-white truncate">${escapeHtml(
              r.teamName || r.ageGroup
            )}${r.opposition ? ` vs ${escapeHtml(r.opposition)}` : ''}</h1>
            <div class="text-xs text-slate-300 mt-0.5">📅 ${escapeHtml(dateShort)}${ko}</div>
            <div class="text-[11px] text-slate-400 mt-0.5">${venueTag}${
              r.venue ? ` • 📍 ${escapeHtml(r.venue)}` : ''
            }${r.competition ? ` • 🏆 ${escapeHtml(r.competition)}` : ''}</div>
          </div>
          ${
            r.clubLogoUrl
              ? `<div class="w-12 h-12 rounded-full bg-white p-1 border-2 border-emerald-400/70 shrink-0 flex items-center justify-center overflow-hidden">
                   <img src="${escapeHtml(r.clubLogoUrl)}" alt="Club Crest" class="w-full h-full object-contain rounded-full">
                 </div>`
              : `<div class="w-11 h-11 rounded-full bg-emerald-600/20 border border-emerald-400/60 flex items-center justify-center text-xl shrink-0">⚽</div>`
          }
        </div>

        <!-- Live Squad Attendance Counters -->
        <div class="grid grid-cols-4 gap-1.5 pt-2 border-t border-slate-700/80 text-center">
          <div class="bg-slate-900/80 rounded p-1.5">
            <div class="font-extrabold text-sm text-emerald-400">${summary.inCount}</div>
            <div class="text-[9px] text-slate-400">✅ In</div>
          </div>
          <div class="bg-slate-900/80 rounded p-1.5">
            <div class="font-extrabold text-sm text-amber-300">${summary.maybeCount}</div>
            <div class="text-[9px] text-slate-400">❓ Maybe</div>
          </div>
          <div class="bg-slate-900/80 rounded p-1.5">
            <div class="font-extrabold text-sm text-rose-400">${summary.outCount}</div>
            <div class="text-[9px] text-slate-400">❌ Out</div>
          </div>
          <div class="bg-slate-900/80 rounded p-1.5">
            <div class="font-extrabold text-sm text-slate-300">${summary.pendingCount}</div>
            <div class="text-[9px] text-slate-400">⏳ Waiting</div>
          </div>
        </div>
      </div>

      ${
        publicSavedToast
          ? `<div class="bg-emerald-600/25 border border-emerald-400/60 text-emerald-100 rounded-xl p-3 text-xs font-bold text-center shadow">
               ${escapeHtml(publicSavedToast)}
             </div>`
          : ''
      }

      ${
        isClosed
          ? `<div class="bg-amber-950/50 border border-amber-500/50 text-amber-200 rounded-xl p-3.5 text-xs text-center space-y-1">
               <div class="font-bold text-amber-300">🔒 Availability Check-In Closed</div>
               <p class="text-[11px] text-slate-300">The coach has closed responses for this match. Contact your coach directly for last-minute changes.</p>
             </div>`
          : selectedPlayerObj
          ? `<form onsubmit="handlePublicRsvpSubmit(event)" class="bg-slate-800 border-2 border-emerald-500/60 rounded-xl p-4 space-y-3 shadow-lg">
               <div class="flex items-center justify-between gap-2">
                 <div>
                   <div class="text-[10px] uppercase font-bold text-emerald-400">Updating Availability For</div>
                   <div class="text-base font-extrabold text-white">${escapeHtml(selectedPlayerObj.name)}</div>
                 </div>
                 <button type="button" onclick="selectPublicRsvpPlayer('')" class="text-xs text-slate-400 hover:text-white px-2 py-1">Change</button>
               </div>

               <div class="flex gap-2">
                 ${statusBtn('IN', '✅', 'IN', 'bg-emerald-600/30 border-emerald-400 text-emerald-200 shadow')}
                 ${statusBtn('MAYBE', '❓', 'MAYBE', 'bg-amber-600/30 border-amber-400 text-amber-200 shadow')}
                 ${statusBtn('OUT', '❌', 'OUT', 'bg-rose-600/30 border-rose-400 text-rose-200 shadow')}
               </div>

               <div class="space-y-2 text-xs">
                 <input type="text" id="publicRsvpNoteInput" value="${escapeHtml(existingResp?.note || '')}" placeholder="Optional note (e.g. Arriving 10m late / Away)" class="w-full bg-slate-900 px-3 py-2 rounded-lg border border-slate-700 text-white text-xs">
                 <input type="text" id="publicRsvpParentNameInput" value="${escapeHtml(existingResp?.parentName || '')}" placeholder="Your name (Optional, e.g. Sarah)" class="w-full bg-slate-900 px-3 py-2 rounded-lg border border-slate-700 text-white text-xs">
               </div>

               <button type="submit" id="publicRsvpSubmitBtn" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm py-2.5 rounded-xl shadow">
                 💾 Save Availability
               </button>
             </form>`
          : ''
      }

      <!-- Player Picker / Live Squad Roll Call -->
      <div class="bg-slate-800 border border-slate-700 rounded-xl p-3.5 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-xs font-bold uppercase tracking-wider text-slate-300">
            ${isClosed ? 'Squad Responses' : '1. Tap Your Player Name'}
          </h2>
          <span class="text-[10px] text-emerald-400 font-bold">${summary.responseRatePct}% replied</span>
        </div>
        ${
          (r.players || []).length > 6
            ? `<input type="text" id="publicRsvpSearchInput" value="${escapeHtml(
                publicSearchQuery
              )}" oninput="setPublicRsvpSearch(this.value)" placeholder="Search player name..." class="w-full bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-white">`
            : ''
        }
        <div class="space-y-1.5">${playerPillsHtml}</div>
      </div>

      <div class="text-center pt-2">
        <button type="button" onclick="exitParentRsvpToApp()" class="text-[11px] text-slate-400 hover:text-emerald-300 underline">
          ⚽ Coach? Open MatchDay Ready App →
        </button>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   2. Coach RSVP Manager Modal (#rsvpManagerModal)
   -------------------------------------------------------------------------- */
export async function openRsvpManagerModal({
  scope = 'team',
  teamId = '',
  ageGroup = '',
  dateStr = ''
} = {}) {
  const activeProfile = getActiveUserProfile();
  const targetTeam =
    (teamId && appState.allClubTeams.find(t => t.teamId === teamId)) || getSelectedTeam();
  const resolvedDate = dateStr || appState.selectedDate;
  const resolvedAg = ageGroup || targetTeam?.ageGroup || 'U10';
  const editable =
    (appState.mode === 'local' && !appState.userProfile) ||
    canEditTeam(activeProfile, targetTeam, appState.allClubTeams);

  let rsvpDoc = getRsvpForContext({
    dateStr: resolvedDate,
    teamId: scope === 'team' ? targetTeam.teamId : '',
    ageGroup: resolvedAg
  });

  // If coach explicitly asks for ageGroup scope vs team scope, create/refresh matching scope
  if (editable && (!rsvpDoc || rsvpDoc.scope !== scope)) {
    try {
      rsvpDoc = await createOrRefreshRsvpPoll({
        scope,
        teamId: targetTeam.teamId,
        ageGroup: resolvedAg,
        dateStr: resolvedDate
      });
    } catch (err) {
      return alert(err.message || 'Could not create RSVP link.');
    }
  }

  if (!rsvpDoc) {
    return alert('No RSVP check-in has been created for this match yet.');
  }

  activeModalRsvpToken = rsvpDoc.token;
  renderRsvpManagerModal();
  document.getElementById('rsvpManagerModal')?.classList.remove('hidden');
}

export function closeRsvpManagerModal() {
  activeModalRsvpToken = '';
  document.getElementById('rsvpManagerModal')?.classList.add('hidden');
}

export function renderRsvpManagerModal() {
  const modal = document.getElementById('rsvpManagerModal');
  const body = document.getElementById('rsvpManagerBody');
  if (!modal || !body || !activeModalRsvpToken) return;
  if (modal.classList.contains('hidden')) return;

  const r = getRsvpByTokenFromState(activeModalRsvpToken);
  if (!r) {
    closeRsvpManagerModal();
    return;
  }

  const summary = summarizeRsvpResponses(r);
  const shareUrl = buildRsvpShareUrl(r.token);
  const dateShort = formatFixtureDateShort(r.date);
  const editable =
    (appState.mode === 'local' && !appState.userProfile) ||
    canEditTeam(getActiveUserProfile(), r.teamId || getSelectedTeam(), appState.allClubTeams);

  const playerRowsHtml = (r.players || [])
    .map(p => {
      const resp = r.responses?.[p.playerId];
      const st = resp?.status || '';
      const btn = (val, label, activeCls) => {
        const active = st === val;
        return `<button type="button" ${editable ? '' : 'disabled'} data-rsvp-override-pid="${escapeHtml(
          p.playerId
        )}" data-rsvp-override-status="${val}" class="rsvp-coach-override-btn px-2 py-0.5 rounded text-[10px] font-bold border ${
          active ? activeCls : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
        }">${label}</button>`;
      };
      return `
        <div class="flex items-center justify-between gap-2 bg-slate-900/75 px-2.5 py-1.5 rounded border border-slate-700/80 text-xs">
          <div class="min-w-0">
            <div class="font-semibold text-white truncate">${escapeHtml(p.name)}</div>
            ${
              resp?.note || resp?.parentName
                ? `<div class="text-[10px] text-slate-400 truncate">${
                    resp.parentName ? `${escapeHtml(resp.parentName)}: ` : ''
                  }${escapeHtml(resp.note || '')}</div>`
                : ''
            }
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${btn('IN', '✅', 'bg-emerald-600/35 border-emerald-400 text-emerald-200')}
            ${btn('MAYBE', '❓', 'bg-amber-600/35 border-amber-400 text-amber-200')}
            ${btn('OUT', '❌', 'bg-rose-600/35 border-rose-400 text-rose-200')}
          </div>
        </div>`;
    })
    .join('');

  body.innerHTML = `
    <div class="space-y-3 text-xs">
      <!-- Scope & Status -->
      <div class="flex items-center justify-between gap-2 bg-slate-900/80 p-2.5 rounded-lg border border-slate-700">
        <div class="min-w-0">
          <div class="font-bold text-white truncate">
            ${r.scope === 'ageGroup' ? `📋 ${escapeHtml(r.ageGroup)} Age-Group Pool` : `🛡️ ${escapeHtml(r.teamName)}`}
            ${r.opposition ? ` vs ${escapeHtml(r.opposition)}` : ''}
          </div>
          <div class="text-[10px] text-slate-400">📅 ${escapeHtml(dateShort)}${
            r.kickoffTime ? ` @ ${escapeHtml(r.kickoffTime)}` : ''
          } • ${summary.respondedCount}/${summary.total} replied (${summary.responseRatePct}%)</div>
        </div>
        <span class="text-[9px] font-extrabold px-2 py-0.5 rounded border shrink-0 ${
          r.active !== false
            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
            : 'bg-slate-700 text-slate-300 border-slate-600'
        }">${r.active !== false ? 'OPEN' : 'CLOSED'}</span>
      </div>

      <!-- Share Link Actions -->
      <div class="grid grid-cols-3 gap-1.5">
        <button type="button" onclick="copyActiveRsvpWhatsApp()" class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-2 rounded-lg text-[11px] shadow">
          📋 WhatsApp
        </button>
        <button type="button" onclick="copyActiveRsvpLink()" class="bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-2 rounded-lg text-[11px]">
          🔗 Copy Link
        </button>
        <a href="${escapeHtml(shareUrl)}" target="_blank" rel="noopener" class="bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-2 rounded-lg text-[11px] text-center">
          👀 Preview
        </a>
      </div>

      <!-- 4-Card Live Tally -->
      <div class="grid grid-cols-4 gap-1.5 text-center">
        <div class="bg-slate-900 border border-emerald-500/30 rounded-lg p-1.5">
          <div class="text-sm font-extrabold text-emerald-400">${summary.inCount}</div>
          <div class="text-[9px] text-slate-400">✅ In</div>
        </div>
        <div class="bg-slate-900 border border-amber-500/30 rounded-lg p-1.5">
          <div class="text-sm font-extrabold text-amber-300">${summary.maybeCount}</div>
          <div class="text-[9px] text-slate-400">❓ Maybe</div>
        </div>
        <div class="bg-slate-900 border border-rose-500/30 rounded-lg p-1.5">
          <div class="text-sm font-extrabold text-rose-400">${summary.outCount}</div>
          <div class="text-[9px] text-slate-400">❌ Out</div>
        </div>
        <div class="bg-slate-900 border border-slate-700 rounded-lg p-1.5">
          <div class="text-sm font-extrabold text-slate-300">${summary.pendingCount}</div>
          <div class="text-[9px] text-slate-400">⏳ Pending</div>
        </div>
      </div>

      <!-- Direct Integration Actions (Feed into Pitch Unavailable & Squad Splitter) -->
      ${
        editable
          ? `<div class="bg-indigo-950/35 border border-indigo-500/40 rounded-lg p-2.5 space-y-2">
               <label class="flex items-center gap-2 text-[11px] text-slate-200 cursor-pointer">
                 <input type="checkbox" id="rsvpTreatMaybeOffCb" class="rounded bg-slate-900 border-slate-600 text-amber-500">
                 <span>Also mark <strong>❓ Maybe</strong> players as Unavailable / Off</span>
               </label>
               <div class="grid grid-cols-2 gap-1.5">
                 <button type="button" onclick="applyActiveRsvpToPitchUI()" class="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-1.5 px-2 rounded text-[11px] shadow">
                   ⚡ Sync → Pitch
                 </button>
                 <button type="button" onclick="applyActiveRsvpToSplitterUI()" class="bg-emerald-600/80 hover:bg-emerald-500 text-white font-bold py-1.5 px-2 rounded text-[11px] shadow">
                   📋 Sync → Splitter
                 </button>
               </div>
             </div>`
          : ''
      }

      <!-- Responses List with Manual Coach Override -->
      <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
        ${playerRowsHtml || `<p class="text-slate-400 italic text-center py-2">No players in roster snapshot.</p>`}
      </div>

      <!-- Close / Reopen / Delete Controls -->
      ${
        editable
          ? `<div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-700">
               <button type="button" onclick="toggleActiveRsvpClosedUI()" class="bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold px-3 py-1.5 rounded text-[11px]">
                 ${r.active !== false ? '🔒 Close Check-In' : '🔓 Reopen Check-In'}
               </button>
               <button type="button" onclick="deleteActiveRsvpUI()" class="text-rose-400 hover:text-rose-300 font-bold text-[11px] px-2 py-1">
                 🗑️ Delete Poll
               </button>
             </div>`
          : ''
      }
    </div>
  `;

  body.querySelectorAll('.rsvp-coach-override-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const pid = btn.getAttribute('data-rsvp-override-pid');
      const st = btn.getAttribute('data-rsvp-override-status');
      try {
        await submitParentRsvpResponse({
          token: r.token,
          playerId: pid,
          status: st,
          note: r.responses?.[pid]?.note || '',
          parentName: r.responses?.[pid]?.parentName || 'Coach'
        });
        renderRsvpManagerModal();
      } catch (err) {
        alert(err.message || 'Could not update player RSVP.');
      }
    });
  });
}

export async function copyActiveRsvpWhatsApp() {
  const r = getRsvpByTokenFromState(activeModalRsvpToken);
  if (!r) return;
  const msg = formatRsvpWhatsAppInvite({ rsvpDoc: r, rsvpUrl: buildRsvpShareUrl(r.token) });
  try {
    await navigator.clipboard.writeText(msg);
    alert('📋 WhatsApp Parent RSVP message copied! Paste it into your parent WhatsApp group.');
  } catch (_) {
    prompt('Copy this WhatsApp Parent RSVP message:', msg);
  }
}

export async function copyActiveRsvpLink() {
  const r = getRsvpByTokenFromState(activeModalRsvpToken);
  if (!r) return;
  const url = buildRsvpShareUrl(r.token);
  try {
    await navigator.clipboard.writeText(url);
    alert('🔗 Parent RSVP link copied to clipboard!');
  } catch (_) {
    prompt('Copy this Parent RSVP link:', url);
  }
}

export async function applyActiveRsvpToPitchUI() {
  const r = getRsvpByTokenFromState(activeModalRsvpToken);
  if (!r) return;
  const treatMaybe = Boolean(document.getElementById('rsvpTreatMaybeOffCb')?.checked);
  const res = await applyRsvpToCurrentMatchUnavailable({
    rsvpDoc: r,
    treatMaybeAsUnavailable: treatMaybe
  });
  alert(`✅ Synced RSVP availability across all ${res.updatedPeriods} periods (${res.unavailableCount} player(s) marked Unavailable).`);
  closeRsvpManagerModal();
}

export async function applyActiveRsvpToSplitterUI() {
  const r = getRsvpByTokenFromState(activeModalRsvpToken);
  if (!r) return;
  const treatMaybe = Boolean(document.getElementById('rsvpTreatMaybeOffCb')?.checked);
  if (typeof window.applyRsvpToSquadSplitter === 'function') {
    window.applyRsvpToSquadSplitter(r, treatMaybe);
  }
  closeRsvpManagerModal();
  if (typeof window.switchView === 'function') {
    window.switchView('splitter');
  }
}

export async function toggleActiveRsvpClosedUI() {
  const r = getRsvpByTokenFromState(activeModalRsvpToken);
  if (!r) return;
  await toggleRsvpPollActive(r.token, r.active === false);
  renderRsvpManagerModal();
}

export async function deleteActiveRsvpUI() {
  const r = getRsvpByTokenFromState(activeModalRsvpToken);
  if (!r) return;
  if (!confirm('Delete this Parent RSVP check-in poll and all its responses?')) return;
  await deleteRsvpPoll(r.token);
  closeRsvpManagerModal();
}
