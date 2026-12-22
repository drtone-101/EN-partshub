# Changelog — WAG Parts Inventory

## v2.2.0 — 2026-12-22
- **Add new roles** (user asked, for other departments): Settings → สิทธิ์ตาม Role → "Role เพิ่มเติม". EN names the role and picks its base: view only (like AC) or can request parts (like TECH). The role gets its own column in the access table (starts from the base's defaults) and can be given to users. A role cannot be switched off while active users still have it. Schema v7 adds `custom_roles`; new op `saveRole` (EN only, also on the server allow-list).
- **Dashboard top cards** now fill the row evenly whatever the number of cards (AC sees 3, EN 4, a role without cost 2).

## v2.1.0 — 2026-12-22
- **Export** (user asked): the "Export JSON" button is now one **Export** button (top bar and Settings → data). It asks which format: **Excel (.xlsx)** with one sheet per topic (parts, withdrawals per line, returns, stock-in, branch totals, machines, repairs; headers in the current language; cost columns only for users who may see cost) or **JSON** (full backup for Import). The .xlsx is built in the page with no library or network call.

## v2.0.0 — 2026-12-22 (Phase 2: online)
- **Online mode** (user asked: Neon database + Vercel). When served with the `/api` backend, data lives in Neon Postgres and everyone sees the same data. Opening `public/index.html` as a file (or adding `?local`) still runs the Phase 1 local mode.
- Server runs the same DOM-free core as the browser (`lib/core.js` loads the `i18n` + `core` script blocks), so every save goes through the same validation and business rules. The browser saves optimistically and the server's result wins.
- Security moved server-side: signed HttpOnly session cookie (`SESSION_SECRET`), login checked on the server, `actor_id` always set from the session, role checks enforced by the core on the server, CSRF header check, op allow-list. Downloads never include password hashes; cost fields are removed for users who may not see cost.
- Sample password `1234` is not used online: seeded users get `SEED_PASSWORD`; a reset or JSON import keeps existing passwords.
- Storage: one versioned JSON document (`app_state`) with compare-and-swap writes and an `op_log` audit table. Normalised tables are a later step.
- Files: `api/session.js`, `api/data.js`, `api/op.js`, `lib/*`, `vercel.json`, `package.json`; `index.html` moved to `public/`. Tests: `npm test` (53 core + 13 API). `tools/dev-server.js` runs it locally with an in-memory DB.

## v1.3.0 — 2026-12-22
- **Machines per branch** (user asked; extension to PRD §11, schema_version 4): machine models (code, name, manufacturer, type) and machines (branch, model, serial no., lot, position, install date). New top tab "เครื่องจักร" (EN/AC/TECH) with machine list, machine page (repair timeline + parts that fit it) and models list; branch page lists its machines. Header tabs now always sit on their own row.
- **Repair log**: symptom, cause, parts replaced, cost, responsible person, start/finish (duration). Parts and cost come from a linked approved withdrawal of the same branch (net of confirmed returns) plus other cost (labour/travel). EN logs any repair; a technician logs/edits only their own; AC read-only.
- **นกเหลือง link is simulated only**: "ดึงงานจากนกเหลือง (จำลอง)" lists locally generated tickets that pre-fill the repair form (source = NOKLUEANG). No network call and no real data, per user.
- **Part compatibility**: part gains manufacturer + manufacturer part no.; each part lists models it fits, optionally per lot (blank = all lots), with a note; substitute parts shown both ways. Part cards show "ใช้กับ" as machine model chips (e.g. A5 · M8 · A7; water/air pump in light chips); some parts fit all models, some only one.
- **Analysis tab** (EN/AC): period filter; models ranked by repairs per unit (with cost, avg repair time, top cause); parts replaced again on the same machine (repeat failures, avg days between); most-repaired machines; auto insights.
- **Analysis tab redesigned as an infographic** (user asked, for non-experts): one-sentence summary banner; icon tiles with plain captions; 3 numbered "what to know" cards each with a recommended action; repairs-per-month columns (current month in orange, cost under each); bar charts for models per unit, repair causes, most-replaced parts and most-repaired machines (equipment rolled into its machine); repeat-failure parts as dot timelines per machine with avg gap. Full tables kept under "ดูตารางข้อมูลเต็ม". `repairAnalysis` now also returns `causes`, `by_month`, `first_at`.
- Water pump / air pump are not machine models (user): removed from the analysis "which models fail most" chart/table and the machines model filter; the models sub-tab now splits "car-wash machine models" from "site equipment".
- New part category AUX "ส่วนควบ" (user: buy a whole new unit when one breaks): sample parts AX-WP-029 water pump WP-150 (whole unit) and AX-AC-030 air pump AC-30 (whole unit), linked to their equipment models. Category chips wrap on desktop.
- **Withdrawals must match an incoming repair or PM job** (user asked; changes PRD FR ticket = typed free text): the cart replaces branch / job type / ticket fields with a picker of open jobs (simulated นกเหลือง repair tickets + PM jobs due this month, one PM per car-wash machine per quarter). Branch, job type and machine come from the job; the store rejects a request whose ticket is not an open job (`require_job` store option, on in the app). Schema 5 adds `machine_id` on withdrawal requests (older data imports with null). Cart and EN approval show a warning when a part is not listed as fitting the job's machine (warning only, not a block). INSTALL jobs have no source yet, so technicians cannot request for installs for now. +2 tests (52).
- Machines tab: card view (default) with a card/table toggle for EN/AC; technicians get the cards. Each card: branch code (title), branch name, serial no. above model/lot, original gantry illustration, model + lot, install date, site equipment, last repair, "ดูรายละเอียด".
- **Role permissions** (user asked): Settings → "สิทธิ์ตาม Role" lets EN tick what technicians and accounting can see: dashboard, parts, returns, branches, machines, analysis, and cost. Each role's core menus are locked on (technician: parts / cart / own requests / returns; AC: requests). Defaults match the previous fixed menus. The per-technician "can view cost" tick still works on top of the role setting. Schema 6 adds `role_perms`. Technician bottom nav is built from the allowed tabs and scrolls when there are more than 5. Parts page hides EN-only buttons for other roles. Mobile fixes: dashboard and analysis no longer overflow at 390px. +1 test (53).
- Fix: JSON import now accepts schema 3 backups.
- Sample data (revised per user): a machine is a whole car-wash machine. Models A5 and A7 (sample); A5 lot 16XX vs 19XX (4 machines) use different dosing pumps (WP-DP-027 / WP-DP-028, not interchangeable). One car-wash machine per branch with serial YGL + lot + no. (per user: WAG-001 YGL1901, WAG-002 YGL1902, WAG-003 YGL1903, WAG-004 YGL1602; lot 19XX = 4 machines incl. WAG-005 YGL1904; WAG-009/010 have sample model M8, WAG-012 sample model A7); each machine has a water pump + air pump under it. Repeat failures: 19XX dosing pump, solenoid valve, coin acceptor, float switch. Two parts are out of stock (bill acceptor PY-BA-021 after a repair at WAG-011 yesterday; solenoid valve VL-SV-006). Machine page lists lot-specific parts first.
- Site equipment (per user): water pump (ปั๊มน้ำ) and air pump (ปั๊มลม) are tracked like machines (model, serial, install date, repairs) and sit under the serial of the car-wash machine they belong to (`parent_machine_id`; same branch; moves with the machine). Machine tables show one row per machine, with its equipment listed inside the row and counted in its repair totals; a machine page lists its equipment and its repair history/KPIs include the equipment's repairs. Machine tables lead with the machine serial. All other parts are parts inside the car-wash machine.

## v1.2.0 — 2026-12-21
- **Login** (user asked; PRD §6 had it out of scope): username + password set by EN in Settings › Users; role comes from the user, role switcher removed. Passwords stored as salted SHA-256 (500 rounds). Sample accounts and users from older data use default password `1234`. Phase 1 is browser-only, so this blocks casual use, not a determined person.
- **Returns (FR-13)** with proof photo (resized to ≤1024px JPEG) and reason: technician submits from an approved request, EN confirms receipt (stock +, `RETURN` movement) or rejects with reason; AC read-only. Confirmed returns are deducted from cost (confirmed by user 2026-12-21): credited at the original withdrawal price, in the month EN confirms; branch, dashboard and request detail show returned value and net cost.
- **Data model** (§11 extension, schema_version 3): new `part_return` entity; `user` gains `username`, `password_hash`, `password_salt`. Older backups (v1/v2) still import.
- Branch names in requests, returns and request details link to the branch page (EN/AC).
- Parts list redesigned POS-style: category tabs with counts, card grid with picture and stock chip; technician gets a "selected items" side panel (desktop) or sticky bar (mobile) → Next goes to the request form. EN parts page has card/table toggle.
- Parts list: stock filter (all / running low ≤ Min / out of stock) with counts, for EN and technicians; price shows its unit (e.g. ฿1,350.00 /แกลลอน).
- Branch page shows net totals only (no separate "returned" column/card/table); each withdrawal row shows its net cost with the original struck through, plus a note of which return (RET no., date, amount) was deducted from it.
- Branch summary cards now fill the full row (3 cards, 4 when a month range is set; stacked on mobile).
- Sample data: WAG-006 has two confirmed returns from two different withdrawal rounds (plus one pending return elsewhere).
- **Restock timeline** (user asked): dashboard (EN/AC) shows the latest 6 restock rounds, grouped by ref doc + receiver + day, with items, qty and value (value only for cost viewers); EN part cards show "last restock N days ago · +qty"; the stock-in form shows that part's restock history. Sample data adds two restock rounds this month.
- Storage-full errors roll back cleanly instead of leaving half-saved data.

## v1.1.0 — 2026-12-21
- Header: tabs centred in a pill group; Settings moved to a gear icon at the top right (EN only).
- Parts list (technician cards, EN table, cart): sample illustration per part category (inline SVG, UI only — no change to the §11 data model).

## v1.0.0 — 2026-12-21 (Deployment Phase 1, local `index.html`)
First build of the full P0 scope from `PRD-wag-parts-inventory.md` v1.0.

- Single `index.html` (HTML/CSS/JS), data in `localStorage` (`wag_parts_db_v1`), UI prefs in `wag_parts_ui_v1`.
- Roles via switcher (EN / TECH / AC) + user picker. TH/EN toggle, Thai default, single dictionary.
- Screens: Dashboard, Parts, Cart + My requests (TECH, mobile bottom nav), Requests, Branches + branch detail, Settings (stock in, parts, branches, users, stock movements, export/import).
- Business rules BR-01..BR-19 enforced in the `core` store (DOM-free, swappable for an API later).
- Data model matches PRD §11 field names; enums defined once in `WAG.ENUMS`.
- Export/Import JSON (full backup), Export CSV (withdrawals, parts), Import CSV (parts, upsert by `sku`, all-or-nothing, never changes on-hand).
- Mock data: 26 parts (1 inactive), 12 sample branches (1 with no withdrawals), 2 months of approved history, pending/rejected/cancelled examples — generated by replaying real store operations so the stock ledger is consistent.
- Tests: 32 checks covering §7 acceptance criteria and §10 rules. Run `index.html?test` in a browser or `node tools/run-tests.js index.html`.

### Followed PRD as written (no assumptions resolved)
- [ASSUMPTION] items in PRD §18 implemented as their stated defaults (stock-in updates cost, duplicate tickets allowed, stats by approval date, Prompt font, danger/success colours).
- `category` and `unit` are stored as codes (`PUMP`, `PCS`, …) with TH/EN labels; list lives in `WAG.CATALOG`.
- Internal helper fields not in §11: none stored. `schema_version` is stored at the top level of the DB/export.
