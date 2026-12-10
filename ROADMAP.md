# MatchDay Ready — Roadmap (Milestones 13+)

Milestones 1–18 are complete and documented in [RELEASE_NOTES.md](./RELEASE_NOTES.md).

---

## ✅ Completed Milestones (M13–M18)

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

---

## 🔮 Future Candidates (M19+)
- **Matchday Parent RSVP / Availability Check-In:** Shareable availability link (`In / Out / Maybe`) feeding directly into the Squad Splitter and Unavailable lists.
- **Season Analytics & Coach Exports:** Player season cards, visual playing-time fairness charts, top scorer / POTM leaderboards, and CSV/PDF season reports.
