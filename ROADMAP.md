# MatchDay Ready — Roadmap (Milestones 13+)

All planned Milestones 1–21 are complete and documented in [RELEASE_NOTES.md](./RELEASE_NOTES.md).

---

## ✅ Completed Milestones (M13–M21)

### ✅ Milestone 13 (Phase 1): Access Control, 4-Role RBAC, Invites + Join Code & Firestore Hardening
- 4-role hierarchy (`admin`, `lead`, `coach`, `viewer`) enforced in [src/permissions.js](./src/permissions.js), UI views, and [firestore.rules](./firestore.rules).
- Removed silent auto-admin fallback for uninvited signups; added dedicated `invites`, `joinCodes`, and `joinRequests` collections.
- Stamped `clubId` onto all `matches` & `lineups` with safe legacy backfill, club-scoped all real-time Firestore listeners, enforced `viewer` read-only mode, and added Last-Admin safeguards.

### ✅ Milestone 14 (Phase 2): Dedicated Club Admin Dashboard & Club Crest Upload
- Dedicated admin-only **`🛡️ Admin`** tab in the fixed bottom navigation bar with 4 sub-tabs (**Staff**, **Teams**, **Club**, **Season**).
- Full Team CRUD, Join Code management (custom code, rotate, pause/enable, WhatsApp link), Pending Join Requests approval queue, Email Invites, Club Crest upload (top-right header + Share Sheet export), and End-of-Season Age-Group Rollover (`U10` → `U11`).

### ✅ Milestone 15 (Phase 3): Multi-Club Self-Onboarding & Club Switcher
- Club-neutral sign-in UI & dynamic per-club page title/branding.
- 3-path Club Hub onboarding (**Accept Email Invite** | **Join Existing Club via Join Code** | **Register New Isolated Club**).
- Multi-club memberships & live **Header Club Switcher** backed by zero-trust Firestore rules (`isValidClubSwitch`, `isValidNewClubAddition`, `isValidAdditionalInviteClaim`).

### ✅ Milestone 16: Pure Domain Engine Extraction, Automated Test Suite & Docs Sync
- Extracted pure football, stats, fairness rotation, squad splitter, conflict detection, and legacy importer logic into [src/engine.js](./src/engine.js).
- Added native Node unit tests (`npm test`) under `tests/` and wired `npm test` into GitHub Actions CI ([.github/workflows/firebase-hosting.yml](./.github/workflows/firebase-hosting.yml)).
- Synced [README.md](./README.md), [RELEASE_NOTES.md](./RELEASE_NOTES.md), and [ROADMAP.md](./ROADMAP.md).

### ✅ Milestone 17: Multi-Theme UX Overhaul (Glass & Turf / Neo), Platform Admin & Auth/RBAC Hardening
- **Opt-In Theme System (`Classic` | `Glass & Turf` | `Neo`):** Added popover theme picker ([src/theme.js](./src/theme.js)), stadium glass theme ([src/theme-glass-turf.css](./src/theme-glass-turf.css)), and light neo-bank theme ([src/theme-neo.css](./src/theme-neo.css), [src/neo.js](./src/neo.js)) with speed-dial floating action button, floating mini-timer pill, bottom-sheet modals, sliding nav indicator, and View Transitions.
- **Sideline Mobile UX & Navigation:** Compact 2-row header, collapsible match details accordion, live match timer relocated directly beneath the tactical pitch, tighter period/action pills, custom team config moved below pitch, and horizontal swipe tab navigation ([src/swipe.js](./src/swipe.js)).
- **Auth, RBAC & Platform Admin Upgrades:** Seamless pre-authorized SSO invites, instant join-code coach profile creation with team access requests (`teamRequests`), per-staff Splitter & Stats visibility controls, sandbox bypass removal, Admin-to-Lead view switcher (with age-group selector), 1-tap local browser data cloud recovery, and Overall Platform Admin club switching across all clubs.
- **Expanded Unit Tests:** Added [tests/theme.test.js](./tests/theme.test.js), [tests/swipe.test.js](./tests/swipe.test.js), [tests/neo.test.js](./tests/neo.test.js), and expanded RBAC coverage in [tests/permissions.test.js](./tests/permissions.test.js).

### ✅ Milestone 18: Season & Fixture Calendar Management
- **Club Season Selector & Archiving:** Create, activate, and archive club seasons (e.g. `2026/27` vs `2027/28`) in **`🛡️ Admin → 🎓 Season`**, with automatic season tagging on matches, season-scoped Stats & Season Record summaries, and season-isolated Auto-Fair rotation memory.
- **Dedicated `📅 Fixtures` Calendar Tab:** Schedule and edit fixtures with Home/Away/Neutral venue type, kick-off time, venue/pitch location, competition (`League`, `Cup`, `Friendly`, `Blitz`, `Tournament`), and status (`Scheduled`, `Completed`, `Postponed`, `Cancelled`). Includes This Team vs All Teams toggle, All/Upcoming/Results filters, 1-tap jump to Pitch, and WhatsApp schedule copy.
- **Match Scorelines & Results Summary:** Track final scorelines (`Us – Opp` with `W / D / L` badges and 1-tap `⚡ Sync Logged Goals`), live 4-card Season Record KPI strip (`Played`, `W–D–L`, `Goals/GD`, `Upcoming`), enriched inline Match Details accordion, and fixture/scoreline headers on exported Share Sheet PNGs.
- **Pure Engine & Unit Tests:** Added season/fixture domain engine functions in [src/engine.js](./src/engine.js) and automated test coverage in [tests/seasons-and-fixtures.test.js](./tests/seasons-and-fixtures.test.js).

### ✅ Milestone 19: Opt-In Season Analytics, Coach Exports & Club Development Officer View
- **Admin-Activated Opt-In Access (`OFF` by default):** Added `canViewAnalytics` and `canViewDevOfficer` flags in [src/permissions.js](./src/permissions.js), [src/db.js](./src/db.js), [src/admin.js](./src/admin.js), and [firestore.rules](./firestore.rules). Both stay **OFF by default** for non-admin staff unless explicitly activated by a Club Admin in Staff directory or checked during initial email invite / join-request approval setup.
- **Team Season Analytics & Coach Exports ([src/analytics.js](./src/analytics.js)):** Playing-time fairness index & color-coded positional fairness bar chart (`GK`/`DEF`/`MID`/`ATT` + Squad Avg line), under-played alerts (`< 80%`), Top Scorers / Assists / Effort & POTM Stars leaderboards, shareable **Player Season Card PNG** exports, and **CSV / Printable PDF** season reports.
- **Club Development Officer View:** Consolidates **all age groups & teams within the club** into a single pathway dashboard with natural age-group ordering (`U8` → `U10` → `U12`...), club-wide KPIs (participation, club fairness index, multi-position development %, shared pool), Development Attention alerts, 1-tap team drill-down, club-wide leaderboards, and consolidated Club CSV / PDF reports.

### ✅ Milestone 20: Matchday Parent RSVP / Availability Check-In
- **Zero-Login Capability-Token Parent Check-In (`?rsvp=<token>`):** Shareable check-in links backed by `rsvps/{token}` in [firestore.rules](./firestore.rules) (exact token lookup only, zero global listing, public updates strictly restricted to `responses` while open). Parents tap their child's name and submit **✅ In / ❓ Maybe / ❌ Out** + optional note with instant live sync across Classic, Glass & Turf, and Neo themes.
- **Coach RSVP Manager Modal ([src/rsvp.js](./src/rsvp.js)):** 1-tap WhatsApp parent invite copy, raw link copy, live preview, real-time response tally, manual coach override buttons, Close/Reopen check-in toggle, and optional "Treat Maybe as Off" setting.
- **Direct Workflow Integration:** Embedded live RSVP badges & 1-tap sync across **📅 Fixtures**, **📋 Squad Splitter** (auto-marks `OUT` kids as `🚫 Off` and shows live `✅`/`❓`/`❌` badges in roll call), and **🏟️ Pitch** (auto-syncs `OUT` kids to Unavailable across all match periods).
- **Pure Engine & Unit Tests:** Added RSVP helpers in [src/engine.js](./src/engine.js) and automated test coverage in [tests/rsvp.test.js](./tests/rsvp.test.js).

### ✅ Milestone 21: Timed In-Period Substitutions, Tactics-Board Sub Snapshots & Staggered Auto-Fair Halves
- **Non-Destructive Starting Lineup + Bracketed Pitch Sub Plan ([src/pitch.js](./src/pitch.js), [src/engine.js](./src/engine.js)):** Starting players stay on the tactics board for each period while scheduled/completed subs display directly in brackets underneath each slot (e.g., `(Leo 15')`, `(✓ Leo 15')`, or chained `(Leo 10' → Max 20')`), with a live **Match Minutes Preview** strip showing projected match totals across all periods.
- **1-Tap Bench Sub (Live / Injury Ready) & Timed Sub Modal:** Tapping any starting bench player opens an inline Quick Sub bar (pre-filled with the live match clock minute for instant injury/live subs, or quick minute presets for planning); tapping a pitch slot logs the sub immediately. Full edit modal supports within-period sub times, Planned vs Done Live status, re-entry of subbed-off players, and position swaps.
- **Live Confirmation & "Subs Completed as Planned":** Confirm subs live from the pitch pill, Sub Plan log, or scheduled Match Timer alerts (recording actual live sub time), or tap **✅ Completed as Planned** at Full Time / in the Sub Plan log to confirm all remaining planned subs in one tap.
- **Exact Chronological Timeline Stats & Auto-Plan Staggered Halves:** Replaced fixed 50/50 accounting with an exact minute-interval timeline (`computePeriodMinutesTimeline`, 100% backward-compatible with legacy 50/50 swaps) feeding Match Stats, Season Stats, Analytics, and Auto-Fair memory. Added **Auto-plan staggered subs** in **🪄 Auto-Fair** (default ON for `2 Halves`) to evenly balance minutes in longer halves.
- **Share Sheet PNG Snapshot & Unit Tests ([src/export.js](./src/export.js), [tests/timed-subs.test.js](./tests/timed-subs.test.js)):** Exported Share Sheet PNGs now print `(Sub 15')` directly beneath each starter on the mini-pitch plus a chronological Sub Schedule and bench entry times. Added automated unit test coverage in [tests/timed-subs.test.js](./tests/timed-subs.test.js).
