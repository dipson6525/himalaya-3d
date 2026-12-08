# Decisions (lightweight ADRs)

Each entry: context → decision → consequences. Newest at the bottom. Owner of a decision is
whoever owns the affected area (see CLAUDE.md); team-wide decisions are marked "Team".

---

## ADR-001 · Static site on GitHub Pages, no custom server (Team, 2026-11-19)

**Context:** The app needs to be free to host and simple to maintain by three students.
**Decision:** Build a static React site, deploy it with GitHub Actions to GitHub Pages. Offline
data work happens in Python and is committed as GeoJSON. Live data comes from public APIs that
need no secret key (USGS, Open-Meteo).
**Consequences:** No backend to secure. The Cesium ion token is visible in the built JS, so the
production token must be restricted to the Pages URL on cesium.com. The repo must be public for
free Pages.

## ADR-002 · React + Vite + TypeScript 6.0 (strict) (Team, 2026-11-19)

**Context:** TypeScript 7.0 is the newest release, but `typescript-eslint` 8.73 (latest) only
supports TypeScript `< 6.1`.
**Decision:** Use TypeScript 6.0.x with `strict: true`, Vite 8, React 19.
**Consequences:** Lint and typecheck work together. Upgrade to TS 7 once typescript-eslint supports it.

## ADR-003 · Serve Cesium's static files ourselves; set CESIUM_BASE_URL from Vite's BASE_URL (Sparsh, 2026-11-19)

**Context:** Cesium loads web workers, images and CSS at runtime from a base URL. On GitHub Pages
the site lives under `/himalaya-3d/`, on localhost under `/`.
**Decision:** `vite-plugin-static-copy` copies `Build/Cesium/{Workers,ThirdParty,Assets,Widgets}`
to `<base>cesium/`. `src/engine/cesiumSetup.ts` sets
`window.CESIUM_BASE_URL = import.meta.env.BASE_URL + 'cesium/'`.
**Alternatives:** Vite `define` of a hard-coded path (easy to get out of sync with `base`).
**Consequences:** The base path has one source of truth (`base` in `vite.config.ts`). The folder
name `cesium` is still written twice (`dest` in `vite.config.ts`, the string in `cesiumSetup.ts`);
comments on both lines point at each other, and the e2e smoke test fails on any 404, which
catches a mismatch before deploy.

## ADR-004 · Vite `envDir` = project root (Sparsh, 2026-11-19)

**Context:** The team keeps `.env.local` in the project root, but the Vite project is in `app/`.
**Decision:** `envDir` points one folder up. `.env.local` is never opened by tools or committed.
**Consequences:** `import.meta.env.VITE_CESIUM_ION_TOKEN` works in dev and local builds; CI passes
the token as an environment variable from the `CESIUM_ION_TOKEN` secret.

## ADR-005 · Offline fallback imagery when no token; CI tests run without the token (Sparsh, 2026-11-19)

**Context:** CI runs on pull requests, where secrets should not be needed, and new teammates may
not have a token yet.
**Decision:** Without a token, the Viewer uses Cesium's bundled NaturalEarthII imagery on a smooth
ellipsoid and shows a notice. CI's Playwright tests run against this fallback.
**Consequences:** Tests are deterministic and don't use ion quota. Terrain-specific checks
(e.g. altitude cross-check) must run locally with a token.

## ADR-006 · Python data-prep without GDAL (Unique, 2026-11-19)

**Context:** GDAL is not installed on the team laptop and does not pip-install cleanly on Windows.
**Decision:** Use `gpxpy` (GPX), `shapely` (geometry, simplification) and `pyproj` (projections).
Python 3.12 locally and in CI; code stays compatible with 3.11 (`requires-python >= 3.11`).
**Consequences:** No raster processing in Python. Terrain heights come from Cesium
(`sampleTerrainMostDetailed`) in the browser instead.

## ADR-007 · Tiny home-made i18n instead of react-i18next (Dipson, 2026-11-19)

**Context:** We need two languages and a few dozen strings.
**Decision:** `t(key, language)` over two JSON files. TypeScript derives the key type from
`en.json`; a Vitest test checks both files have identical keys.
**Consequences:** ~20 lines anyone can explain. No pluralisation/formatting features; revisit if needed.

## ADR-008 · Where tests live (Team, 2026-11-19)

**Decision:** Unit tests sit next to the module (`src/lib/acclim/checker.test.ts`); checks that
span modules go in `app/tests/`; Playwright tests in `app/e2e/`; Python tests in `data-prep/tests/`.

## ADR-009 · Repository owner and visibility (Team, 2026-11-19)

**Context:** The gh CLI on this laptop is logged in as `dipson6525`.
**Decision:** The repo is `dipson6525/himalaya-3d`, public (needed for free GitHub Pages).
Teammates are added as collaborators. No GitHub Project board yet: the gh token lacks the
`project` scope (`gh auth refresh -s project` to add it).

## ADR-010 · Milestone dates (Team, 2026-11-19)

**Decision:** Milestone due dates assume semester week 1 starts Monday 2026-11-16.
TODO(team): verify against the real semester calendar and shift the due dates if needed.

## ADR-011 · Node version (Team, 2026-11-19)

**Context:** CesiumJS 1.147 needs Node `>= 22.17`; Vitest 5 and vite-plugin-static-copy 4 do not
support Node 23 or 25 (odd-numbered, non-LTS releases).
**Decision:** `engines.node` is `^22.17.0 || ^24.0.0 || >=26.0.0`. CI uses the current LTS
(`lts/*`); the laptop runs Node 26.

## ADR-012 · Only one MCP server: Playwright (Team, 2026-11-19)

**Decision:** Playwright MCP (project scope, `.mcp.json`, pinned to a fixed version so it does not
change under us) lets Claude Code open the app and take screenshots. GitHub work uses the `gh` CLI, so no GitHub MCP server.
**Note:** On native Windows, if Claude Code cannot start `npx` directly, change the command to
`"cmd"` with args `["/c", "npx", "-y", "@playwright/mcp@0.0.86"]` in a local override.

## ADR-013 · LF line endings everywhere (Team, 2026-11-19)

**Context:** Git on Windows converts to CRLF by default, which makes Prettier's check fail.
**Decision:** `.gitattributes` forces `eol=lf` in the working copy.

## ADR-014 · Deploy only after CI passes on main (Team, 2026-11-19)

**Context:** If deploy ran on every push to main, a commit with failing tests would still be
published.
**Decision:** `deploy.yml` is triggered by `workflow_run` when the CI workflow completes on `main`,
and only deploys if CI succeeded (plus a manual `workflow_dispatch`). It builds the exact commit CI tested.
**Consequences:** A deploy starts a few minutes later (after CI). A red main never reaches the live site.

## ADR-015 · Screenshots are written only on request (Team, 2026-11-19)

**Context:** Writing `docs/screenshots/*.png` on every e2e run changed committed files, and the
image depended on whether the local machine had a token.
**Decision:** e2e tests save screenshots only when `UPDATE_SCREENSHOTS=1` is set
(bash: `UPDATE_SCREENSHOTS=1 npm run e2e`; PowerShell: `$env:UPDATE_SCREENSHOTS=1; npm run e2e`). The PR author regenerates them deliberately and states in the PR
whether a token was used.

## ADR-016 · No AI co-author lines in commits; disclose AI use in docs instead (Team, 2026-11-20)

**Context:** Claude Code added `Co-Authored-By: Claude …` to each commit, which made GitHub list
Claude as a repository contributor. The team wants only its members listed.
**Decision:** `.claude/settings.json` sets `"attribution": {"commit": "", "pr": ""}`, so Claude Code
adds no co-author trailer or "Generated with" line for anyone on the team. This repo's git email was
also corrected (the laptop's global setting has a typo, `kuedu.np` instead of `ku.edu.np`), so new
commits are credited to the owner's GitHub account.
**Alternative rejected:** rewriting `main` to strip the trailers from the first 8 M0 commits. It
needs a force-push, which our ground rules forbid, so the team chose to keep that history as it is.
**Consequences:** Claude stays in GitHub's contributor list because of those 8 M0 commits; no later
commit adds to it. AI assistance is disclosed in `docs/AI_USAGE.md` (and in the report).
**Update 2026-11-21:** superseded in part by ADR-020 — the team later chose to replace `main` with
a cleaned history, so Claude no longer appears in the contributor list. The disclosure stays.

## ADR-017 · Route file schema (Unique, 2026-11-20)

**Context:** The app, the data pipeline and the acclimatization checker all read route files, so
their format must be fixed early and checked automatically (issue #6).
**Decision:** One GeoJSON FeatureCollection per route (`data/routes/<route-id>.geojson`) with one
`route` LineString feature and one `stop` Point feature per overnight stop, in walking order
(`docs/data-schema.md`). Positions live only in geometry (`[lon, lat]`), not duplicated as
properties. There is no rest-day field: nights at a stop = next stop's `day` − this stop's `day`.
Every altitude names a Source ID from `route-sources.md`. Values containing `TODO` and unknown
property names are rejected. The validator (`data-prep/prep/schema.py`) is plain Python and runs
in CI through pytest; a matching TypeScript type lives in `app/src/features/routes/types.ts`.
**Alternatives:** a JSON Schema file plus the `jsonschema` library (cannot express "days increase"
or "Source ID listed in a Markdown table", and is harder to explain); one big file for all routes
(every edit would touch everyone's data). The early plan had a `region` field; it was left out until a
feature needs it.
**Consequences:** A route line must be one continuous LineString; if OSM has gaps, the pipeline
(#8) has to deal with them and record how. Schema changes need the doc, validator, tests and
TypeScript types updated together.

## ADR-018 · UI structure and shared state (Dipson, 2026-11-20)

**Context:** From M3 on, several features built by different people must work on one screen and
share values such as the selected trek (issue #7, `docs/ui-design.md`).
**Decision:**
- Layout: globe as main content; a 320 px side panel with three tabs (Trek, Plan, Layers); an
  elevation-profile strip under the globe; the medical disclaimer as a footer row of the page grid;
  stacked in one column at 900 px or narrower.
- Credits: added to Cesium's own credit area as `new Credit(html, true)` (shown on screen, not
  only in the "Data attribution" pop-up) with `viewer.creditDisplay.addStaticCredit`, plus the
  Open-Meteo credit next to weather values in the panel.
- Shared state: values that change rarely and are used by several branches of the component tree
  live in `App` and are passed down through one React context (`AppState`, 7 values). The chart
  hover position changes many times a second, so it has its own small `ProfileHoverContext`. The
  Cesium Viewer and the flythrough controller are shared through `ViewerContext`. (Changed later:
  #16 passes the selected trek as props, ADR-026; #19 hands the controller to `App` with a
  callback, ADR-028.)
- Derived values (acclimatization warnings) are recalculated, not stored. Per-frame flythrough
  positions stay inside the engine. Flythrough commands are method calls on the controller, not
  state.
- Accessibility: WAI-ARIA tabs pattern for the side panel; `<html lang>` follows the language.
**Alternatives:** a state library such as Redux or Zustand (more to learn and explain for about
eight shared values); passing props down through every level ("prop drilling"), which gets messy
once the globe and the side panel both need the same value; the profile as a side-panel tab (too
narrow for a multi-day chart); one context for everything (every hover would re-render every
component that reads it).
**Consequences:** One place to look for rarely-changing shared values. Every component that reads
a context re-renders when it changes, so anything that changes often must stay out of `AppState`.

## ADR-019 · Route data pipeline (Unique, 2026-11-21)

**Context:** Issue #8. Route lines must come from OpenStreetMap, be reproducible, respect the
Overpass service, and end up in the ADR-017 format.
**Decision:**
- One hand-written **route spec** per trek (`data-prep/route-specs/<id>.toml`, TOML read with the
  standard-library `tomllib`): names, descriptions, the OSM relation id OR the list of way ids,
  the simplification tolerance and the stops (with lon/lat and cited altitudes).
- `prep/overpass.py` sends at most one query per route, with a User-Agent, `[timeout:60]` in the
  query and a 90 s request timeout, and no retry loop. It refuses to run when `CI` is set, and
  saves the answer to `data-prep/cache/<id>-ways.json` together with the exact query, the fetch
  date and the ODbL licence line. A cache made by a different query is refused, not silently used.
  The query text is compared exactly, so changing `QUERY_TIMEOUT_S` or reordering `osm_ways`
  makes every committed cache file stale: do that only on purpose, and re-fetch afterwards.
- `prep/build_route.py` merges the ways with `shapely.ops.linemerge`. **The build stops** if the
  ways do not form one continuous line (a gap or a side branch) or if they form a **closed loop**
  (a parallel alternative path or a way listed twice; route relations can contain such ways). We
  never draw missing trail by hand. The line is then turned to start at the first stop.
- **Every stop must lie within 500 m of the trail line**, or the build stops: a stop further away
  almost always means a typo in its lon/lat or a wrong way list. 500 m is a team choice that allows
  for villages set back from the path. TODO(team): confirm or change it when the first real routes
  are built (#9–#12).
- The line is simplified with Douglas-Peucker in metres (projected to the UTM zone of the line's
  centre, EPSG 32644 or 32645 in Nepal). Coordinates are rounded to 6 decimals (about 0.1 m). The
  result must pass the schema validator before it is written, one feature per line.
- Bad input (a spec that is not UTF-8 or not valid TOML, missing or misspelt keys, way ids that
  are not whole numbers, a negative tolerance, a damaged cache file, no connection, a non-JSON
  answer) gives a one-line error message, never a crash.
- Default tolerance **5 m**: every point of the simplified line stays within 5 m of the OSM line,
  which is a tenth of the 50 m spacing planned for elevation sampling (#21), so simplification
  should not noticeably change the profile. TODO(team): check visually on the globe in M3 and
  record any change here.
**Alternatives:** querying all paths in a bounding box (pulls in side trails and needs manual
cleaning anyway); simplifying in degrees (a tolerance in degrees means different metres east-west
and north-south); GDAL/ogr2ogr (not installed, ADR-006); bridging small gaps automatically
(invents geometry).
**Consequences:** Building a new route needs the right OSM way list; a missing way shows up as a
clear error. Re-running is offline and deterministic once the cache file is committed.

## ADR-020 · Replace `main` with a history without AI co-author lines (Team, 2026-11-21)

**Context:** The repo owner wanted Claude removed from GitHub's contributor list (it came from
`Co-Authored-By` lines in the first M0 commits, ADR-016). A force-push is denied in the project's
Claude Code settings, and our §0 rule said never to rewrite `main`; the owner chose to override
that rule once.
**Decision:** On 2026-11-21:
1. A copy of `main` was rewritten locally with `git filter-branch`: the Claude co-author lines
   were removed from commit messages and the laptop's mistyped e-mail domain (`kuedu.np`) was
   corrected to `ku.edu.np`. Checked: the file tree is identical to the old `main`, the same 11
   commits, no Claude lines left.
2. It was pushed as a new branch (no force-push), the old `main` was renamed to
   `archive/old-main-with-claude` with GitHub's branch-rename API, the new branch was renamed to
   `main` and made the default branch.
3. The three open PRs had the old history underneath, so merging them would have brought the old
   commits back. They were replayed onto the new `main` (`git rebase --onto`; files identical) and
   re-opened as #41, #42 and #43. GitHub closed the originals (#38–#40) when their branches were
   renamed to `archive/old-*`; each has a comment pointing to its replacement.
**Consequences:** GitHub's contributors API lists only team members (the web page can lag). Anyone
who cloned before 2026-11-21 must re-clone (nobody had). Closed PR pages #36–#40 still show the
old commits; GitHub keeps PR history. The `archive/old-*` branches keep everything reversible
(Q15). AI assistance remains disclosed in `docs/AI_USAGE.md`.

## ADR-021 · Who merges pull requests while the repo owner is away (Team, 2026-11-21)

**Context:** CLAUDE.md says feature PRs are merged by the owning student. The repo owner asked
for the project to keep moving while they are away; unmerged PRs would block dependent issues.
**Decision:** Until the team says otherwise, a PR is merged by the repo owner's account once CI is
green and the automated code review has no open correctness findings. One PR per issue still;
owners review the merged code afterwards, raise issues for anything they disagree with, and do
their own viva exercises by hand.
**Consequences:** Faster progress; less review before merge, so owners must read their merged
modules before the viva. Unique and Sparsh become GitHub contributors through their own commits
(for example the viva exercises and fixes), not through these merges.

## ADR-022 · FR numbers follow the proposal (Team, 2026-11-21)

**Context:** The first `docs/requirements.md` numbered the FRs differently from Table 4.1 of the
submitted proposal (it split routes and stops), which would confuse the final report.
**Decision:** Use the proposal's FR1–FR9 everywhere: old FR3 → FR2, FR4 → FR3, FR5 → FR4,
FR6 → FR5 (checker) and FR6 (editable itinerary). Code headers, docs, viva notes and the GitHub
issues were updated. NFR11 (ease of use for people new to 3D software) was added from the proposal.
**Consequences:** One numbering in code, issues, docs and report.

## ADR-023 · Start view, home button and request-render mode (Sparsh, 2026-11-21)

**Context:** Issue #14 (FR1): the globe should open over Nepal with the mountains readable, credits
visible, and run smoothly on laptops with integrated graphics (NFR1).
**Decision:**
- The camera starts 450 km up at 84.1 °E, 22.8 °N (south of Nepal), facing north, 35° down, so
  the Nepal Himalaya is seen from the side rather than from above. Where the line of sight meets
  the ground is computed in `nepalView.ts` two ways, both unit tested: a flat-earth estimate
  (642.7 km away, about 28.58 °N) and the exact answer on a round Earth (about 698.7 km away,
  about 29.08 °N — farther, because the ground curves away below a flat plane).
- The view was chosen by comparing two screenshots of the real build: a camera 0.5° further north
  (exact aim about 29.58 °N) showed mostly the Tibetan plateau; this one centres Nepal's hills and
  the Himalayan crest (`docs/screenshots/m3-nepal-start-view.png`).
- The home button is redirected (`beforeExecute` → `cancel = true`) to fly back to the start view.
- `requestRenderMode: true` and `maximumRenderTimeChange: Infinity`: Cesium redraws only when
  something changes, instead of about 60 times a second. Cesium notices camera moves, flights,
  tile loads and window resizes by itself; code that changes the scene in other ways must call
  `scene.requestRender()`.
- The OpenStreetMap credit is always on screen (`new Credit(html, true)`), next to Cesium's; its
  text comes from the i18n files (`credits.osm`).
**Consequences:** Less GPU work while idle (the team measures the effect in #29, not assumed
here). Clock-driven features (sun slider #28, flythrough #19) must request renders or lower
`maximumRenderTimeChange`. The credit area only updates when a frame is drawn, so live layers
that add or remove credits (#25, #26) must call `requestRender()` afterwards.

## ADR-024 · How the acclimatization rules are applied (Unique, 2026-11-21)

**Context:** Issue #23 (FR5). The proposal's section 3.6 and Figure 3.2 give the rules; a few
details had to be decided to write code and tests.
**Decision:** (in `app/src/lib/acclim/checker.ts`)
- Input is one sleeping altitude per night; route stops become nights with `nightsFromStops`
  (nights at a stop = next stop's day − this stop's day; the last stop counts as one night).
- Rule 1: flag night d ≥ 2 if S_d > 3000 and S_d − S_{d−1} > 500 (both strict, so exactly 3,000 m
  and exactly 500 m are allowed). Night 1 has no previous night and is never flagged.
- Rule 2: a counter increases for each night that is above 3,000 m and higher than the night
  before; any other night (rest day, descent, at or below 3,000 m) resets it to 0. Every night
  with a count above 3 is flagged. The flowchart leaves the "at or below 3,000 m" case open; we
  reset because the guideline only applies above 3,000 m.
- The checker returns data (`{night, rule, ...}`), not sentences, and throws a RangeError for
  impossible altitudes (NaN, Infinity, negative).
**Consequences:** The UI (#24) words the warnings in both languages. Changing the rule ("rest every
3 days") means changing one constant and the matching tests.

## ADR-025 · Route files are loaded at run time; layers share the Viewer (Sparsh, 2026-11-21)

**Context:** Issue #15 (FR2): draw the selected route and its stops. No real route files exist yet
(#9–#12), but the drawing must be testable now.
**Decision:**
- `vite.config.ts` copies `data/routes/index.json` and `*.geojson` to `<base>data/routes/`; the app
  downloads the index first and a route file only when it is shown (`features/routes/loadRoutes.ts`),
  instead of bundling every route into the JavaScript.
- `data/routes/index.json` is generated by `prep/route_index.py` (and refreshed by `build_route`);
  pytest checks the committed index matches the files.
- `CesiumGlobe` shares the Viewer through `ViewerContext`; layers are rendered as its children and
  use `useViewer()` (null until the Viewer exists).
- `RouteLayer` puts everything for one route in one `CustomDataSource` (trail polyline clamped to
  the ground; stop points and labels clamped to the ground with depth test disabled; Cesium
  info-box popups) and removes it in the effect cleanup. What to draw is computed as plain data in
  `routeEntities.ts` (unit tested, HTML-escaped). Because `dataSources.add` completes
  asynchronously, an add that finishes after the cleanup removes itself (StrictMode). Flying to the
  route is a separate effect on `[viewer, route]` only, so a language switch does not move the
  camera. `useRoutes` checks a downloaded file's shape inside its `try`, so a bad file shows an
  error instead of breaking the page.
- e2e tests intercept the two requests (`page.route`) and serve a clearly SYNTHETIC fixture
  (`app/e2e/fixtures/`, "Test Route"); the screenshot from it is named `...-synthetic.png`.
- Until the trek selector (#16) exists, the first route in the index is shown. (Since #16 the
  first route is still the default; the user can choose another, ADR-026.)
**Alternatives:** `import.meta.glob` to bundle routes (no network request, but every route is
downloaded up front and tests cannot swap in a fixture).
**Consequences:** One extra small request at start-up. Adding a real route needs no code change:
build it with the pipeline, commit the `.geojson` and the regenerated `index.json`.

## ADR-026 · Trek selector: native select, ARIA tabs, props instead of a context (Dipson, 2026-11-22)

**Context:** Issue #16 (FR2): the user chooses a trek; the globe, the camera and the stop list
follow. Acceptance: lists every route in `data/routes/index.json`, keyboard accessible, strings
in both languages. ADR-018 planned an `AppState` context for shared values.
**Decision:**
- The selector is a native `<select>` inside a `<label>`. Browsers already give it keyboard
  support and a screen-reader name; a custom drop-down would have to rebuild both.
- `useRoutes` keeps the index, `selectedId` and the selected route's file, and offers
  `select(id)`. Downloaded files are cached in a `Map` (in a `useRef`), so going back to a trek
  makes no new request. Every `select()` call gets a number (`latestRequest` ref) and only the
  answer to the newest call is used, so a late download is ignored even when the user chose the
  same trek again in between (comparing trek ids would let both answers through; code review
  found this). Choosing a trek that is not cached clears the map first, so the globe never shows
  the previous trek under the new name, also when the download fails.
- The side panel follows the WAI-ARIA tabs pattern with automatic activation: roving
  `tabIndex`, ArrowLeft/ArrowRight wrap round, Home/End jump to the ends (`tabKeys.ts`, a pure
  function with unit tests). Hidden panels stay in the page (`hidden`), because every tab's
  `aria-controls` must point at an element that exists, and a panel keeps its state. A panel
  with no control of its own (Plan, Layers today) gets `tabIndex=0` so Tab still reaches it.
  Tabs and the selector are at least 44 px tall (ui-design rule 6).
- `App` calls `useRoutes` and passes the result down as props. With one shared value and two
  readers that is simpler than a context; `AppState` (ADR-018) is built when a value is needed in
  several branches (likely the language, #27).
- The footer loses `role="note"` and keeps its "contentinfo" landmark (ui-design gap).
**Alternatives:** a list of buttons or a custom combobox (more code, more ways to get keyboard
and screen-reader behaviour wrong); `AppState` now (an extra concept with only one value in it);
tabs that need Enter to activate ("manual activation", only worth it when showing a panel is
slow).
**Consequences:** The camera flies to each chosen trek (`RouteLayer` flies when its route
changes). Plan and Layers tabs show a one-line placeholder until #24–#26. The e2e tests use a
second synthetic fixture route.

## ADR-027 · Daily stages are computed in the app from the trail and the stops (Sparsh, 2026-11-22)

**Context:** Issue #49 (FR2 "route, stops and daily stages"). A route file stores one trail line
and the stops with their arrival day (ADR-017); nothing says where each day starts and ends.
**Decision:**
- Each stop is put on the trail at the nearest point (`nearestPointOnLine` in
  `lib/geo/stages.ts`: per segment, a flat local map in metres with x scaled by cos(latitude),
  projection t clamped to 0…1). The stage that ends at a stop runs from the previous stop (in
  day order) and is walked on that stop's arrival day. Rest days need no special case.
- Stage length = difference of the two distances along the trail (haversine segment lengths,
  #18). It is a map distance along the simplified line, so real walking is longer; the UI says
  "along the trail", never "walking distance".
- Out-and-back treks walk the same line backwards: the length is the absolute difference and the
  piece of line is reversed, so a stage always runs from its start stop to its end stop.
- Computed in the browser when a route loads (`routeStages`, `useMemo` in `App`), not stored in
  the route file: no extra schema field to keep in sync, and nothing to type in by hand.
- The highlight (`StageLayer`) is its own Cesium data source raised to the top, and `RouteLayer`
  keeps the trail's data source at the bottom. A polyline `zIndex` was tried first, but it only
  orders lines inside one data source, and the trail covered the highlight.
- The camera aims at the higher of the two stops' cited altitudes, not at sea level (the trail
  has no heights), and stays at least 4 km away at 45°. Measured with World Terrain on a 1.4 km
  test stage near 4,900 m: aiming at sea level left the camera 13 m above the ground facing a
  hillside; the fix put it about 3 km above the terrain with the stage in view.
- In the Trek tab, every stop after the first is a toggle button (`aria-pressed`), except a stop
  at the same place on the trail as the previous one (a 0 m stage). The chosen stage is stored as
  {trek id, end-stop id}, so it can never highlight a stage on another trek that shares a stop
  id; choosing another trek also clears it.
- `useRoutes` runs `routeStages` on every downloaded file inside its `try`, like `routeDrawing`,
  so a file that would make the stage maths throw shows "could not load" instead of a blank page.
**Alternatives:** split the trail in the Python pipeline and store one LineString per day (more
schema, and the app would still need the maths for the flythrough's "jump to day N", #20);
nearest *vertex* instead of nearest point on a segment (simpler, but a stop between two far-apart
vertices would land at the wrong one).
**Limits:** A trail that passes the same place twice (a loop, or a side trip) can put a stop on
the wrong pass, because the nearest point wins. The pipeline keeps stops within 500 m of the
trail, so the offset is small. TODO(team): check each real route's stages by eye when #9–#12
add them.

## ADR-028 · Flythrough: spline + distance table, controller outside React (Sparsh, 2026-11-22)

**Context:** Issue #19 (FR3): the camera follows the route, behind and above the current point,
looking slightly ahead, at a constant ground speed, with no jerky turns, never inside the
terrain. ADR-018 / ui-design: per-frame values stay out of React; commands are method calls.
**Decision:**
- The trail is resampled at equal intervals of at most 100 m. Flight height at each sample =
  the highest terrain within ±500 m (5 samples each side, `sampleTerrain` at level 11, sampled
  once when Play is first pressed) + 250 m.
- Cesium `CatmullRomSpline` through those points in ECEF, with the ground distance of each
  sample as its "time". A Catmull-Rom spline passes through every control point.
- Constant ground speed: a distance lookup table for the CURVE (spline sampled every 10 m of its
  time, haversine between samples), searched with `locateDistance` (#18). Without it the
  unit test measured 37.5–62.5 m per 50 m step (ease-in at the ends, cut corners); with it,
  49–51 m.
- Camera 600 m behind and 300 m above the current point, looking at the point 800 m ahead
  (about 12° down). Heading and pitch smoothed exponentially, α = 1 − e^(−dt/τ), τ = 1.5 s, the
  heading turning the short way round. The flythrough starts with the "current point" 600 m in,
  so the camera is at the trail's start and moves from the first frame. Speed 250 m/s (a 10 km
  day in 40 s; #20 adds speed control).
- A runtime guard lifts the camera to at least 150 m above the terrain loaded under it, then
  re-aims heading and pitch from the lifted position.
- A terrain tile that fails to load counts as the HIGHEST height found on the route (too high is
  safe, 0 m is not); if no height comes back at all, the error line shows.
- `FlythroughController` is a plain class with `play()` / `pause()` / `destroy()` and one
  `requestAnimationFrame` loop. React holds a reference to it (from `FlythroughLayer`, one per
  route) and its status, which changes a few times per flight. While playing, the mouse does not
  move the camera (`enableInputs = false`). Everything else that moves the camera pauses the
  flythrough: pressing a day, Cesium's home button, following an entity (double-click). A second
  Play while preparing reuses the same preparation; pausing while preparing goes back to idle;
  nothing is reported after `destroy()`.
- `play()` waits for World Terrain to finish loading (Cesium leaves `terrainProvider` undefined
  until then; the first e2e run hit this) for up to 20 s.
- The Play button stays focusable while preparing (`aria-disabled`): a `disabled` button lost
  keyboard focus, so a keyboard user's next Enter did nothing (found by the e2e test).
**Alternatives:** Cesium's `SampledPositionProperty` + clock animation (moves an entity, but the
camera would still need per-frame code, and constant ground speed would still need the table);
a spline through the raw trail points (uneven spacing → uneven speed); the controller inside
`ViewerContext` as planned in ui-design (one more context; a callback prop is simpler for now).
**Limits:** Terrain at level 11 is coarse (a tile is 0.088°, about 9.8 km; Cesium World Terrain
is an irregular mesh, so the spacing of heights inside it varies, TODO(team): verify over Nepal);
the window maximum, the clearance and the runtime guard cover that. Whether the speed and heights feel right on real
treks, and the frame rate on the team's laptops (NFR1, #29), must be checked by the team.
TODO(team): verify on real routes after #9–#12.

## ADR-029 · Flythrough controls: speed as a value, days as buttons (Sparsh, 2026-11-23)

**Context:** Issue #20 (FR3): play, pause, speed and "jump to day N" for the flythrough (#19,
ADR-028). Daily stages exist since #49 (ADR-027).
**Decision:**
- Speed is a native `<select>` with 0.5×, 1×, 2×, 4× of 250 m/s. It is a value the user sets,
  so it lives in `App` state; an effect on [controller, speed] calls `controller.setSpeed()`,
  which also gives a new trek's controller the chosen speed. It takes effect from the next frame.
- "Jump to the start of: Day N" is one button per day that has a stage (rest days have none),
  not a `<select>`: a select that acts on every change would jump once per arrow-key press for
  keyboard users (Chromium on Windows changes a closed select with the arrow keys).
- `controller.jumpTo(trailDistance)` puts the camera at the day's start stop, looking ahead. The
  stage maths gives that place as a distance along the TRAIL; the flythrough moves along the
  CURVE, so `curveDistanceForTrail` reads the curve's distance table the other way round. If
  it was playing it keeps playing; otherwise it waits there as "paused" (Resume starts there).
- A jump also highlights that day's stage, but `StageLayer` gets `flyTo = false` so it does not
  fly the camera away from the flythrough. Pressing a day in the stop list still flies there
  and pauses the flythrough. `StageLayer` draws and flies in two separate effects, so the same
  day pressed both ways keeps its highlight.
- Jump buttons only for stages walked FORWARDS along the stored trail line (`isForwardStage`).
  The flythrough flies the line forwards only; on the way back of an out-and-back trek (end
  before start) a jump would land at the wrong end, and Resume would fly away from the day or
  finish at once (code review found this). Those days keep their stop-list button.
- Each command (play, jumpTo, pause) gets a number; play() and jumpTo() only act after waiting
  for the preparation if no newer command came in. A press the user already cancelled never
  comes back, and two presses can never start two animation loops (code review found a case).
- Each day button's accessible name is "Jump to the start of day N" (contains the visible
  "Day N"); the group label "Jump to the start of a day" stands on its own, instead of a label
  and button text glued into one English-order sentence.
**Alternatives:** a speed slider (harder to label with exact values and to use precisely with a
keyboard); one set of day buttons doing both jobs (the same press would mean different things
depending on whether the flythrough is running).
**Consequences:** Two sets of day buttons in the Trek tab with different jobs: the flythrough's
("jump the flythrough here") and the stop list's ("show me this day"). TODO(team): check with
the M7 questionnaire (#31) whether users find that clear. Out-and-back treks get no flythrough
jump for their return days, and the flythrough never flies them backwards. Heading smoothing is
time-based, so at 4× the camera turns later along the trail than at 1× (a possible later
improvement).

## ADR-030 · Elevation profile: terrain sampled in the browser, totals with a dead band (Dipson, 2026-11-23)

**Context:** Issue #21 (FR4): an elevation profile of the selected trek, sampled about every
50 m, overnight stops marked, with total ascent, total descent and the highest point; sampling
cached per route. The route files carry no heights along the trail (ADR-017).
**Decision:**
- The trail is resampled at equal intervals of at most 50 m (`lib/geo/resample.ts`, shared with
  the flythrough) and Cesium's `sampleTerrainMostDetailed` gives the terrain height at each
  sample, in the browser, when a trek is shown. Results are cached per route id for as long as
  the page is open; a failed sampling is not cached.
- These are terrain heights from Cesium World Terrain, above the WGS84 ellipsoid. They are not
  the cited stop altitudes (above sea level, from other sources), so the strip says so under the
  chart, stop markers are drawn ON the terrain line, and the cited altitude is in the tooltip.
- No height may silently become 0 m (it would look like a cliff): a terrain tile that fails to
  load fails the whole sampling (`rejectOnTileFail`), and every height starts as NaN so one that
  Cesium leaves unfilled is caught too. The strip then shows the error and a "Try again" button.
- Without a token there is no terrain, so there is no profile: the strip shows only a notice,
  never "0 m" totals or a flat chart (code review: those would present untrue numbers as facts).
- Totals use a 5 m dead band: a step further in the same direction always counts; a step the
  other way counts only once it is at least 5 m from the last counted height. Small wobbles are
  ignored and every real climb counts in full. (The first version measured from turning points
  only and dropped the last few metres before each peak; code review found it.) 5 m is a design
  choice, not a measurement.
- Totals follow the trek AS WALKED: stop to stop in day order, each stage in its own direction,
  so the way back of an out-and-back trek counts too. The trail line once would only give the
  way out. (On such a trek the return stops' markers sit on top of the outward ones.)
- The header's status line (loading, error, no terrain, or the totals) is one live region that
  is always there, so it is announced and stays visible when the chart is hidden. Labels say
  "terrain" and the axis names the WGS84 ellipsoid, so the numbers are not read as sea level.
- Chart.js (v4) draws the chart on a canvas, created and destroyed in a React effect, with only
  the needed parts registered. The canvas has `role="img"` and a one-line summary; the totals are
  also plain text. The strip sits under the globe (ui-design) and can be hidden; it starts hidden
  at 900 px or narrower.
**Alternatives:** heights computed in the Python pipeline and stored in the route files (would
need a terrain source and a schema change; the browser already has Cesium's terrain); a chart
library with a React wrapper (one more dependency to explain); no dead band (inflated totals).
**Limits:** TODO(team): compare the totals with published figures for each real trek after
#9–#12 and adjust the dead band if needed; measure how long sampling takes for a long trek
(#30). The #13 altitude cross-check compares cited altitudes (above sea level) with terrain
heights (above the ellipsoid); the difference between the two over Nepal must be taken into
account there (Q16).

## ADR-031 · Profile ↔ map link: one distance in its own small context (Dipson, 2026-11-24)

**Context:** Issue #22 (FR4): pointing at the elevation chart moves a marker on the map, and
clicking the trail on the map marks that point on the chart. ADR-018 / ui-design planned a
`ProfileHoverContext` for this fast-changing value.
**Decision:**
- One shared value: the distance along the trail line (metres, or null). It lives in
  `ProfileHoverProvider`, a component of its own wrapped around the page's main area, so a
  change re-renders only the components that read it (the strip and the globe marker), not
  `App`.
- Chart → map: a small Chart.js plugin. `afterEvent` turns the mouse's x into a distance; off
  the plot area or off the chart clears it. Chart.js itself passes on at most one event per
  animation frame, in order. (A first version used `onHover`, which is only called inside the plot
  area, with a separate `mouseleave` listener and our own throttle; code review showed the two
  could overtake each other and leave the marker behind.) `afterDatasetsDraw` marks the distance
  with a dashed line and a dot from a ref, so the chart is redrawn, not rebuilt.
- Map → chart: a click is checked with Cesium's `drillPick` in a 9 × 9 px box (a 4 px line is
  hard to hit), which also sees the trail UNDER a stage highlight, a marker or a label (a plain
  `pick` did not; code review). The ground under the click gives [lon, lat], and the nearest
  point of the trail gives the distance (as for the daily stages).
- The globe marker is one entity in its own data source; a new distance only moves it. It is a
  pointer, so selecting it (info box) or following it (double-click) is undone. A new trek
  starts with nothing highlighted.
- For the e2e tests (both drawings are canvases) an empty hidden element carries the marker's
  state read back from the Cesium entity, and the chart's canvas the distance it really drew.
**Alternatives:** the value in `App` state (every mouse move would re-render the whole page);
only Chart.js's own tooltip (no map → chart path).
**Limits:** The link needs a pointer (mouse or touch). Keyboard and screen-reader users get the
main facts only (totals, highest terrain point, stops, stage lengths) as text, not the height at
any distance. After a touch the highlight stays until the next touch off the plot. CI has no
token, so chart → map and "the chart marks a map click" run only locally; clicking the trail runs
in both.

## ADR-032 · Editable itinerary: plan as local state, warnings always recomputed (Unique, 2026-12-02)

**Context:** Issue #24 (FR5, FR6): edit the day-by-day plan and see the acclimatization check at
once, next to the day it is about, with a "not medical advice" disclaimer always visible.
**Decision:**
- The plan is a list of nights ({key, stopId}); every edit is a pure function that returns a new
  list (`features/itinerary/itinerary.ts`). The key stays with a day when it is moved.
- The warnings are never stored: `flagsByDay` runs the checker (ADR-024) on every render.
- The plan is local state of `ItineraryPanel`, not `AppState` (ADR-018): only this panel uses it.
  `App` gives the panel the trek's id as `key`, so another trek starts its own plan; edits to the
  trek left behind are not kept.
- Wording: each warning says what is unusual and what the check asks for, with the numbers taken
  from the checker's constants. "No warnings" says it does not mean the plan is safe.
- The disclaimer is the tab's banner, above the part that scrolls (and in the page footer), so it
  cannot scroll away or cover the focused control (a first, sticky version could; code review).
- The text says in words that the first night is not checked (there is no night before it), and
  the status line names the days, so a warning that only moves to another day is announced too.
- A warning is the word "Warning", a bar and `aria-describedby` on the day's drop-down, not only a
  colour. Buttons that cannot be used are `aria-disabled` so they keep the keyboard focus; after a
  move or a removal the focus is put on the matching button.
- `useRoutes` also runs the itinerary check inside its `try`, so a bad route file shows "could not
  load" instead of blanking the page and the disclaimer.
**Alternatives:** drag and drop (needs a keyboard alternative anyway); storing the warnings (can
go out of date); keeping plans per trek or in the browser (not asked for; possible later).
**Limits:** Two rules of thumb only; no rate of ascent within a day, no personal history, no
symptoms. Guidance, not medical advice. The route schema allows altitudes that are not whole metres;
a gain of, say, 500.4 m would then read "500 m higher … at most 500 m" (no real data yet; whole
metres in the data avoid it).
