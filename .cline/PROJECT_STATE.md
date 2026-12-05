# PROJECT STATE

## Project
- Name: Martina's K9 System
- Purpose: Manage K9 roster, training sessions/goals/readiness, medical, deployments, handlers, reports
- Status: Core registers and owner-only Reports implemented; reports browser/print verification pending.

## Current Stack
- Public website deployed: /features, /pricing, /about, /contact, /privacy-policy, /refund-policy all public. Static policy HTML files in public/ serve real content to crawlers. caninelogy.online passes strict TLS; cert expires 2027-01-24. PADDLE_CHECKOUT_ENABLED=true set as encrypted secret on both Production and Preview. Pending: production redeploy to activate the secret and merge paddle-migration into main.
- Frontend: React 19 + TypeScript + Vite + Tailwind CSS v4, react-router-dom
- Backend: Cloudflare Pages Functions (functions/api/*) with D1 binding `DB`
- Database: Cloudflare D1 (`k9_ops_db`), SQL migrations in `migrations/`
- Storage fallback: localStorage when no Pages Functions backend (plain `vite dev`)
- Billing: Paddle Billing API server-side, Sandbox environment configured by Worker bindings/secrets
- Paddle readiness: checkout passes workspace Paddle customer ID to Retain and uses Initialize/Update; production webhooks dynamically enforce Paddle IPv4 /32 sources (five-minute cache, fail closed) plus signature checks. Phase 1 source audit found no tracked real Paddle credentials; `.env` and `.dev.vars` are ignored, and production rejects `LOCAL_DEV_FULL_ACCESS=true`. Phase 2 installed pnpm 10.34.3 dependencies and passed 13 focused Paddle readiness/safety tests, typecheck, and production build. Sandbox round-trip, credential rotation, live account migration, and deployment remain unverified. VS Code workspace Paddle MCP config is at `.vscode/mcp.json`; any previously exposed sandbox key still requires revocation in Paddle.

## Architecture
- K9 APIs support localStorage fallback when Pages Functions are unavailable; dog-linked operational records use per-K9 filtered, paginated Pages Function queries with local paging fallback for boarding. Handler, training, and medical registers support bounded pagination.
- Pages Functions return `{ data }` or `{ success, data }` / `{ success:false, error:{code,message} }`.
- Frontend GET requests use a bounded (200-entry), five-minute in-memory cache with request deduplication, dependent-resource mutation invalidation, and workspace/user/permission/subscription isolation; logout clears it. Focus no longer clears fresh data. Auth/billing/member administration bypass caching.
- Roster, boarding, and dashboard restore fresh mapped records synchronously on navigation; mounted views reload after invalidation. No persistent API cache was added; remote changes may remain unseen until expiry/reload. Dashboard Refresh clears source caches.

## Implemented Features
- [~] Public `/contact-support` page with developer phone/email and a whitespace-guarded, URL-encoded WhatsApp message composer; standalone static `/contact-support.html` now serves crawlers and verification. Real-device WhatsApp handoff pending; no backend messaging service.
- [~] Public `/terms`, `/privacy`, `/refund` pages linked from sign-in/signup; standalone static aliases `/terms-of-service.html`, `/privacy.html`, and `/refund.html` now contain full content instead of meta-refresh shells. Operator legal review, retention details, and policy approval remain pending.
- [~] Owner-only Reports use AppShell/Panel layout with period filters and PDF/print; all report headers display Caninelogy without renaming workspace records or changing isolation. Car reports retry without Notes only when that column is missing, with an explicit warning. Dogs supports multi-selection, current profiles and grouped care/activity; missing category schema produces an incomplete-report warning. Fourteen API/SQLite/PDF tests pass, including pre/post-0029 car schemas; browser/print verification pending.
- [x] Authentication UI and APIs (email/password)
- [x] Vite local-test auth/member account persistence across dev-server restarts (server-side hashed credentials)
- [x] Vite local-test sessions have active subscription and owner write permissions; Cloudflare subscription enforcement is unchanged
- [x] View-only (read-only) workspaces surface all write buttons (create/edit/delete/add-stock/status-toggle) project-wide; clicking any write action redirects to /subscribe to pay for a subscription before write features are available.
- [x] Owner-only user administration with member password reset, archive/restore, permanent delete, and session invalidation
- [x] Developer-secret password reset page and server-side password update
- [x] Workspace-scoped K9 Operations Dashboard at `/dashboard` and root route; live operational KPIs, alerts, upcoming season/boarding events, training totals, quick actions, and recent activity via existing APIs/cache
- [x] K9 Roster (list/create/edit/delete, photo, search, filters, and per-dog linked boarding/training/medical/handler/weight/feeding records with incremental paging)
- [x] Boarding stays linked to registered K9 roster records (create/edit/delete, dates, status, owner contact, notes, daily rate/currency and checked-out total)
- [x] Five training registers (Obedience, Detection, Tracking, Protection, Socialization) with linked K9/handler records and CRUD
- [x] Underwater Treadmill Therapy and Treadmill Exercise training registers added with linked K9/handler records and CRUD; migration `0031_training_treadmill.sql` must be applied before using with Pages/D1.
- [x] Persistent dark/light theme toggle across authenticated pages and authentication screens
- [x] Medical overview, medications, treatment records, and conditions pages with workspace-scoped CRUD APIs
- [x] Workspace-scoped handler directory with create/edit/delete, search, contact details, and position
- [x] Dashboard deep links initialize K9, boarding, and in-season status filters; inventory low-stock view supported
- [~] K9 Feeding page with searchable inventory-linked food selection, g/kg input stored in grams, and server-side inventory/stock validation; migration `0019_k9_feeding.sql` awaits application
- [x] Workspace-scoped Food Inventory CRUD with usage calculated live from matching feeding food names (feeding grams converted to kg), row-level gram/kg restocking; migration `0023_food_inventory.sql` applied directly to remote D1
- [x] Car Usage register with workspace-scoped CRUD, K9 association, driver/time/odometer fields, and persisted calculated distance; migrations `0027_car_usage.sql` and `0028_car_usage_km_used.sql` applied remotely
- [x] Shopping register with owner/member create and owner-only edit/delete; food purchases add kg to matching inventory or create a new item. Migration `0024_shopping.sql` applied to shared remote D1 on 2026-10-16.
- [x] In Season register with heat start/end tracking, workspace-scoped API, owner/member create and owner-only edit/delete, and computed Day 1/7/9/14/21/28 in-app reminders; migration `0025_in_season.sql` applied remotely.
- [x] K9 Weights register with batch entry/history, persisted per-record difference, and workspace-specific persistent unsaved batch drafts with clear/unselect actions; migration `0021_k9weights_difference.sql` applied to remote D1
- [x] Members visiting owner-only edit routes receive an in-app access-restricted dialog and remain signed in
- [x] Members are blocked from deleting records with an access-restricted dialog; server-side delete permissions remain owner-only
- [x] Existing grooming and boarding status checkboxes are owner-only; member Edit clicks show in-page access dialogs while owners navigate to edit routes.
- [x] Register pages limit displayed rows to 10 or 20 per page; handler, training, and medical lists use bounded API pagination. Select controls use searchable dropdowns.

## Database
- `k9_roster` ΓÇö K9 records (id, dog_name, breed, status, microchip, lineage...)
- Five `k9_training_*` tables ΓÇö per-discipline date/note records with workspace-scoped K9 and handler foreign keys; migration `0017_training_logs.sql`.
- `boarding_records` ΓÇö workspace-scoped boarding stays linked by `k9_id` to `k9_roster`; migration `0013_boarding.sql`
- Boarding pricing columns (`currency`, `price_per_day`, `total_amount`) are added by migration `0014_boarding_pricing.sql`; checked-out totals are calculated server-side.
- `k9_medications`, `k9_medical_records`, and `k9_medical_conditions` ΓÇö workspace-scoped medical formulary, treatment history, and conditions; migration `0015_medical.sql` (not yet applied).
- `k9_handlers` ΓÇö workspace-scoped handler contact records; migration `0016_handlers.sql` (applied to local D1 only).
- `k9feeding` ΓÇö workspace-scoped feeding logs linked to K9 and handler records; migration `0019_k9_feeding.sql` (not applied).
- `k9weights` ΓÇö workspace-scoped K9 weight history with nullable difference from the preceding dated record; migrations `0020_k9_weights.sql` and `0021_k9weights_difference.sql` (applied to remote D1).
- `k9_food_inventory` ΓÇö workspace-scoped stock entries in kg; `used` and `remaining` are computed from case-insensitive trimmed matches against `k9feeding.food` at read time. Schema applied directly to remote D1; migration ledger status not updated.
- `k9_seasons` ΓÇö workspace-scoped heat cycle dates and notes linked to `k9_roster`; migration `0025_in_season.sql` applied remotely.
- `k9_grooming` ΓÇö workspace-scoped grooming records linked to `k9_roster`; migration `0026_grooming.sql` applied remotely.
- `k9_car_usage` ΓÇö workspace-scoped vehicle usage logs linked to `k9_roster`, with driver, times, odometer readings, and persisted `km_used`; migrations `0027_car_usage.sql` and `0028_car_usage_km_used.sql` applied remotely.

## API
- GET/POST `/api/k9`, GET/PUT/DELETE `/api/k9/:id`
- GET/POST `/api/boarding`, GET/PUT/DELETE `/api/boarding/:id`; writes validate that the selected K9 belongs to the same workspace
- GET/POST `/api/in-season`, GET/PUT/DELETE `/api/in-season/:id`; workspace-scoped season records; create permitted to owner/member, edit/delete owner-only.
- GET/POST `/api/medical/{medications,records,conditions}`, GET/PUT/DELETE `/api/medical/{medications,records,conditions}/:id`; writes are workspace-scoped and validate related K9/medication ownership.
- GET/POST `/api/handlers`, GET/PUT/DELETE `/api/handlers/:id`; handler records and searches are workspace-scoped.
- Creating handlers requires owner `manageMembers` permission; members may view handlers only.
- GET/POST `/api/training/:discipline`, GET/PUT/DELETE `/api/training/:discipline/:id`; discipline is obedience, detection, tracking, protection, or socialization.
- GET/POST `/api/feeding`, GET/PUT/DELETE `/api/feeding/:id`; workspace-scoped feeding records linked to K9 and handler rosters.
- GET/POST `/api/food-inventory`, GET/PUT/DELETE `/api/food-inventory/:id`; workspace-scoped stock records with computed usage and balance.
- GET/POST `/api/car-usage`, GET/PUT/DELETE `/api/car-usage/:id`; workspace-scoped trip logs; create permitted to owner/member, edit/delete owner-only.
- GET/POST `/api/members`, POST `/api/members/create`, PATCH/DELETE `/api/members/:id` ΓÇö owner-only member administration and direct member account creation
- POST `/api/auth/developer-reset` ΓÇö verifies `DEV_SECRET_PASS` and resets password by account email
- Legacy POST `/api/auth/forgot-password` and `/api/auth/reset-password` remain implemented but are no longer exposed in frontend routes

## Important Decisions
- User preferences are recorded in `.cline/USER_PREFERENCES.md`: preserve sidebar scroll, use Car Usage Notes instead of K9 selection, allow member care-checkbox updates, and hide numeric spinner arrows.
- Members with writable access can PATCH boarding status/checkout date and individual grooming care flags; full edits and deletes remain owner-only.
- Local Pages development is configured with D1 `remote = true` to use the shared remote D1; Vite-only `pnpm dev` does not run Pages Functions and retains localStorage/API fallback. For an isolated additive change, execute only its SQL file rather than applying unrelated pending migrations.
- Local Pages development uses port `8790` because `8788` is occupied in the current environment.
- Wrangler local development uses ignored `.dev.vars` setting `LOCAL_DEV_FULL_ACCESS=true` to bypass subscription gating; deployed payment/subscription enforcement is unchanged. Account roles still apply.
- Training records link to the K9 and handler rosters; the API validates both associations against the active workspace.
- Wrangler D1 binding has `remote = true`; local Pages development and deployed Pages use the shared remote `k9_ops_db`.
- UI conventions: AppShell/Panel components, tactical dark palette with Rajdhani/Inter/JetBrains Mono typography and status badges
- Dark-mode shared panels use a screenshot-inspired forest surface, sage outline, and subtle glow via `.app-panel`; project-wide future UI guidance is in `.clinerules/00-global.md`.
- Theme choice persists in localStorage; dark is the default, with a light content palette and dark navigation sidebar
- Branding assets: `/logo.jpg` for the logo mark and `/Caninelogy.png` for the wordmark

## Environment
- Cloudflare D1 database `k9_ops_db` is bound to Pages Functions as `DB`.
- Production URL: `https://martina-k9-management-system.pages.dev`
- Production Pages still has legacy encrypted `RESEND_API_KEY` and `RESEND_FROM_EMAIL` bindings; the active member reset workflow does not use email.
- Production secret bindings now resolve through the top-level Pages Wrangler config; deployed endpoint returns 403 for an intentionally incorrect secret (expected).

## Recent Changes
- Build warnings: reproduced duplicate CSS/HTML emissions in Vite 8.0.5/Rolldown rc.12 native watch, including a plugin-free fixture. `build:watch` now serializes fresh builds using filesystem watchers; direct `vite build --watch` remains affected. Lazy-loaded Reports, K9 form, Users and Training Log routes reduce entry JS from 545.55 to 422.69 kB. Production build, initial watch build plus two file-triggered rebuilds, both typechecks and seven session tests pass. Browser route regression remains pending; no deployment or dependency changes.
- Paddle migration remains NOT ready to deploy. Optional V2 billing path adds environment isolation, trusted checkout associations, atomic receipt/state batches and fixed legacy grants; migration 0030 and snapshot SQL are local only. 27 focused tests, typechecks/build pass; backup-copy SQLite rehearsal preserves workspace rows, integrity ok/no FK violations. Live checkout remains blocked; V2 not enabled remotely. D1 rehearsal, sandbox E2E, backfill/replay/reconciliation tooling and production verification pending; see PADDLE_MIGRATION.md.
- Preserved sidebar scroll across page navigation; globally hid numeric spinner arrows. Car Usage uses Notes (migration `0029_car_usage_notes.sql` tested in isolated SQLite but NOT applied remotely). Added restricted boarding/grooming PATCH controls. Typecheck/build and 13 focused tests pass; browser verification pending.
- Grooming and Boarding existing-record status controls now remain usable only by owners; owner toggles call the update APIs on desktop and mobile. Member Edit buttons open access dialogs without leaving the page. Typecheck, build, boarding tests (10), weights tests (6), and diff whitespace check pass; browser interaction remains unverified.
- Added persisted `km_used` to Car Usage with a backfill migration; create/edit APIs calculate it from KM end minus KM start.
- Applied remote D1 migrations `0025_in_season.sql` through `0028_car_usage_km_used.sql`; verified no pending migrations and confirmed `k9_car_usage.km_used` exists.
- Applied additive migration `0024_shopping.sql` to shared remote D1; verified migration registry, Shopping table, and both indexes. No unrelated pending migrations or data changes.
- Added In Season heat cycle tracking with computed in-app milestone reminders and additive SQL migration; typecheck and production build pass. `0025_in_season.sql` applied remotely.
- Added Shopping register and auto-add food purchases to matching/new Food Inventory rows. Typecheck and production build pass; migration `0024_shopping.sql` awaits remote application.
- Added Food Inventory CRUD and live feeding-consumption calculation; additive schema applied directly to shared remote D1. Local Pages D1 binding set to remote; no app deployment performed.
- Added dependency-free frontend API GET caching on branch `perf/shared-api-cache`; auth/billing excluded, requests scoped by user/workspace, mutation invalidation and foreground revalidation included. Seven cache tests plus existing focused suites pass; browser navigation metrics are not yet measured.
- Added a Weights tab to per-K9 linked records using an optional tenant-scoped `dog_id` filter on GET `/api/weights`; displays paged dog-specific measurements and stored differences. Existing workspace/dog index reused; no migration or weight calculation/write changes. Six isolated handler/client tests pass; full 57 focused tests, typechecks and production build pass. Browser interaction check pending.
- Register search changes now debounce for 250 ms with timer cancellation and immediate stale-result invalidation; initial/page loads and manual reloads remain immediate when search is settled. Loader tests expanded to 9; 51 focused tests, both typechecks and build pass. Medical form restored sequential reads to preserve partial-failure behavior, retaining unmount guards. Browser integration and route splitting remain pending.
- Session refresh now coalesces background requests while explicit login/billing refreshes supersede stale reads; logout/unmount invalidate pending results. Shared latest-load protection covers handler, training, medical, feeding and weight registers, including mutation reloads using current filters. Seven session and five loader tests pass; browser integration, debounce and route splitting still pending.
- Training/medical overview cards use opt-in `count_only=true` queries retaining existing joins/filters and default list contracts; 25 isolated handler tests pass. Medical form reads run concurrently with unmount protection; shared shell has skip navigation. Boarding tests 10/10, both TypeScript checks and production build pass. Real-D1 count equivalence, browser checks, route splitting, session deduplication and search protection remain pending.
- Optimization branch `optimization/local-baseline-2026-10-14` from `ea4a2dd`; synthetic authenticated baseline passes 17 check groups. Boarding client now skips redundant roster fetches for complete joined responses, retaining partial-response enrichment and offline fallback; 10 focused tests, frontend typecheck and build pass. Measurements/rollback in `.cline/PERFORMANCE_BASELINE.md`; full workflow/browser coverage and remaining optimizations pending.
- Added owner-only member archive/restore and permanent deletion; archived members cannot sign in and do not count toward active seats (migration `0022_member_archiving.sql`, not yet applied remotely).
- Added K9 Feeding page, workspace-scoped CRUD API, and migration `0019_k9_feeding.sql`; remote D1 migration is pending approval/application.
- Added K9 weight history difference tracking, removed record nickname editing, and applied migration `0021_k9weights_difference.sql` to remote D1.
- Connected K9 feeding food selection to Food Inventory, added g/kg amount entry with gram persistence, and enforced inventory existence and available-stock validation on create/edit.
- Renamed the Food Inventory create action to ΓÇ£New foodΓÇ¥ and added per-entry restocking in grams or kilograms, accumulating stock on the existing record.
- Added feeding records to the K9 operational-relationships panel with workspace-scoped per-dog API filtering and incremental pagination.
- Persisted selected dogs and unsaved weights/date across refresh, navigation, and logout; added a Clear list action.
- Added shared searchable dropdown and pagination controls; wired bounded handler, training, and medical register queries. Boarding and K9 roster pages use client-side pagination over loaded lists.
- Added per-dog bounded loading and incremental pagination for operational links on K9 records; API list endpoints optionally return totals with a capped page size.
- Added owner-created member accounts using existing hashed user credentials/memberships; members can add records but cannot edit, delete, access reports, subscription, or user administration. Migration `0018_member_account_index.sql`.
- Extended the Vite development auth bridge to create and sign in as local-test members with member permissions.
- Restricted handler creation to owners in the API, route, and UI.
- Added a per-K9 linked-record panel to the edit view with dog-specific boarding, training, medical, and training-handler details.
- Added five workspace-scoped training logs linked to K9 and handler rosters; migration `0017_training_logs.sql`.
- Added handler directory and workspace-scoped CRUD; migration `0016_handlers.sql` applied to local D1 only.
- Added local Pages/D1 workflow scripts and a local-only full subscription access flag; deployed payment enforcement remains active.
- Added medical overview, medication formulary, K9 treatment records and condition history with workspace-scoped CRUD; migration `0015_medical.sql` is pending application.
- Added boarding daily price/currency and persisted checkout totals (migration `0014_boarding_pricing.sql`).
- Added persisted light/dark themes and updated login/sidebar branding assets
- Local Vite auth now grants active subscription permissions for feature testing without changing deployed Cloudflare behavior.
- Improved signup panel button contrast and local-test account sign-in flow; local Vite accounts persist across restarts.
- Fixed Pages production configuration and redeployed the developer-secret reset flow; invalid-secret production probe correctly returns 403.
- Deployed owner-only Users page and manual member password reset; resets invalidate the member's sessions and outstanding reset tokens.
- Removed self-service forgot/reset routes from the frontend and directs users to their administrator.
- Hardened legacy forgot/reset-password APIs with validated email, one-hour one-use tokens, and session invalidation.
- Removed Google and Facebook login UI, OAuth endpoints, provider configuration, and deployment setup.
- Replaced login/register screens with a responsive animated auth switch using the navy/gold palette and existing auth APIs.
- Added Lucide React for authentication form icons.

## Next Steps
- Apply migration `0017_training_logs.sql` to remote D1 before using training logs in production; migrations `0015_medical.sql` and `0016_handlers.sql` also remain pending remotely.
- [ ] Verify a real password reset using the configured secret and a known account.
- [ ] Verify owner-driven password reset against an existing member account.
- [~] **Complete Paddle migration** — Code-side public verification aliases, checkout/portal diagnostics, and Paddle safety checks are complete. Sandbox credential rotation, live catalog/account setup, live notification destination, domain approval, checkout/webhook round-trip, and deployment remain pending before accepting payments.
- [x] Paddle rejection fixes deployed (2026-10-27): static policy HTML files added to `public/` for all six policy paths; `_redirects` updated with passthrough rules before SPA catch-all; noscript "not available" line removed from `index.html`; policy nav links added to noscript block; `SubscribePage.tsx` currency changed from AED 150/1,620 to $41/$443 USD; yearly savings copy updated; "not available" sentence removed from `HomePage.tsx` pricing section. Build clean ΓÇö 2187 modules, no errors. Pending: deploy to Cloudflare Pages.


## Known Limitations
- Reports require Pages Functions/D1 (no localStorage fallback). Complete dog history requires existing migrations including `0029_car_usage_notes.sql`; missing category schema is skipped with a preview/export warning, and unavailable food intake is not reported as zero. The pre-0029 failure is reproduced locally; the actual remote exception/migration state remains unverified. No remote migration or deployment performed. A report over 5,000 rows is rejected rather than truncated.
- Report stock balances/statuses and dog profiles are current, not historical. Dog activity uses event dates; boarding/treatments/seasons include overlapping ranges (blank ends treated as open-ended). No dog selection means all dogs, capped at 90; aggregate activity capped at 5,000. Unlinked trips cannot be attributed to a dog.
- Sales are charges, not payment receipts; grooming/shopping have unspecified currencies. PDF export directs unsupported font characters to browser Print/Save as PDF.
- Pre-existing merge-conflict markers remain in this handoff file; unrelated sections were not resolved during reports work.
- Training logs require the Pages Functions/D1 backend; they do not provide a localStorage fallback.

