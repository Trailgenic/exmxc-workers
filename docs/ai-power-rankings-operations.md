# AI Power Index: ranked series (methodology 2.1.0)

## Authority

Mike approved the 50-company 2026 / 2027 / 2030 ranked edition on September 18, 2026 and directed monthly updates under the same methodology. This supersedes the v2 pilot's no-composite policy for this new series. Research informs exmxc editorial judgments; do not turn missing disclosure into a blanket abstention rule. Preserve the original Four Forces: Compute, Interface, Alignment, Energy.

Methodology `ai-power-rankings-1.0.0` is locked. Its formula, five-point input steps, anchors, entity boundaries, rounding, and tie-breaks remain fixed. The ranked series starts here; do not splice legacy exposure rankings or v2 pilot grades into its history.


## Methodology 2.0.0 (locked 2026-11-18)

Mike approved 2.0.0 on November 18, 2026, after a two-round review between Claude and Ella. The record is in exmxc-site `docs/DECISIONS.md` and in the review doc "AI Power Index: Scoring Review". The formula, anchors, four forces and 50-company cohort are unchanged. What changed:

1. **Rank calls, scored.** Each edition's 2027 forecast ranks are frozen calls. After the September 2027 assessment is published (publish first, then grade), a call is right within ±3 places for forecast ranks 1-20 and ±5 for 21-50. Pass = at least 60% right AND at least 6 percentage points above the unchanged-rank baseline (2026 rank carried forward).
2. **No forecast cap.** Each edition publishes `cohort_stats` (mean and median per year). Bias tripwire: if September 2027 assessments average more than 2 points below their frozen forecasts, every later forecast increase must cite new evidence of capacity or control.
3. **Evidence for top scores.** A force score of 75 or more cites one primary-source figure (Compute: GW owned or operated, or bottleneck share; Interface: users or seats; Energy: firm GW owned or energized under contract). Alignment 75 or more needs documentation that the company can block, revoke and audit AI actions in production; otherwise 70 or lower. Scale is cited where disclosed. First applied at the December 2026 review.
4. **Cadence.** Full reviews in December, March, June and September. Between reviews, re-score only companies with a material event, only in the forces it touches, within five trading days. No monthly re-scoring.
5. **Event channels.** Capital (IPOs, raises, placements) changes forecasts only, once committed to specific capacity. Leadership changes and investigations change forecasts, and change current scores only when access, supply or permissions are already cut. Partnerships and stakes transfer no control.
6. **Ownership.** Ella owns Anthropic's scores (Claude is an Anthropic model).

The 1.0.0 file is kept byte-identical as `methodology-1.0.0.json`; `manifest.json` lists both in `methodology_history`. Event editions set `edition_type: "event_review"` and carry forward unchanged rows with a one-line change note.

## Methodology 2.1.0 (locked 2026-11-18, same day as 2.0.0)

Mike's ruling after the cadence review: stay quarterly, but treat fast model releases as events.

1. **Launch trigger.** A major model or product launch by a cohort company, or by an outside lab (frontier or Chinese) that shifts users or compute away from cohort companies, triggers an event review of the forces it touches within five trading days. A release or benchmark lead changes forecasts only; current scores move only on evidence that usage, distribution or compute demand shifted (users, seats, API or token share, downloads, enterprise adoption, chips trained and served on).
2. **Trigger list** (`event_policy.triggers`): leadership change; investigation or enforcement; export or access restriction; capacity commitment; major customer loss or win; major model or product launch. Ella flags these from daily collection; the Tuesday desk turn builds the event edition.
3. **Cadence test** (`cadence_review`): on the Dec 2026, Mar 2027 and Jun 2027 editions, count top-20 companies (2026 ranks) that moved 5+ places from the previous edition for a cause public more than five trading days before cut-off that no event review caught. Two of three editions with such a miss → move to monthly editions. Record the count in each quarterly edition's desk note.

`methodology-2.0.0.json` is kept byte-identical and governs the 2026-11-18 edition.

## Quarterly and event procedure (replaces the monthly procedure below)

- **Quarterly:** follow the edition steps below for all 50 companies, apply the evidence rule, and compute `cohort_stats`.
- **Event:** copy the latest edition, change only the affected company and forces, set `edition_type: "event_review"`, write the change note, then follow steps 4-7.
- **First quarterly edition under 2.0.0:** December 2026.
- **Scoring:** first scoring in September 2027, after that assessment is published.

## Architecture

- Canonical source: this repository, `data/ai_power_rankings/`.
- `methodology.json`: fixed scoring constitution.
- `editions/YYYY-MM-DD.json`: immutable dated research judgments, all 600 force scores, source notes, central forecasts, and reconsideration conditions.
- `manifest.json`: chronological edition ledger, hashes, and latest pointer.
- `lib/ai-power-rankings.js`: single score/rank implementation for REST, MCP, and the Webflow generator.
- Public data: `https://mcp.exmxc.ai/ai-power/rankings?edition=2026-09-18&year=2030`.
- Edition ledger: `/ai-power/rankings/editions`; fixed method: `/ai-power/rankings/methodology`.
- MCP: `ex.ai_power.rankings.get`, optional `edition` and `year` arguments.
- Webflow: `https://www.exmxc.ai/ai-power-index` `/ai-power-index-methodology`, and `/power-lens`.

The Webflow HTML includes the complete latest table. A small browser script sorts the existing rows and retrieves archived editions. No iframe, framework, runtime model calls, paid API, or database is needed. Without JavaScript or network access, the saved table remains readable. With JavaScript, URLs retain the requested edition and sorting year.

## Edition procedure (originally monthly; now quarterly plus events, see above)

1. Read the current GitHub edition, method, and ledger. Research current primary disclosures. Reassess the same 50-company cohort, keeping stable company IDs and the named years 2026, 2027, 2030. Separate current deployments from announcements. Keep company ownership boundaries current and explicit.
2. Create a new edition file. Record the actual research cutoff and target dates, source access/publication labels, each force judgment, a company thesis, and what would change it. Add a concise `change_note` explaining meaningful changes. Distinguish a changed view of a fixed forecast horizon from elapsed time. Do not automatically advance the target years. Completed-year assessments remain historical; never substitute a later current assessment for an earlier year.
3. Preserve old edition bytes. Corrections use a new `-rN` edition with `supersedes` and `correction_reason`; keep the original address. No fictitious monthly history. Cohort changes require an explicit membership note and authorization; do not silently replace an acquired company or double count its assets.
4. Append a ledger entry with the new file's SHA-256 hash and point `latest` to it. Keep the methodology hash unchanged. Run `npm run build:ai-power-rankings`; it generates the edition imports and all six Webflow code blocks from the same source.
5. Run `npm test`, `npm run test:workers`, `npm run validate:json`, `npm run validate:webflow`, `npm run lint`, `npm run registry:check`, and `npm run deploy:dry-run`. Update build metadata and regenerate `node scripts/build-registry-packet.mjs` when releasing. Verify all three year sorts, edition selection, an unavailable-edition failure, mobile scrolling, static table readability, and displayed/API agreement.
6. Commit and open a pull request. Merge only after its checks pass, respecting current user authorization. Main deploys the data service. Verify the published data before rebuilding the Vercel frontend.
7. Publish the frontend through Trailgenic/exmxc-site on Vercel. Read its PUBLISHING.md and current source. Sync generated index and Power Lens snapshots into pages/ai-power-index.html and pages/ai-power-index/companies.html, retaining Vercel path handling and edition query parameters. Methodology lives at /ai-power-index/methodology. Run the site checks/build, push reviewed changes, and verify production HTML, all three sorts, edition history and metadata. Webflow is no longer the exmxc frontend.
8. Report the dated edition, largest changes, and public link. Full reviews are quarterly (December, March, June, September). The monthly schedule on the 18th is retired.

## Historical Webflow identifiers (do not publish here)

- Site: `68bf4541648aa50f5744573f`
- Index page: `6aa494125624023334f8b483`
- Methodology page: `6aa49413993a9a6b0fbd7c07`
- Power Lens page: `6a5bc61c8865bd19d1301203`

Reconfirm these through the connector when resuming. Power Lens now presents the ranked series. Legacy v2 API profiles remain historical and do not feed the public profile page. No scheduled paid model assessment is needed for rendering or sorting.

## Validation boundary

Tests prove faithful arithmetic, complete ranks, baseline preservation, and interface behavior. They do not claim the editorial forecasts are empirically validated. Company sources support premises; the force scores are exmxc judgments.

## Company profiles

Power Lens uses the same edition as the index, including all force scores, thesis, research premise, sources, and reconsideration condition. Index company links retain the selected edition. Profile links use `/power-lens?company=<stable-id>&edition=<edition-id>`. The browser derives the forecast movement text from stored scores; it does not invent a second forecast or rerank companies.

The generated head embeds a compact complete snapshot for all 50 companies; the footer includes a readable first profile and shared browser renderer. Both blocks must be published together and stay below Webflow's 50,000-character limit. The build enforces those limits. JSON is escaped for safe embedding. The saved edition works if the data service is unavailable. Archive requests are checked and failures retain a clearly labeled saved profile. Monthly history loads dated snapshots and never fabricates a prior month.

After a monthly build, publish all six generated blocks and test an index company link, company switching, edition preservation, the four-force table, and monthly history. Updating this runbook extends the existing monthly automation; do not create a duplicate schedule.

## November 9, 2026 release

The next published snapshot is 2026-11-09; no October snapshot was fabricated. Current assessments use November 9. Forecast targets remain 2027-09-18 and 2030-09-18 so revisions compare fixed horizons. See docs/ai-power-rankings-review-2026-11-09.md. Generated webflow/ filenames are retained as build intermediates for compatibility; publication is to Vercel.

## November 30, 2026 event review

Edition `2026-11-30`, the first under methodology 2.1.0. Approved by Mike on November 30, 2026.

- **NVIDIA:** current Compute 100 → 95; current rank #6 → #7, Apple #7 → #6. Cause: on its November 17 earnings call NVIDIA said it is no longer shipping licensed Hopper data center chips to China. That is a cut in supply that has already happened, so the current score moves. Forecast scores are unchanged.
- **Oracle:** 2027 forecast Compute 95 → 90 and Energy 75 → 65; 2027 forecast rank #6 → #9. Current scores hold.
- **OpenAI:** 2027 forecast Compute 95 → 90 and Energy 60 → 50; 2027 forecast rank stays #4. Current scores hold.
- **Rule applied to Oracle and OpenAI:** doubts about financing change a forecast, never a current score. A current score records what a company controls today.
- **Not changed:** every other company and every 2030 forecast. Larger changes were considered and dropped for lack of evidence; they go to the December review.
- **Frozen calls:** the November 18 edition's 2027 rank calls stay frozen and are graded as published. This edition's 2027 ranks are a separate set of frozen calls.
- **Timing note for the cadence test:** the NVIDIA halt was public on November 17 and was not reflected in the November 18 edition. Record it in the December edition's desk note.
- **What would reverse it:** restore the Oracle and OpenAI 2027 forecasts if contracted racks are handed over on schedule by March 2027; restore NVIDIA's current Compute if data center shipments to China resume at scale.
- **Still owed:** the full December 2026 quarterly review of all 50 companies under 2.1.0, including the evidence rule for scores of 75 or more.

## December 9, 2026 quarterly review

Edition `2026-12-09`, the first full quarterly review under methodology 2.1.0. Research cut-off December 9, 2026. Baseline: the November 30 event edition. Draft for Mike's ruling; not live until merged. The draft was repaired twice on December 15 after its independent checks, and corrected again on the same day after the check of the second repair; this section describes the corrected version.

- **Evidence rule applied to every company.** Each current force score of 75 or more carries an `evidence` record with the figure, its source, and two labels: `meets_rule` (`yes` when the figure is of the kind the method names: capacity or bottleneck share for Compute, users or seats for Interface, firm power for Energy; `closest available` when no such figure could be verified) and `limits` (what the figure does not show). Every figure is cited to the company's own filing or page, never to a transcript site or aggregator. Of 55 records, 27 are `yes` and 28 are `closest available`. Three of the 28 rely on secondary sources because no primary figure could be verified: Huawei Interface, and ByteDance Compute and Interface. Constellation's Energy record uses its owned nuclear capacity (22.069 GW, summed from the 2025 10-K station ratings), not the 55 GW mixed fleet. Source quality (`source_type`) is recorded separately from the kind of figure (`meets_rule`). Apple's Interface figure is App Store weekly users, not devices; Amazon's chip count is a proxy; mixed power fleets state their firm part where it can be summed.
- **How the rule was read.** The method sets a numerical cap only for Alignment. A Compute, Interface or Energy score of 75 or more whose record is `closest available` is not cut; the gap is shown in the record. The rule is applied to current scores; forecasts are not capped and are tested by the frozen rank calls and the bias tripwire. Both readings go to Mike with the edition, and the public method page states them, the counts and the exceptions.
- **Alignment test.** Current Alignment above 70 needs product documentation (or a filing) that the company can block, revoke and audit AI actions in a generally available product. Ten companies did not meet it and fall to 70: Apple (90), Palantir (90), Palo Alto Networks (90), Oracle (85), SAP (85), CrowdStrike (85), ServiceNow (85), IBM (80), Huawei (75) and Tencent (75). Ten met it (Alphabet, Microsoft, Amazon, OpenAI, Anthropic, Salesforce, Databricks, Snowflake, Cloudflare and Alibaba); each record links the block, revoke and audit documentation and notes where a leg is thin.
- **OpenAI** keeps Alignment 80. The first draft capped it for want of a general-availability statement; OpenAI's launch page states workspace agents are generally available.
- **Alibaba** keeps Alignment 75. The first repair capped it on the Agent Security Center pages alone; Agent Identity, the runtime role and its token invalidation, and ActionTrail document the three controls for actions Alibaba Cloud governs.
- **CrowdStrike** stays capped: Falcon AIDR's product documentation shows blocking individual tool calls and logging activity, but revocation of an agent's existing access could not be verified from product documentation or a filing.
- **Forecasts unchanged.** The 2027 and 2030 Alignment forecasts of the capped companies now sit above their current scores and are the bias tripwire's to test.
- **Events since November 30:** reviewed; none moves a score (NVIDIA's delayed quarterly filing and reported subpoenas, Amazon's chip and agent launches, Snowflake, Salesforce and CrowdStrike results, the CrowdStrike–Zscaler and Palo Alto–Applied Compute deals, which have not closed, and model launches from Alibaba, MiniMax and Mistral).
- **Anthropic:** scores unchanged from November 30 (Ella owns them); its row now carries evidence records and a December 9 assessment date.
- **New edition fields:** `frozen_calls` (the 2027 rank calls, graded after the September 2027 assessment) and `bias_tripwire` (status note; it cannot fire before September 2027).
- **Pages:** the index and Power Lens credit "AI research analyst: Ella"; the index carries the positions line once, before "Not investment advice". The Power Lens toolbar now shows the current methodology version instead of a fixed 1.0.0.
- **Cadence test (December 2026):** one company in the 2026 top 20 moved five or more places: Palantir, #19 to #39. The cause is the Alignment test applied at this review, not an outside event that an event review missed, so it does not count. Count 0.
