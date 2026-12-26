# Canvas Starter — Work Journal

Running log of build work: what was done, why, and where it landed.
Chronological — newest entry at the bottom. [README.md](../README.md) says what
the prototype does; this is the history of getting it there.

The convention is in [CLAUDE.md](../CLAUDE.md) under "The work journal". In
short: every working session appends a dated entry, prose over bullets, why
over what, and history is never edited to be right — a later entry corrects an
earlier one and says so.

---

## 2026-09-05 — Journal opened, and 29 commits summarised rather than reconstructed (`chore/work-journal`)

The journal starts today, so this first entry is a **backfill**: a coarse
summary written from the commit log, not from memory. Detail below this line is
trustworthy; detail above it is not, and nothing here should be cited as though
someone wrote it down at the time. For anything before 2026-09-05 the commit
log is the record.

**What this repo is.** A public prototype of a 2D "navigating a canvas"
interaction — full-viewport slides on a grid, where one gesture (arrow keys,
WASD, wheel, swipe) moves exactly one cell toward a filled neighbour and the
whole board glides. Inspired by bodeyco.com, extended from one scroll axis to
two. Four layouts come from one row-major config in
`src/lib/canvas/presets.ts`. Scaffolded from `reddoor-starter` with Prismic
left as an inert stub rather than deleted, so the prototype could be promoted
to a template if the interaction felt right. Deployed on Netlify as
`canvas-starter-591`.

**The eras, and there are only two.** **The whole thing was built on
2026-07-24** — 13 of the repo's 29 commits, in dependency order: design spec,
implementation plan, scaffold, then pure navigation logic with unit tests, the
Slide cell, the Canvas engine, arrows and minimap, the layout switcher, and
finally mounting the canvas at `/` and dropping the global Nav/Footer for it.

**Everything since is maintenance, not development.** The remaining 16 commits
run 2026-07-28 to 2026-09-01 and are almost entirely Renovate and CI — 12 are
dependency bumps or CI wiring (Renovate authenticating as the reddoor-renovate
GitHub App, `netlify-site` pointed at `canvas-starter-591`, CI running on
`staging`, the shared reusable workflow taken at v1.4.1). Only two touched
code: #4 relaxed the smoke suite's home-page expectation to "200 with a `main`
landmark", because the canvas replaced the starter's homepage, and #20 capped
Prismic srcset widths across the _inherited_ starter slices, which the canvas
route does not use. Nobody has extended the interaction since the day it was
written.

**State as of this entry.** `main` at `980508d` (2026-09-01), tree clean,
branched to `chore/work-journal` for this change. Two Renovate branches sit
unmerged at origin (`renovate/all-minor-patch`, `renovate/jsdom-30.x`), and
`ci/run-on-staging` is merged but undeleted. `slicemachine.config.json` still
holds the `your-prismic-repo-name` sentinel — that is the design, not neglect.

**What changed today.** `CLAUDE.md` did not exist here; it does now, carrying
what the repo is, how to run it, and the work-journal convention. This file is
the journal.

## 2026-10-26 — SvelteKit 3 and adapter-netlify 7 (kit 3 migration PR)

Kit 2.70.3 → 3.1.0 and adapter-netlify 6.0.4 → 7.0.1, for GHSA-27mw-82g8-phjj. This supersedes Renovate's #41 and #32. The operator chose to migrate this repo as one PR into `main` (`reddoor-workspace` `decisions/2026-10-26-1613-canvas-starter-kit3-or-archive.md`), although his 10-20 answer to Operator decisions 97(c) had been to archive it.

The native starter's migration (reddoor-starter#187 and #188) was the recipe, but it was not cherry-picked. The fork is old enough that the cherry-pick conflicted in 25 files, most of them files this repo never had. So each change was ported by hand from the starter's diff:

- the config moved into `sveltekit.config.js`, flattened and passed to `sveltekit(kitConfig)`;
- `src/params.ts`, `src/env.ts` and `$app/tsconfig`;
- the `$app/env` and `$app/navigation` imports;
- string `error()` bodies;
- the getter mocks;
- the vendored `PrismicPreview`;
- `$lib/seo`'s `siteOrigin`.

The policy stayed as this repo had it; none of the starter's later CSP additions came across.

Belief corrected on contact: that the starter's port covers the prerendered origin. In the starter, robots.txt and sitemap.xml answer per request (#140). Here they are still prerendered, and they read `url.origin`, which kit 2 filled from `prerender.origin`. Kit 3 has no such option (and `paths.origin` would also become the only origin the CSRF check accepts), so with the starter's port alone, production's robots.txt would have advertised `http://sveltekit-prerender/sitemap.xml`. Both now go through `siteOrigin`, as do `ProductDetail`'s share links. That is the same defect reddoor-starter-blux#51's review found in the identical component. Each reader has a prerender test that fails when its `url.origin` or `page.url.href` comes back.

Measured on production builds:

- **`URL` set to the site's origin:** 8 built files outside `_app/immutable`; 3 carry the production origin, none the placeholder. The robots.txt line and the home canonical match what canvas-starter-591.netlify.app serves today.
- **`URL` unset:** `index.html`, `robots.txt` and `slice-simulator.html` carry the placeholder.
- **Against `main`, built the same way:** every route's status is the same, the served CSP header is identical apart from its nonce, and `/health` is the same with the three form variables set.
- **The brief's "drop `csp`" mutation does not apply:** nothing in this repo reads the config's CSP.
- **Checks:** svelte-check 0/0; 457 unit tests; 5 smoke tests.

## 2026-12-03 — The smoke config passes `--bypass-lock` to vite 8.4+ (reddoorla/reddoor-maintenance#2317)

vite 8.4.0 refuses a second `vite dev` for the same project, whatever the port: "Found another Vite dev process for this project ... Pass --bypass-lock". This site's `playwright.config.ts` carries the smoke-suite recipe's R1.1 block, which replaces the shared base's `webServer` whenever `REDDOOR_SMOKE_PORT` is set. That is the central smoke audit's path, and since reddoorla/reddoor-maintenance#613 also any run on a base new enough to set the port itself. So maintenance's fix (reddoorla/reddoor-maintenance#2315, reddoorla/reddoor-maintenance#2316) never reached it. The config now carries the template's inline `viteHasCommandLock()` and appends ` --bypass-lock` only when the site's own `node_modules/vite` is 8.4 or later. vite 8.3 rejects the flag (`CACError: Unknown option --bypassLock`).

This site is on vite 8.3.8, so today the command is unchanged and nothing behaves differently. The fix is in place for the Renovate bump to 8.4. The change was proved end to end on reddoorla/1836dig#76: with an unflagged dev server up, `reddoor-maint audit --only smoke` failed on the lock before and passed after. Three mutations went red there: removing `${lockBypass}`, forcing the check false on 8.4, and forcing it true on 8.3.8. `reuseExistingServer` is left as it was.

## 2026-12-07 — prettier-plugin-svelte ^4.2.0, and the reformat it asks for (this PR, into `main`)

Renovate's non-major PR #53 went red at `prettier --check`, its first CI step, because its lockfile moved `prettier-plugin-svelte` 4.1.1 → 4.2.0 inside the old `^4.0` range. 4.2.0 stops hugging closing tags and puts an element's text on its own lines. This PR takes the plugin to `^4.2.0` here (only the plugin's own lockfile lines change) and reformats exactly the 2 files 4.2.0 flags, the same list CI named: `src/lib/blux/CarouselFrames.svelte`, `src/lib/components/Nav.svelte`.

The reformat changes no output. Every reformatted file compiles byte-identical, client and server, under svelte 5.57.3 (this branch) and 5.60.2 (Renovate's); the comparer passed its control first, where a planted ` x` gives a difference. Restoring `src/lib/blux/CarouselFrames.svelte` fails `--check` on that file alone, and the reformatted files also pass under Renovate's prettier 3.10.2. This repo's Renovate PRs target `main` with no `staging`, so the fix goes straight to `main`; Renovate's #53 and its lock-file maintenance PR rebase onto it and go green. Renovate's branch itself is not touched.

The same cause was fixed on about twenty fleet repos in November (reddoorla/reddoor-maintenance#2150 and reddoorla/reddoor-maintenance#2237); this repo was not in those sweeps. A lockfile census of every repo with an open Renovate PR on 12-07 found eight still on 4.1.1, and each got this same PR. One belief corrected on contact: this repo's `CLAUDE.md` says it has no `.prettierrc` and that the `--plugin` flag in `lint` is load-bearing, but `main` has a `.prettierrc.json` that loads the plugin and `lint` has no flag; the check covered the `.svelte` files all the same, since it flagged two of them.

## 2026-12-07 — Nav's mobile-menu tests stub WAAPI, because svelte 5.59.2 animates zero-length outros (branch `claude/nav-test-waapi-stub`)

Renovate's #53 and #52 went red on two `Nav.test.ts` cases ("closes on Escape…", "closes when a menu link is activated") once svelte moved past 5.57.3. Bisected locally: 5.59.1 passes 10 of 10, 5.59.2 fails 2, and so does 5.60.2. The cause is sveltejs/svelte#19444 ("correctly apply styles to elements with `duration: 0` transitions"). Before it, `animate()` in `transitions.js` returned early on `!duration && !delay` and finished the outro synchronously. After it, an outro that has `css` commits its end frame with `element.animate([frame], { duration: 0, fill: "forwards" })` before finishing. jsdom has no `Element.prototype.animate`, so the dialog's `transition:fade` outro threw `TypeError: element.animate is not a function` (an unhandled error vitest also reported) and the dialog was never removed.

The menu itself is fine. Driven in Chromium at 390×844 against production builds of composition-hospitality (same `Nav.svelte`, and a real nav tree; this repo's `site-config.json` has no items, so its visitors never see the menu) on 5.57.3 and 5.60.2: with reduced motion the dialog is gone at the first sample after Escape or a link tap; with motion it is still there at 100 ms and gone by 500 ms (the fade); focus returns to "Open menu" after Escape. Identical on both versions.

So the test changed, not the component. A `beforeAll` installs a bare `Element.prototype.animate` stub, the same shape `Accordion.test.ts` and `PreNavTransition.test.ts` already use. The assertions are untouched: the stub only has to exist, because Svelte finishes a zero-length outro itself. Mutations on 5.60.2: dropping `onEscape: closeMenu` turns the Escape test red, dropping the leaf link's `onclick={closeMenu}` turns the link test red, and removing the stub turns both red.

Belief corrected: the test's header said that under reduced motion "Svelte skips the animation machinery entirely". That was true up to 5.59.1 and is false from 5.59.2. Why only this repo and composition-hospitality broke: `reddoor-starter`'s `$lib/transitions` returns `{ duration: 0, delay: 0 }` with no `css` under reduced motion, so the new branch never runs. 29-navy keeps this repo's old wrapper but nests the dialog's fade inside an inner `{#if}`, so the transition is local and never plays on close. beachfront-dentistry stubs WAAPI in `vitest-setup.ts`. Porting the starter's wrapper would also have fixed it, but that changes what a reduced-motion visitor sees (no t=0 frame), which is not this change's call.

## 2026-12-22 — CLAUDE.md said two things the repo no longer does (#67; Reddoor-wide review, slice F01)

Found while reading every template repo for reddoor-workspace's `audits/2026-12-22-reddoor-wide-review/` (finding F01-12). `CLAUDE.md` said "There is **no `pnpm verify`** here" and "This repo has no `.prettierrc`, so the `--plugin prettier-plugin-svelte` flag in the `lint` and `format` scripts is load-bearing". Both were true when written and are false now: `package.json` has `"verify": "pnpm lint && pnpm check && pnpm build && pnpm test"`, `.prettierrc.json` is byte-identical to reddoor-starter's, and `lint` is `prettier --check . && eslint .` with no flag. An agent that believed the file would either skip the combined gate or re-add a flag the config replaced. The text now states what the files do, and keeps the one warning that still matters: without the config or the flag, Prettier skips every `.svelte` file. Docs only; no code changed.

## 2026-12-26 — A test for the build-origin define (#69)

Part of the fleet issue cleanup (reddoorla/reddoor-workspace `briefs/2026-12-26-issue-cleanup/pkg-starters.md`). It closed #45: `__REDDOOR_SITE_ORIGIN__` in `vite.config.ts` is what makes `robots.txt` name the real site, and losing it turned nothing red. The test loads the real config with and without Netlify's `URL`. Deleting the define, or hard-coding another origin, turns it red.

Usage: recorded in the home base entry for this session (`journal/`, 2026-12-26, starter issues), because one session did three repos.
