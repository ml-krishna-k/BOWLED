# IndexNow integration

Notifies [IndexNow](https://www.indexnow.org) (consumed by Bing, Yandex,
Seznam, and others — not Google, which doesn't participate in the protocol)
whenever a production deployment of `bowled.store` actually changes an
indexable page, so those search engines can re-crawl it immediately instead
of waiting for their normal schedule.

## How it's wired in

- **Key file**: `public/e40fdd284fce40709a31a8764d0c8cee.txt` — the verification
  file IndexNow requires to be served at `https://bowled.store/<key>.txt`.
  Already deployed via the normal static build (anything in `public/` is
  copied to `dist/` as-is). The notifier script reads the key *from this
  file* rather than a hardcoded copy, so rotating the key only ever means
  replacing this one file.
- **Trigger**: `.github/workflows/indexnow.yml`, listening for GitHub's
  [`deployment_status`](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/events-that-trigger-workflows#deployment_status)
  event. Vercel's GitHub integration creates a GitHub Deployment for every
  push and flips its status to `success` once that deployment is actually
  live — this is what lets the workflow wait for a real, successful
  deployment rather than just "a push happened" (a push can fail to build,
  or only produce a preview). The job only runs when
  `github.event.deployment.environment == 'Production'`, which is how
  preview deployments are excluded entirely.
- **Logic**: `scripts/indexnow-notify.mjs`, run via
  `node --experimental-strip-types` (native to Node ≥22.6, already pinned in
  `package.json`'s `engines` field) — zero npm dependencies, uses Node's
  built-in `fetch` and shells out to `git` for the diff.

## Change detection

The indexable route list (`/`, `/business`, and every slug in
`src/data/seo-landings.ts`) is the same list the sitemap and the prerender
step already use — imported directly from that source file, not
re-typed here.

Between deploys, the script:

1. Loads `indexnow/state.json` — `{ lastSha, urls }` from the previous run,
   persisted across workflow runs by `actions/cache` (not git — see below).
2. Computes the **current** URL list from `seo-landings.ts`.
3. **Added** = current URLs not in the previous list.
4. **Removed** = previous URLs not in the current list (submitted too, so
   IndexNow re-crawls, finds the 404, and drops it from its index).
5. **Updated** = `git diff <lastSha> <currentSha> --name-only`, mapped to
   routes via a static ownership table (e.g. anything under
   `src/components/business/` or `src/data/business.ts` marks `/business`
   updated; `src/data/seo-landings.ts` or the shared landing template marks
   *every* landing page updated, since they share one template). Landing
   pages aren't tracked individually at the file level — over-notifying a
   sibling page when only one landing's copy changed is harmless; missing a
   real change is the failure mode actually worth avoiding.
6. If the union of added/updated/removed is empty, **no API call is made** —
   this is what prevents "excessive requests" on deploys that only touched
   infrastructure, config, or other pages (student app, admin) that were
   never indexable in the first place.
7. One `POST https://api.indexnow.org/indexnow` with the full URL batch (the
   protocol supports up to 10,000 URLs per call — a single request always
   suffices here).

## Duplicate-submission guards

- If the same commit SHA is seen twice (GitHub occasionally fires more than
  one `deployment_status` event for one deployment), the script exits
  immediately without calling the API.
- State is saved after every run — success *or* failure — so a transient
  IndexNow outage doesn't cause the same diff to be recomputed and
  resubmitted on the next unrelated deploy.
- Non-indexable routes (`/app`, `/admin`, `/auth`, `/scan`, the API) were
  never in the URL list to begin with — it's built from the same
  `seo-landings.ts` + fixed `/`, `/business` pair the sitemap uses, not a
  filesystem scan that could accidentally pick up a build artifact.

## Why state lives in `actions/cache`, not a committed file

An earlier design committed `indexnow/state.json` back to the repo after
each run. That creates a second push to `main` → a second Vercel production
deployment → a second `deployment_status: success` event → the workflow
runs again. The second run's diff is empty (nothing changed since its own
state-commit), so it's harmless, but it's a wasted deploy cycle on every
single run. `actions/cache` persists the same JSON file across workflow runs
without ever touching git history, so this loop doesn't exist. A cache miss
(first run, or eviction after 7 days of disuse) degrades gracefully: the
script treats it as "no previous state" and resubmits every known URL once,
which IndexNow treats as a no-op if nothing actually changed.

## Failure handling

A non-2xx response from IndexNow, a network error, or a `git diff` failure
(e.g. a force-push that removed the last-notified commit) are all logged
and swallowed — none of them fail the GitHub Actions job. A missed IndexNow
ping is not a deployment failure: the affected pages are still discoverable
via `sitemap.xml` on each engine's normal crawl schedule either way.

## Manually re-running / forcing a full resubmission

Delete the `indexnow-state-v1` cache entry from the repo's
**Settings → Actions → Caches**, or just wait 7 days for it to expire on its
own. The next successful production deploy will then resubmit every
indexable URL once.
