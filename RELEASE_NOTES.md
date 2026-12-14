# MatchDay Ready — Club-Wide Edition (v2.0) Release Notes & Milestone Breakdown

**Live Production URL:** [https://matchday-ready.web.app](https://matchday-ready.web.app)  
**GitHub Repository:** [https://github.com/neildrosario/MatchDay-Ready](https://github.com/neildrosario/MatchDay-Ready)  
**Default Club Seed:** Straffan Association Football Club (`straffan_afc`)  
**Default Club Admin & Teams:** Neil D'Rosario (`U10 White` & `U10 Green`)

---

## Executive Summary

**MatchDay Ready v2.0 (Club-Wide Edition)** transforms the original single-file beta prototype ([legacy-prototype.html](file:///home/neildrosario/MatchDay-Ready/legacy-prototype.html)) into a scalable, multi-tenant cloud application built on **Vite**, **Tailwind CSS**, and **Firebase v10 (Authentication, Cloud Firestore & Hosting)**. It supports 30+ coaches across an entire club pathway—from **U7 Mini-Soccer (`5v5`, `6v6`, `7v7`)** to **Youth & Senior (`9v9`, `11v11`)**—with real-time co-coach sync, shared age-group player pools, automated squad splitting, tactical formation remapping, and a pocket-safe sideline match clock.

```mermaid
flowchart LR
    M1["M1–M5: Firebase, Auth & Admin"] --> M6["M6–M7: 25 Formations & Periods"]
    M6 --> M8["M8–M9: Squad Splitter & Timer"]
    M8 --> M10["M10–M12: PWA, Season Memory & Events"]
    M10 --> M13["M13–M14: 4-Role RBAC & Club Admin"]
    M13 --> M15["M15–M16: Multi-Club Hub & Unit Tests"]
    M15 --> M17["M17: Glass/Neo UI & RBAC Hardening"]
    M17 --> M18["M18: Seasons & Fixture Calendar"]
    M18 --> M19["M19: Opt-In Analytics & Dev Officer"]
    M19 --> M20["M20: Parent RSVP Check-In"]
    M20 --> M21["M21: Timed Subs & Staggered Halves"]
```

---

## Detailed Breakdown by Milestone

### Milestone 1: Project Scaffolding & Firebase Foundation
* **Files:** [package.json](file:///home/neildrosario/MatchDay-Ready/package.json), [vite.config.js](file:///home/neildrosario/MatchDay-Ready/vite.config.js), [src/firebase.js](file:///home/neildrosario/MatchDay-Ready/src/firebase.js), [firebase.json](file:///home/neildrosario/MatchDay-Ready/firebase.json), [firestore.rules](file:///home/neildrosario/MatchDay-Ready/firestore.rules), [firestore.indexes.json](file:///home/neildrosario/MatchDay-Ready/firestore.indexes.json)
* **What Was Built:**
  * Preserved the original Netlify single-file prototype as [legacy-prototype.html](file:///home/neildrosario/MatchDay-Ready/legacy-prototype.html) and migrated to a modular ES6 architecture with Vite + Tailwind CSS + Firebase v10.
  * Configured Cloud Firestore with **IndexedDB offline persistence (`persistentLocalCache`)** so sideline updates work instantaneously even on pitches with poor mobile signal.
  * Hardened multi-tenant Firestore Security Rules ([firestore.rules](file:///home/neildrosario/MatchDay-Ready/firestore.rules)) enforcing club membership and team assignment checks across `clubs`, `teams`, `users`, `players`, `matches`, and `lineups`.

---

### Milestone 2: Authentication, Role-Based Access Control (RBAC) & Team Selector
* **Files:** [src/auth.js](file:///home/neildrosario/MatchDay-Ready/src/auth.js), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html)
* **What Was Built:**
  * **Coach Authentication Modal:** Supports **Email/Password Sign-In & Registration** and **Google Sign-In** with `onAuthStateChanged` session persistence, plus a **Local Club Mode** fallback for offline testing.
  * **Automatic First-Login Club Seeding:** Seeds **Straffan AFC (`straffan_afc`)** with **Neil D'Rosario** as Club Admin (`ADMIN`) managing **🛡️ U10 White (U10)** and **🛡️ U10 Green (U10)**.
  * **Header Team Switcher:** Allows coaches and managers assigned to multiple squads to switch teams with one tap in the top bar.

---

### Milestone 3: Real-Time Firestore Data Layer & Shared Roster Conflict Detection
* **Files:** [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/pitch.js](file:///home/neildrosario/MatchDay-Ready/src/pitch.js)
* **What Was Built:**
  * **Real-Time Co-Coach Sync (`onSnapshot`):** Changes made by one coach on a match or lineup immediately appear on their co-coach's phone.
  * **Shared Age-Group Player Pool (`allowedTeamIds`):** Players belong to a primary team (`primaryTeamId`) but can be shared across sibling teams in the same age group (`🔗Manage Shared Age-Group Player Pool`).
  * **Live Conflict Warning Banner:** Automatically detects if a shared player is selected on two different club teams on the same date and period, displaying a non-blocking alert: `⚠️ [Player] is also assigned to [Other Team] (Pos) in Q1`.

---

### Milestone 4: Core Sideline Features, Accurate 50/50 Swap Accounting & Beta Importer
* **Files:** [src/pitch.js](file:///home/neildrosario/MatchDay-Ready/src/pitch.js), [src/stats.js](file:///home/neildrosario/MatchDay-Ready/src/stats.js), [src/export.js](file:///home/neildrosario/MatchDay-Ready/src/export.js)
* **What Was Built:**
  * Retained all core sideline tools: fractional period lengths (e.g., `12.5m`), **🪄 Auto-Fair Squad** rotation, **🔄 Mid-Period Swap** modal, **🚫 Unavailable / Resting This Week** checkboxes, and **Copy Prev Period**.
  * **Upgraded 50/50 Swap Minute Calculation:** Credits **both** the incoming substitute and the outgoing player with 50% of the period's minutes in that positional group (`GK`, `DEF`, `MID`, `ATT`).
  * **📥 Legacy Beta Data Importer:** One-click migration button to import existing `uFootballAppV7` data from browser `localStorage` into the selected Firestore team.

---

### Milestone 5 (5A, 5B & 5C): Admin Coach Management, Bulk Roster Paste & Live Cloud Hosting
* **Files:** [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/stats.js](file:///home/neildrosario/MatchDay-Ready/src/stats.js), [.github/workflows/firebase-hosting.yml](file:///home/neildrosario/MatchDay-Ready/.github/workflows/firebase-hosting.yml)
* **What Was Built:**
  * **Milestone 5A (Cloud Deployment & CI/CD):** Pushed full repository to GitHub (`neildrosario/MatchDay-Ready`) and deployed live to **[https://matchday-ready.web.app](https://matchday-ready.web.app)**.
  * **Milestone 5B (👥 Admin: Manage Coaches & Team Access):** Allows Club Admins to pre-authorize coaches by email, assign/unassign specific teams via 1-tap toggle pills (`✓ U10 White`, `+ U10 Green`), and set roles (`ADMIN`, `COACH`, `VIEWER`) directly from the app UI.
  * **Milestone 5C (📋 Bulk Paste Squad List & 🧹 Clear Team Players):** Allows coaches to wipe sample player names in one click and paste an entire squad list from WhatsApp or Excel (automatically stripping numbering like `1.`, `2)`).

---

### Milestone 6: Full Format Expansion (`5v5`–`11v11`), 25 Tactical Formations & Visual Mini-Pitch Export
* **Files:** [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/pitch.js](file:///home/neildrosario/MatchDay-Ready/src/pitch.js), [src/export.js](file:///home/neildrosario/MatchDay-Ready/src/export.js)
* **What Was Built:**
  * **5 Game Formats & 25 Tactical Shapes:**
    * **5v5:** `GK-2-2`, `GK-1-2-1`, `GK-1-3`, `GK-3-1`
    * **6v6:** `GK-2-2-1`, `GK-3-1-1`, `GK-2-1-2`, `GK-1-3-1`
    * **7v7:** `GK-2-3-1`, `GK-3-2-1`, `GK-2-1-3`, `GK-2-2-2`, `GK-3-1-2`
    * **9v9:** `GK-3-3-2`, `GK-3-2-3`, `GK-3-4-1`, `GK-2-4-2`, `GK-4-3-1`, `GK-2-3-3`
    * **11v11:** `GK-4-3-3`, `GK-4-4-2`, `GK-4-2-3-1`, `GK-3-5-2`, `GK-3-4-3`, `GK-5-3-2`
  * **Per-Period Tactical Shape Selector & Smart Player Remapper:** Coaches can change formation for a specific period (e.g. switching from `GK-2-3-1` in Q1 to `GK-3-2-1` in Q3) without losing players already on the pitch, or click **Apply Q1–Q4** to apply a shape across the entire match.
  * **Visual Mini-Pitch PNG Export (`📸 Share Sheet`):** Each period card on the exported team sheet image renders its `📐 Formation` badge and a visual mini tactical pitch showing the exact formation lines (`ATT`, `MID`, `DEF`, `GK`) for that period.

---

### Milestone 7: Older Age-Group Essentials (`2 Halves` / `3 Thirds` / `4 Quarters` & Specialist `🧤 GK` / Position Tags)
* **Files:** [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/pitch.js](file:///home/neildrosario/MatchDay-Ready/src/pitch.js), [src/stats.js](file:///home/neildrosario/MatchDay-Ready/src/stats.js), [src/export.js](file:///home/neildrosario/MatchDay-Ready/src/export.js)
* **What Was Built:**
  * **Period Mode Selector (`4 Qtrs` | `3 Thirds` | `2 Halves`):** Adapts the pitch tabs (`Q1–Q4`, `T1–T3`, `H1–H2`), stats engine, and PNG export to match youth/senior league rules.
  * **Specialist `🧤 GK` & Preferred Zone Tags (`🔄 Any`, `🧤 GK`, `🛡️ DEF`, `⚙️ MID`, `⚡ ATT`):** Coaches can tag specialist goalkeepers and preferred outfield roles in **📊 Squad & Stats**. **🪄 Auto-Fair Squad** automatically keeps specialist GKs in goal (when tagged) and prioritizes preferred zones while still ensuring fair total playing time across the squad.

---

### Milestone 8: Age-Group "Matchday Squad Splitter" (25 Kids $\rightarrow$ 3 Teams Workflow)
* **Files:** [src/splitter.js](file:///home/neildrosario/MatchDay-Ready/src/splitter.js), [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html)
* **What Was Built:**
  * **Dedicated `📋 Squad Splitter` Tab:** Built for Lead Managers managing large age-group pools (e.g., 25 kids split across `White`, `Green`, and `Blue` with 3 matchday coaches).
  * **1-Tap Attendance & `🪄 Auto-Split Evenly`:** Mark absentees as `🚫 Off`, then tap team pills or click **🪄 Auto-Split Evenly** to distribute available players evenly across all sibling teams while balancing `🧤 GK`, `DEF`, `MID`, and `ATT` roles first.
  * **`🚀 Publish Squads to Coaches` & `📋 WhatsApp` Summary:** Locks in each team's matchday roster for that date, pre-generates fair starting lineups across all periods for all teams, and copies a formatted WhatsApp squad announcement to the clipboard.

---

### Milestone 9: Live Sideline Match Timer & 50% Mid-Period Sub Alert Bar
* **Files:** [src/timer.js](file:///home/neildrosario/MatchDay-Ready/src/timer.js), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html)
* **What Was Built:**
  * **Pocket-Safe Wall-Clock Timer:** Anchored to `Date.now()` timestamps per match and period so locking a phone screen in a coach's pocket never causes timer drift.
  * **50% Mid-Period Sub Window Alert:** Flashes an amber alert banner (`🔔 50% Mid-Q1 Sub Window Due!`), triggers haptic vibration + audio chime, and provides a 1-tap **`🔄 Make Sub`** button to open the Mid-Period Swap modal.
  * **Full-Time Alert & Period Advancement:** Signals full time with a 1-tap **`⏭️ Go to Next Period`** button.

---

### Milestone 10: Installable Mobile PWA + "Keep Screen Awake" Sideline Mode
* **Files:** [public/manifest.webmanifest](file:///home/neildrosario/MatchDay-Ready/public/manifest.webmanifest), [public/icon.svg](file:///home/neildrosario/MatchDay-Ready/public/icon.svg), [public/sw.js](file:///home/neildrosario/MatchDay-Ready/public/sw.js), [src/timer.js](file:///home/neildrosario/MatchDay-Ready/src/timer.js)
* **What Was Built:**
  * **Installable PWA:** Added Web App Manifest, vector tactical pitch icon, and offline Service Worker so coaches can tap **"Add to Home Screen"** on iOS and Android for a standalone full-screen experience.
  * **Screen Wake Lock (`🔆 Keep Awake`):** Integrates `navigator.wakeLock` so the phone screen never dims or locks while the match timer is running on the touchline.

---

### Milestone 11: Season-Aware Fair Rotation ("Multi-Week Fairness Memory")
* **Files:** [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/pitch.js](file:///home/neildrosario/MatchDay-Ready/src/pitch.js), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html)
* **What Was Built:**
  * **Historical Fairness Engine (`getHistoricalSeasonFairnessSeed`):** Calculates each player's historical playing time deficit/surplus and positional history (`GK`, `DEF`, `MID`, `ATT`) across all prior match dates.
  * **`⚖️ Balance Auto-Fair rotation with Season-to-Date minutes` Toggle:** Enabled by default so players who received fewer minutes or played `GK` in previous weeks automatically get prioritized in today's rotation.

---

### Milestone 12: Live Sideline Match Events & Highlights (Goals, Assists, Saves & Effort Stars)
* **Files:** [src/pitch.js](file:///home/neildrosario/MatchDay-Ready/src/pitch.js), [src/stats.js](file:///home/neildrosario/MatchDay-Ready/src/stats.js), [src/export.js](file:///home/neildrosario/MatchDay-Ready/src/export.js), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html)
* **What Was Built:**
  * **1-Tap Sideline Event Logger (`⚽ + Event`):** Log **⚽ Goals** (with optional **👟 Assist**), **🧤 Great Saves**, **🌟 Effort / POTM Stars**, **🟨 Yellow / 🟥 Red Cards**, and **📝 Coach Tactical Notes**, automatically stamped with the active period and live timer minute (`Q2 06'`).
  * **Stats & Team Sheet Integration:** Displays `⚽`, `👟`, `🌟`, `🟨`, and `🟥` badges next to players in **📊 Squad & Stats** (per match and full season) and prints period highlights directly on the exported **📸 Share Sheet** PNG.

---

### Milestone 13: Access Control Hardening, 4-Role RBAC & Invites + Join Code Approval Gate
* **Files:** [firestore.rules](file:///home/neildrosario/MatchDay-Ready/firestore.rules), [firestore.indexes.json](file:///home/neildrosario/MatchDay-Ready/firestore.indexes.json), [src/permissions.js](file:///home/neildrosario/MatchDay-Ready/src/permissions.js), [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/auth.js](file:///home/neildrosario/MatchDay-Ready/src/auth.js), [src/pitch.js](file:///home/neildrosario/MatchDay-Ready/src/pitch.js), [src/splitter.js](file:///home/neildrosario/MatchDay-Ready/src/splitter.js), [src/stats.js](file:///home/neildrosario/MatchDay-Ready/src/stats.js), [ROADMAP.md](file:///home/neildrosario/MatchDay-Ready/ROADMAP.md)
* **What Was Built:**
  * **4-Role RBAC Hierarchy:** `admin` (Club Admin), `lead` (Age-Group Lead with `assignedAgeGroups` scope), `coach` (Team Coach), and `viewer` (strict Read-Only Viewer enforced in both Firestore rules and UI).
  * **Zero Auto-Admin Fallback & Hardened Multi-Tenant Rules:** Removed silent admin creation for uninvited signups, locked `users/{uid}` against self-privilege escalation, enforced club-scoped `isClubAdmin(clubId)`, stamped `clubId` onto all `matches` & `lineups` (with safe automatic backfill for existing Straffan AFC docs), and scoped all Firestore real-time listeners by `clubId`.
  * **Dual Onboarding (Email Invites + Club Join Code Approval Queue):** Added dedicated `invites`, `joinCodes`, and `joinRequests` collections. Invited emails auto-activate on login with exact Admin-assigned permissions; uninvited coaches enter a Club Join Code (`?code=...` supported) and wait on a real-time Access Gate that unlocks live once approved.
  * **Last-Admin Safeguard & Member Suspension:** Prevents demoting/deleting the club's final active admin and supports pausing/reactivating member access.

---

### Milestone 14: Dedicated Club Admin Dashboard (`🛡️ Admin` Tab)
* **Files:** [src/admin.js](file:///home/neildrosario/MatchDay-Ready/src/admin.js), [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/main.js](file:///home/neildrosario/MatchDay-Ready/src/main.js), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html)
* **What Was Built:**
  * **Dedicated Admin-Only Top-Level Tab (`🛡️ Admin`):** Hidden from non-admins, with a live pending join-request count badge.
  * **4 Governance Sub-Tabs:**
    * **👥 Staff:** Approval Queue with inline role + team/age-group picker, Email Invite composer, Pending Invites list with 1-click WhatsApp copy/revoke, and searchable/filterable Club Members directory.
    * **🛡️ Teams:** Teams grouped by age group with player/staff counts, inline Edit Team (name, age group, format, periods, minutes), Create Team, and Delete Team.
    * **🏟️ Club:** Live club KPIs (Teams, Players, Staff, Matches), Club Profile/Branding editor with **Club Crest / Logo Upload** (rendered in the top-right app header and exported Share Sheets), and Join Code manager (custom code, rotate, pause/enable, WhatsApp link copy).
    * **🎓 Season:** Club-wide shared player overview and 1-click **End-of-Season Age-Group Rollover** (e.g. `U10` $\rightarrow$ `U11` across teams, players, and Age-Group Leads).

---

### Milestone 15: Multi-Club Self-Onboarding, Club Switcher & Club-Neutral Branding
* **Files:** [firestore.rules](file:///home/neildrosario/MatchDay-Ready/firestore.rules), [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/auth.js](file:///home/neildrosario/MatchDay-Ready/src/auth.js), [src/main.js](file:///home/neildrosario/MatchDay-Ready/src/main.js), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html)
* **What Was Built:**
  * **3-Path Self-Onboarding Hub (`#accessGateModal`):** Unattached users (and existing users opening the Club Hub) can **Accept an Email Invite**, **Join an Existing Club via Join Code**, or **Register a Brand-New Isolated Club** (auto-generating a unique `clubId`, club-namespaced first team, and active Club Join Code as founding Admin).
  * **Multi-Club Memberships & Header Club Switcher:** Users belonging to 2+ clubs get a live **Header Club Switcher** (`#clubSwitcherSelect`) plus a **Your Clubs** panel in the Club Hub to switch clubs in 1 tap (dynamically updating club crest, name, role, teams, players, and matches).
  * **Zero-Trust Multi-Club Firestore Rules:** Enforces `isValidClubSwitch`, `isValidNewClubAddition`, `isValidAdditionalInviteClaim`, and `isAdminUpdatingClubMembership` so users can switch between authorized clubs or register new isolated clubs without any possibility of role escalation or cross-club tampering.
  * **Club-Neutral Sign-In & Dynamic Title:** Removed hardcoded Straffan AFC strings from the generic sign-in screen and browser title, dynamically branding the app to whichever club is active.

---

### Milestone 16: Pure Domain Engine Extraction, Automated Test Suite & Docs Sync
* **Files:** [src/engine.js](file:///home/neildrosario/MatchDay-Ready/src/engine.js), [tests/permissions.test.js](file:///home/neildrosario/MatchDay-Ready/tests/permissions.test.js), [tests/stats-and-swaps.test.js](file:///home/neildrosario/MatchDay-Ready/tests/stats-and-swaps.test.js), [tests/fairness-and-formations.test.js](file:///home/neildrosario/MatchDay-Ready/tests/fairness-and-formations.test.js), [tests/splitter-and-utils.test.js](file:///home/neildrosario/MatchDay-Ready/tests/splitter-and-utils.test.js), [package.json](file:///home/neildrosario/MatchDay-Ready/package.json), [.github/workflows/firebase-hosting.yml](file:///home/neildrosario/MatchDay-Ready/.github/workflows/firebase-hosting.yml), [README.md](file:///home/neildrosario/MatchDay-Ready/README.md), [ROADMAP.md](file:///home/neildrosario/MatchDay-Ready/ROADMAP.md)
* **What Was Built:**
  * **Pure Domain Engine (`src/engine.js`):** Extracted zero-DOM, zero-Firebase engines for all 25 formations, smart remapping, 50/50 swap & match event stats, season-aware Auto-Fair rotation, age-group squad splitting, shared player conflict detection, join code/slug utilities, and universal `uFootballApp` legacy parsing—removing ~600 lines of duplicated code across `db.js`, `pitch.js`, `stats.js`, and `splitter.js`.
  * **Zero-Dependency Unit Test Suite (`npm test`):** Added 4 test suites using Node's native `node:test` runner covering 4-role RBAC + Last-Admin safeguards, 50/50 fractional swaps + events, all 25 formations + season-aware rotation, and 25-kid Squad Splitter distribution.
  * **CI Quality Gate & Docs Sync:** Wired `npm test` into GitHub Actions before every production build & Firebase Hosting deploy, and brought [README.md](file:///home/neildrosario/MatchDay-Ready/README.md), [ROADMAP.md](file:///home/neildrosario/MatchDay-Ready/ROADMAP.md), and [RELEASE_NOTES.md](file:///home/neildrosario/MatchDay-Ready/RELEASE_NOTES.md) fully up to date.

---

### Milestone 17: Multi-Theme UX Overhaul (`Glass & Turf` & `Neo`), Platform Admin & Auth/RBAC Hardening
* **Files:** [src/theme.js](file:///home/neildrosario/MatchDay-Ready/src/theme.js), [src/theme-glass-turf.css](file:///home/neildrosario/MatchDay-Ready/src/theme-glass-turf.css), [src/theme-neo.css](file:///home/neildrosario/MatchDay-Ready/src/theme-neo.css), [src/neo.js](file:///home/neildrosario/MatchDay-Ready/src/neo.js), [src/swipe.js](file:///home/neildrosario/MatchDay-Ready/src/swipe.js), [src/auth.js](file:///home/neildrosario/MatchDay-Ready/src/auth.js), [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/admin.js](file:///home/neildrosario/MatchDay-Ready/src/admin.js), [src/permissions.js](file:///home/neildrosario/MatchDay-Ready/src/permissions.js), [firestore.rules](file:///home/neildrosario/MatchDay-Ready/firestore.rules), [firestore.indexes.json](file:///home/neildrosario/MatchDay-Ready/firestore.indexes.json), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html), [tests/theme.test.js](file:///home/neildrosario/MatchDay-Ready/tests/theme.test.js), [tests/swipe.test.js](file:///home/neildrosario/MatchDay-Ready/tests/swipe.test.js), [tests/neo.test.js](file:///home/neildrosario/MatchDay-Ready/tests/neo.test.js), [tests/permissions.test.js](file:///home/neildrosario/MatchDay-Ready/tests/permissions.test.js)
* **What Was Built:**
  * **3-Theme Opt-In UI Switcher (`Classic` | `Glass & Turf` | `Neo`):** Added a native popover theme picker (with `?ui=` URL override) supporting the original **Classic** dark UI, **Glass & Turf** frosted stadium styling, and **Neo** light neo-bank styling.
  * **Floating Sideline Controls & Fluid Transitions:** Added a speed-dial Floating Action Button (`Auto-Fair`, `Mid-Sub`, `Log Event`, `Share Sheet`), scroll-aware Floating Mini-Timer pill, bottom-sheet modal presentation, sliding bottom-dock active indicator, and directional View Transitions across both `Neo` and `Glass & Turf`.
  * **Mobile Sideline Ergonomics:** Compacted the top header to 2 rows, collapsed match details into an expandable accordion, moved the live match timer directly beneath the pitch, tightened period/action pills, moved custom team config below pitch actions, and added horizontal swipe navigation between bottom-nav tabs.
  * **Streamlined Auth, Team Requests & RBAC Controls:** Added seamless pre-authorized SSO invite claiming, instant join-code coach profile creation paired with team access requests (`teamRequests`) approvable by Admins or Age-Group Leads, per-staff **Splitter** & **Stats** tab visibility toggles, sandbox bypass removal, and 1-tap local browser data cloud recovery.
  * **Platform Admin & Role Preview:** Added Overall Platform Admin multi-club visibility/switching across all registered clubs plus an Admin-to-Lead view toggle (scoped to chosen age groups such as `U10` or `U8`).
  * **Expanded Automated Tests:** Grew the unit test suite to 39 passing tests across 7 suites (`permissions`, `stats-and-swaps`, `fairness-and-formations`, `splitter-and-utils`, `theme`, `swipe`, and `neo`).

---

### Milestone 18: Season & Fixture Calendar Management
* **Files:** [src/engine.js](file:///home/neildrosario/MatchDay-Ready/src/engine.js), [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/fixtures.js](file:///home/neildrosario/MatchDay-Ready/src/fixtures.js), [src/pitch.js](file:///home/neildrosario/MatchDay-Ready/src/pitch.js), [src/stats.js](file:///home/neildrosario/MatchDay-Ready/src/stats.js), [src/admin.js](file:///home/neildrosario/MatchDay-Ready/src/admin.js), [src/export.js](file:///home/neildrosario/MatchDay-Ready/src/export.js), [src/main.js](file:///home/neildrosario/MatchDay-Ready/src/main.js), [src/swipe.js](file:///home/neildrosario/MatchDay-Ready/src/swipe.js), [src/theme-glass-turf.css](file:///home/neildrosario/MatchDay-Ready/src/theme-glass-turf.css), [src/theme-neo.css](file:///home/neildrosario/MatchDay-Ready/src/theme-neo.css), [firestore.rules](file:///home/neildrosario/MatchDay-Ready/firestore.rules), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html), [public/sw.js](file:///home/neildrosario/MatchDay-Ready/public/sw.js), [tests/seasons-and-fixtures.test.js](file:///home/neildrosario/MatchDay-Ready/tests/seasons-and-fixtures.test.js)
* **What Was Built:**
  * **Club Season Selector & Archiving (`🛡️ Admin → 🎓 Season`):** Club Admins can create new seasons (e.g. `2026/27`, `2027/28`), switch the active club season, and archive/unarchive past seasons. Matches are automatically tagged with their season, Auto-Fair's season-to-date fairness memory resets cleanly per season, and **📊 Stats** now supports per-season filtering alongside All-Time totals.
  * **Dedicated `📅 Fixtures` Calendar Tab:** Added a top-level **Fixtures** tab in the fixed bottom navigation bar (and swipe navigation) with a Season Selector, **This Team / All Teams** toggle, 4-card Season Record summary (`Played`, `W–D–L`, `GF:GA / GD`, `Upcoming`), **All / Upcoming / Results** filter pills, 1-tap **Open Pitch** jump, and **📋 Share** WhatsApp fixture list export.
  * **Fixture Scheduling, Venue Details & Scoreline Tracking:** Added `#fixtureModal` (styled across Classic, Glass & Turf, and Neo themes) plus inline fields inside the collapsible Match Details accordion for **Home / Away / Neutral**, **Kick-Off Time**, **Venue / Pitch**, **Competition** (`League`, `Cup`, `Friendly`, `Blitz`, `Tournament`), **Status** (`Scheduled`, `Completed`, `Postponed`, `Cancelled`), and **Scoreline (`Us – Opp`)** with 1-tap **⚡ Sync Logged Goals** from recorded pitch goal events. Rescheduling a fixture safely migrates any existing quarter lineups to the new date/team.
  * **Team Sheet Export & Rules Update:** Printed kick-off time, Home/Away + venue, competition, and scoreline directly onto exported **📸 Share Sheet** PNGs, and updated [firestore.rules](file:///home/neildrosario/MatchDay-Ready/firestore.rules) so coaches and Age-Group Leads can delete fixtures/lineups for their own editable teams.
  * **Automated Unit Tests:** Added [tests/seasons-and-fixtures.test.js](file:///home/neildrosario/MatchDay-Ready/tests/seasons-and-fixtures.test.js) bringing the suite to 44 passing tests across 8 suites.

---

### Milestone 19: Opt-In Season Analytics, Coach Exports & Club Development Officer View
* **Files:** [src/permissions.js](file:///home/neildrosario/MatchDay-Ready/src/permissions.js), [src/engine.js](file:///home/neildrosario/MatchDay-Ready/src/engine.js), [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/analytics.js](file:///home/neildrosario/MatchDay-Ready/src/analytics.js), [src/stats.js](file:///home/neildrosario/MatchDay-Ready/src/stats.js), [src/admin.js](file:///home/neildrosario/MatchDay-Ready/src/admin.js), [src/main.js](file:///home/neildrosario/MatchDay-Ready/src/main.js), [src/swipe.js](file:///home/neildrosario/MatchDay-Ready/src/swipe.js), [src/theme-glass-turf.css](file:///home/neildrosario/MatchDay-Ready/src/theme-glass-turf.css), [src/theme-neo.css](file:///home/neildrosario/MatchDay-Ready/src/theme-neo.css), [firestore.rules](file:///home/neildrosario/MatchDay-Ready/firestore.rules), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html), [public/sw.js](file:///home/neildrosario/MatchDay-Ready/public/sw.js), [tests/permissions.test.js](file:///home/neildrosario/MatchDay-Ready/tests/permissions.test.js), [tests/analytics-and-dev-officer.test.js](file:///home/neildrosario/MatchDay-Ready/tests/analytics-and-dev-officer.test.js)
* **What Was Built:**
  * **Strict Admin Opt-In Governance (Default OFF):** Added `canViewAnalytics` and `canViewDevOfficer` per-staff flags enforced across UI, `db.js`, and zero-trust [firestore.rules](file:///home/neildrosario/MatchDay-Ready/firestore.rules) (`boolFlagDefaultFalse`). Both remain **OFF by default** for non-admin staff (including join-code signups) unless explicitly checked during initial invite/approval setup or activated by a Club Admin in **`🛡️ Admin → 👥 Staff`**.
  * **Team Season Analytics (`📊 Stats → 📈 Analytics`):** Added a 0–100 **Playing-Time Fairness Index**, color-coded horizontal stacked fairness chart (`GK`/`DEF`/`MID`/`ATT` with Squad Average reference line), under-played alerts (`< 80%`), **Top Scorers / Assists / Effort & POTM Stars** leaderboards, and interactive **Player Season Cards** with 1-tap **📸 PNG Download**.
  * **Club Development Officer View (`📊 Stats → 🎓 Dev Officer`):** Consolidates **all age groups and teams within the club** into one pathway overview (sorted naturally `U7`–`U18+`), with club-wide KPIs (active participation, club fairness score, multi-position development %, shared pool), Development Attention alerts, age-group filter pills, 1-tap team drill-down, and club-wide leaderboards. Dedicated Development Officers with `Stats` disabled automatically see **`📈 Analytics`** in the bottom nav.
  * **Coach & Club Exports:** Added 1-tap **📥 CSV** spreadsheet downloads and **🖨️ Printable PDF Season Reports** (with Club Crest) for both individual teams and the consolidated Club Development Officer pathway.
  * **Automated Unit Tests:** Expanded [tests/permissions.test.js](file:///home/neildrosario/MatchDay-Ready/tests/permissions.test.js) and added [tests/analytics-and-dev-officer.test.js](file:///home/neildrosario/MatchDay-Ready/tests/analytics-and-dev-officer.test.js) bringing the suite to 49 passing tests across 9 suites.

---

### Milestone 20: Matchday Parent RSVP / Availability Check-In
* **Files:** [src/engine.js](file:///home/neildrosario/MatchDay-Ready/src/engine.js), [src/db.js](file:///home/neildrosario/MatchDay-Ready/src/db.js), [src/rsvp.js](file:///home/neildrosario/MatchDay-Ready/src/rsvp.js), [src/pitch.js](file:///home/neildrosario/MatchDay-Ready/src/pitch.js), [src/splitter.js](file:///home/neildrosario/MatchDay-Ready/src/splitter.js), [src/fixtures.js](file:///home/neildrosario/MatchDay-Ready/src/fixtures.js), [src/main.js](file:///home/neildrosario/MatchDay-Ready/src/main.js), [src/swipe.js](file:///home/neildrosario/MatchDay-Ready/src/swipe.js), [src/theme-glass-turf.css](file:///home/neildrosario/MatchDay-Ready/src/theme-glass-turf.css), [src/theme-neo.css](file:///home/neildrosario/MatchDay-Ready/src/theme-neo.css), [firestore.rules](file:///home/neildrosario/MatchDay-Ready/firestore.rules), [firestore.indexes.json](file:///home/neildrosario/MatchDay-Ready/firestore.indexes.json), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html), [public/sw.js](file:///home/neildrosario/MatchDay-Ready/public/sw.js), [tests/rsvp.test.js](file:///home/neildrosario/MatchDay-Ready/tests/rsvp.test.js)
* **What Was Built:**
  * **Zero-Login Parent Check-In Page (`?rsvp=<token>`):** Parents open a coach-shared link directly from WhatsApp (no account or sign-in needed), see the club-branded match card (date, kick-off, Home/Away, venue, opposition, live squad counts), tap their child's name, and submit **✅ IN / ❓ MAYBE / ❌ OUT** with an optional note. Uses Firestore dot-notation updates (`responses.<playerId>`) so concurrent parent replies never collide.
  * **Capability-Token Security (`rsvps/{token}`):** Hardened [firestore.rules](file:///home/neildrosario/MatchDay-Ready/firestore.rules) with exact-token `get` access (no public listing), public `update` strictly limited to `responses` & `updatedAt` while `active == true`, and instant write-locking when the coach closes check-in.
  * **Coach RSVP Manager Modal (`#rsvpManagerModal`):** Generate or refresh team-level or age-group-wide RSVP links, copy a formatted WhatsApp parent invite in 1 tap, preview the parent screen, override individual replies manually, and close/reopen or delete polls.
  * **Direct Feed Into Fixtures, Squad Splitter & Pitch:** Shows live `✅ / ❓ / ❌` RSVP badges on upcoming fixture cards and Squad Splitter roll-call rows, with 1-tap **`⚡ Apply RSVP`** in Squad Splitter (auto-marking `OUT` players `🚫 Off`) and **`⚡ Sync Off`** on Pitch (syncing unavailable players across all match periods).
  * **Automated Unit Tests:** Added [tests/rsvp.test.js](file:///home/neildrosario/MatchDay-Ready/tests/rsvp.test.js) bringing the suite to 54 passing tests across 10 suites.

---

### Milestone 21: Timed In-Period Substitutions, Tactics-Board Sub Snapshots & Staggered Auto-Fair Halves
* **Files:** [src/engine.js](file:///home/neildrosario/MatchDay-Ready/src/engine.js), [src/pitch.js](file:///home/neildrosario/MatchDay-Ready/src/pitch.js), [src/timer.js](file:///home/neildrosario/MatchDay-Ready/src/timer.js), [src/export.js](file:///home/neildrosario/MatchDay-Ready/src/export.js), [src/main.js](file:///home/neildrosario/MatchDay-Ready/src/main.js), [src/theme-glass-turf.css](file:///home/neildrosario/MatchDay-Ready/src/theme-glass-turf.css), [src/theme-neo.css](file:///home/neildrosario/MatchDay-Ready/src/theme-neo.css), [index.html](file:///home/neildrosario/MatchDay-Ready/index.html), [public/sw.js](file:///home/neildrosario/MatchDay-Ready/public/sw.js), [tests/timed-subs.test.js](file:///home/neildrosario/MatchDay-Ready/tests/timed-subs.test.js)
* **What Was Built:**
  * **Bracketed Tactics-Board Sub Plan (Starting Lineup Intact):** Planned and live substitutions no longer overwrite the starting player on the pitch board; each slot displays its starter with scheduled/confirmed substitutes and within-period sub times directly underneath in brackets—e.g. `(Leo 15')`, `(✓ Leo 15')`, or chained `(Leo 10' → Max 20')`—styled across Classic, Glass & Turf, and Neo themes.
  * **1-Tap Quick Bench Sub (Live / Injury Subs):** Starting bench pills are interactive buttons showing each sub's scheduled entry time (`⏱️ 15' CM`) or unscheduled status. Tapping any bench player opens a quick-sub bar pre-filled with the live timer minute (for instant injury/live subs) or quick minute presets, turning pitch slots into 1-tap targets.
  * **Live Confirmation & 1-Tap "Completed as Planned":** Confirm subs live from scheduled Match Timer alerts (with progress-bar sub ticks and live-minute capture), pitch slot pills, or the Sub Plan log—or tap **✅ Completed as Planned** at Full Time / in the Sub Plan header to confirm all remaining planned subs at once.
  * **Exact Chronological Timeline Stats & Auto-Planned Staggered Halves:** Replaced fixed 50/50 split accounting with an exact interval timeline engine (`computePeriodMinutesTimeline`, preserving 100% backward compatibility with legacy 50/50 swaps) feeding Match Minutes Preview, Match/Season Stats, Analytics, and Season Fairness Memory. Added **🔄 Auto-plan staggered subs** in **🪄 Auto-Fair** (enabled by default for `2 Halves`) so longer halves balance minutes cleanly across all available players.
  * **Share Sheet PNG Snapshot & Automated Tests:** Exported **📸 Share Sheet** PNGs print the bracketed `(Sub 15')` strip beneath each starter on the mini-pitch, a chronological **🔄 Sub Schedule**, and bench entry times. Added [tests/timed-subs.test.js](file:///home/neildrosario/MatchDay-Ready/tests/timed-subs.test.js) bringing the suite to 59 passing tests across 11 suites.
