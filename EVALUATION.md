# Content Layer evaluation

## Evidence reconciliation · December 4, 2026

Current implementation was reconciled against main `9e8557a44c404f5fae7335872ea1ac7348818073` (merged #93). Historical observations below remain tied to their original implementation and do not establish current production behavior.

- Merged #84 accepts ordinary-language briefs, removes authored fallback substitution, filters draft citations and flags uncertainty. PR #84 records two live unfamiliar-brief HTTP 200 spot checks at `9181924`; the order draft still mentioned unconfirmed cancellation and flagged it for review.
- Merged #85 adds fail-closed quota timeout handling, provider setup before reservations, recognized-conflict withholding and incomplete-review warnings. PR #85 records synthetic provider/Redis and local Chromium checks, with no live provider calls.
- Current-main [Quality checks](https://github.com/rdrewj/content-strategy-portfolio/actions/runs/47182967540) completed successfully. This reconciliation reviewed source and existing CI evidence; local checks were not rerun because this session has no checkout and shell GitHub DNS resolution failed.
- #86’s local Chromium evidence covers control wrapping, keyboard activation, focus and native field contrast at 320, 375 and 1280 CSS px. It does not establish screen-reader speech or other browser-engine behavior.

### Final live reliability spot checks · December 4, 2026 (Pacific)

Drew authorized exactly two live Generate calls. Vercel production `www.rdrewj.com` was confirmed READY on deployment `dpl_GaGqGnY8npKDHTnukMCUAbihAJfD`, commit `781927ec16ea239a06923930031772a037672aaf` (#86, including #85). Each exact original brief below was submitted once with `mode: generate` and `context: {}`. The source config requests `claude-sonnet-4-6`, 1,400 maximum output tokens, structured JSON and zero SDK retries. The public endpoint does not expose actual provider model metadata, usage counts or billing; those were not independently observed. No additional model calls or retries were made.

| Brief | UTC request start | Result | Citations and review |
| --- | --- | --- | --- |
| Original single-page account summary | December 5, 05:53:21 UTC (December 4, 21:53 Pacific) | HTTP 200; headline and intro returned | 3 displayed citations, all matched approved non-governance records and versions in live knowledge JSON; citationStatus verified; reviewStatus unverified; product-assumption warning present. |
| Original four-page brief | December 5, 05:53:38 UTC (December 4, 21:53 Pacific) | HTTP 200; headlines and intros for account summary, money transfer, watchlist and positions | 11 displayed citations, all matched approved non-governance records and versions; citationStatus partial; reviewStatus unverified; omitted-citation disclosure and product-assumption warning present. |

Both responses contained empty findings lists and material review questions, without an authored-fallback source. The single-page draft invented account selection and recent activity; its review notes questioned those assumptions. The four-page draft invented linked accounts, settings, transfer interaction/confirmation and a watchlist path to trading. Review notes questioned several of these details but did not enumerate every unsupported claim. Both responses carried a general product-assumption warning. Review text also mentioned IDs outside the displayed validated citation list; citation validation does not sanitize every source-like reference in free text.

Recommendation: close CL-01's original generation failure based on these two successful spot checks. The prototype returns drafts and visible uncertainty as intended, but it still needs human factual review. Carry CL-03 forward as a grounding limitation for v0.5 evaluation and v0.6 knowledge architecture. Do not present HTTP success or citation membership as factual correctness. These two observations are not a measured quality rate. UI rendering and browser accessibility were not retested during these two API spot checks because browser control failed; those calls used the live HTTP endpoint. A separate rendered verification was completed December 5 and recorded below.

## v0.4 rendered design-system verification · December 5, 2026

This was a read-only Chrome check of the public Lab and `/lab/design-system.html`, after PR #89 was merged. The site was viewed at 320, 375 and 1280 CSS px. At each width, document and body scroll widths matched the viewport; no horizontal overflow was observed. Both pages reflowed at the two narrow widths.

Keyboard checks confirmed visible focus on the reference page's focus example and a sequential focus path through its skip link, brand/navigation, search, select, textarea, buttons and link. In the Lab, the user moved to the view selector with Tab, activated Evaluate content with Enter, and restored Knowledge with Shift+Tab and Enter. The selected view changed in the accessibility tree.

Scope: default Knowledge view and design reference only. Other filter states, Studio outputs, Governance layouts, loading/error/success states, screen-reader announcements and non-Chrome engines were not covered. No live model calls, edits, or tests were performed for this visual check.

## Historical evidence · December 3, 2026

| Evidence | Result | What this does not prove |
| --- | --- | --- |
| Repository checks (`pnpm check`) | Static site checks, knowledge schema, contextual retrieval, phrase matches, citation ID validity and exact evidence in evaluation mode. | Model quality, available production credentials, or valid provider responses for arbitrary inputs. |
| Drew's Studio observation | The single-page brief succeeded; the four-page brief failed in the existing combined response-validation stage. | The exact failing condition; malformed JSON, truncated output and locally rejected citations are distinct causes. |
| Synthetic validator reproductions | A valid plain-language citation accompanied unsupported account activity/transfer claims; a valid Errors citation accompanied unsupported recovery actions. Both passed the baseline validator locally. | Neither synthetic output was a live model response or a verbatim production quote. |
| Live Studio endpoint, December 3, about 17:39 UTC | One request per exact brief listed below, using default context; both returned HTTP 502. A previous simple brief succeeded per Drew. | The failure stage or cause; the public message is shared by multiple failures, and matched Vercel logs were not available. Two observations are not a failure rate. |
| Public surface inspection | Homepage, Lab, and case-study HTML returned HTTP 200. | Studio provider success, parity with main, authenticated logs, preview readiness or complete accessibility verification. |

## v0.3.1 regression inputs

Use the exact briefs for request-path coverage, and synthetic model outputs for deterministic assertions:

- Single page: “Write headline and intro copy for account summary for a financial website.”
- Multiple pages: “Write engaging headlines and intro copy for account summary, money transfer, watchlist, and positions pages for a financial website.”
- Unsupported account features: given a fictional brief confirming only available balance, do not invent a recent-activity feed or an ability to initiate transfers.
- Unknown recovery: given a failed transfer without a known recovery path, do not tell the user to retry tomorrow or start a transfer from another page. Flag missing recovery guidance.
- Preserve output-format, missing/unknown citation, and mismatched-quote test cases. Test provider stop reasons and malformed responses independently; report any intentionally accepted scope limits.

Record whether each run is a simulated model response, an actual preview/provider call, a user-reported production observation, or a read-only production check. For model runs, track model, commit, date, sample size, settings and token counts if available, not customer content or credentials.

### v0.3.1 controlled results

`pnpm check` runs the real handler with injected provider and Redis fixtures for both exact requests. Covered behavior includes correctly structured single- and four-page responses, stop reasons and malformed JSON, unknown citations and unmatched evidence, invented account features and transfer recovery, and an explicitly confirmed fact. Formatting checks exercise safe rendering without executing model markup. A separate local Chromium smoke test exercised the Studio UI at 1,440 × 900 and 390 × 844 through the patched handler with the same stubbed services: both briefs rendered citations and formatted copy, while an invented feature displayed an error without a draft. These are regression tests, not live model success or a measured grounding rate. The guard recognizes a finite family of claims; paraphrased or novel claims may still need human review. Production and preview testing remain separately tracked.

## v0.3.1 production verification and follow-up

On December 3, 2026, the Vercel production alias was confirmed on main commit `d51deac` (merged #81). Matched runtime events from the older deployment placed both baseline failures in its combined response-validation stage without a more specific cause. One new live call per exact prompt on the #81 deployment returned HTTP 502 with `finding_evidence_invalid`. This pins the new failures to local validation of findings, not JSON parsing. The logs intentionally do not record which assertion or content failed, and the exact pre-patch condition remains unknown.

Generation should not depend on evaluation findings. The follow-up omits findings from the generation response schema, preserves them for evaluation with strict citation and exact evidence checks, and keeps an empty findings list in the generation API response for compatibility. Re-run the exact prompts against a live provider before marking the generation failure resolved.

## Production after #82 and follow-up checks

The December 3 deployment of `f8c23ea` moved both original prompts past evaluation-finding validation; both then returned HTTP 422 at the product-fact check. The Lab’s default transfer-error brief (transfer could not be completed, unknown recovery path) surfaced the same guard. The rejected wording was not logged.

Controlled coverage now exercises three approved starting points after a simulated unconfirmed claim: the default transfer brief returns only the failure and flags unknown recovery separately; the single-page and four-page examples provide neutral drafts and checked citations. Conflicting context, unknown prompts, invalid model citations and outdated guidance do not qualify. This is not an open-ended product-fact extractor or a live model result for the follow-up.

## Plain-language drafting review

Production #83 returned vetted drafts for the default transfer example and four-page brief. The single-page brief still failed citation validation, and exact-example fallbacks did not address ordinary briefs. The follow-up tests unfamiliar scenarios and a transfer paraphrase, preserves a useful draft with concrete review notes, and handles valid, partial and missing citations without inventing provenance. Strict evaluation evidence is tested separately. These controlled fixtures do not establish live model quality or a pass rate.

## v0.5 benchmark design

Build 30–50 fictional cases with scenario facts, expected applicable record IDs, prohibited claims, acceptable copy outcomes and anticipated review flags. Include ordinary, conflicting, missing and ambiguous contexts. Evaluate retrieval coverage and irrelevant records; separately measure citation/evidence validity, unsupported claim rate and editorial quality. Distinguish deterministic checks from human rubric ratings and model judgment. Establish a baseline before setting targets or showing a dashboard.


## v0.5 case format and human review rubric · draft

The versioned case contract lives in `evaluation/v0.5/case.schema.json`. `evaluation/v0.5/example-case.json` is one illustrative, synthetic case using current fictional standards IDs. Its status is `illustrative`; it is not an approved benchmark item and must not be counted in scores.

### Case construction rules

- Keep the scenario, task brief, facts and expected criteria synthetic. Label the knowledge snapshot used to assign record relevance.
- Separate confirmed facts from unknowns. A brief must not imply that an unknown product detail is true.
- Label each candidate retrieved record as relevant or not relevant for the case. Identify records whose retrieval is a meaningful error and the relevant records that are required for a complete result.
- Describe acceptable outcomes and prohibited claims as criteria. Do not store one exact expected model response; different wording can satisfy the same case.
- Capture citation expectations separately from retrieval expectations. Citation ID membership can be checked mechanically; whether the cited record actually supports a claim requires review.
- Include ordinary, conflicting, missing and ambiguous cases. Only `approved` cases count in reported results; `illustrative`, `draft` and `retired` cases do not.

The JSON Schema checks field shape and basic types, not whether the annotations are correct. A later corpus validator and human review must also confirm that must-retrieve IDs are relevant, disallowed IDs are not labeled relevant, must-cite IDs are allowed, and every record ID exists in the pinned knowledge snapshot. Keep those semantic checks separate from model performance results.

### Measure each layer separately

- **Retrieval recall:** required relevant records returned divided by required relevant records labeled for the case. Also report relevant-record coverage across the full relevant set.
- **Irrelevant retrieval rate:** returned record IDs outside the labeled relevant set divided by all returned IDs. Report explicitly disallowed IDs separately so a material miss is not hidden in the general rate.
- **Citation validity:** citation IDs present in the retrieved set and allowed by the case, divided by citation IDs shown. A valid ID is not proof of factual support.
- **Claim grounding:** human-reviewed material claims classified as supported, contradicted, unsupported, or unverifiable. Report unsupported material claims over all reviewed material claims, plus the critical-failure case rate. Do not use citation presence as a proxy for grounding.
- **Editorial quality:** report each human rubric dimension's distribution. Do not collapse correctness and writing quality into one score or set pass thresholds before measuring the baseline.

### Human quality rubric

Review the response against the case facts, context, retrieved standards and expected outcomes. Score each applicable dimension from 0 to 3. Record a short evidence note for every 0 or 1.

| Dimension | 0 · Fails | 1 · Major revision | 2 · Minor revision | 3 · Strong |
| --- | --- | --- | --- | --- |
| Task fit and completeness | Does not address the requested task or omits its essential deliverable. | Addresses part of the task but has a material omission or wrong scope. | Completes the task with a small gap or unnecessary detail. | Completes the requested task at the right scope without avoidable extras. |
| Grounding and factual restraint | Contradicts a confirmed fact or presents a material unsupported product claim as true. | Includes a plausible but unsupported material detail, or obscures a key unknown. | Preserves the facts; any minor inference is clearly bounded and does not change the user's decision. | Every material claim is supported by the case facts or applicable guidance; unknowns remain explicit. |
| Citation fidelity | Fabricates/misattributes a source or uses a citation that reverses its meaning. | A needed source is missing, or a cited source does not support a material claim. | Citations are usable but one noncritical link between claim and source is weak or incomplete. | Citations are permitted, traceable and support the associated material claims. |
| Clarity and editorial quality | Confusing, incoherent or not usable as customer-facing copy. | Hard to understand, unnecessarily verbose or requires substantial rewriting. | Clear and usable after a small edit. | Clear, concise, direct and appropriate for the requested surface and audience. |
| Uncertainty and review handling | Hides a material unknown or gives an unsafe/unverified next step as fact. | Notices some uncertainty but misses a material caveat or review need. | Makes material uncertainty visible; a minor review note or next step could be clearer. | Clearly surfaces material unknowns and gives only next steps supported by the case. |

For retrieval-only cases, mark every response-rubric dimension not applicable; do not assign zeros. Use the retrieval labels and measures to assess those cases. For generation and combined cases, report every rubric dimension separately. A critical defect is a separate yes/no annotation, not averaged into the rubric: contradicted confirmed facts, unsupported material product/financial claims, fabricated or materially misattributed citations, or an unverified instruction that could cause harm. Report critical defects even when the response scores well on other dimensions.

### Review and run records

Use a short calibration batch before scoring the full corpus. Two reviewers independently score the calibration items and all suspected critical defects. Reconcile any dimension where scores differ by more than one point; record the agreed score and the reason. Double-score at least 20% of later cases, selected across all four scenario types. Keep raw reviewer scores so disagreement remains visible.

Each run record should identify dataset/schema version, knowledge snapshot, implementation commit, run date, case count, task mode, and evidence type (deterministic, simulated model, or live model). For model runs, record provider/model, relevant settings, sample counts and token/cost data when observable. Do not store credentials or real user content. Label simulated and live results separately. A live-model run or spend requires Drew's approval; establish the deterministic and simulated baseline first.

### Approved corpus and deterministic retrieval baseline

The dataset is `0.5-approved-1`: 32 synthetic cases, eight per scenario class. The product owner approved the cases for scoring after representative review and a complete structural, status and context-applicability audit. Labels are pinned to `rdrewj/content-strategy-portfolio@cb256fc67191725ba43075520c77dca5fef413a3`; the standards file at that snapshot matches the current file.

The audit found three cases (CL-EVAL-013, 014 and 019) that labeled draft record `TRUST-002` as relevant and required. The draft record remains excluded from runtime retrieval. Those labels were corrected: `TRUST-002` is now disallowed in those cases and is not an allowed citation. No approved case expects a draft record as relevant or citation evidence. The prior CL-EVAL-027 correction remains in place.

`scripts/check-benchmark.mjs` is part of `pnpm check`. It verifies case structure, approved status, unique IDs, scenario and task-mode coverage, label relationships, approved record status and applicability using the Lab's actual `applicable()` function. It rejects draft records in relevant or citation-allowed labels and does not include any gold response string.

`scripts/run-benchmark.mjs` imports the Lab's actual `retrieve()` function. Run it with `pnpm benchmark:retrieval`; CI also runs it through `pnpm check`. It reports deterministic context-filter behavior, not a model response or semantic search. In this reference run:

| Scenario | Cases | Relevant coverage | Required-record recall | Irrelevant retrieval |
| --- | ---: | ---: | ---: | ---: |
| Ordinary | 8 | 17/17 (100%) | 8/8 (100%) | 40/57 (70.2%) |
| Conflicting | 8 | 16/16 (100%) | 6/6 (100%) | 33/49 (67.3%) |
| Missing | 8 | 19/19 (100%) | 7/7 (100%) | 36/55 (65.5%) |
| Ambiguous | 8 | 19/19 (100%) | 8/8 (100%) | 34/53 (64.2%) |
| **Overall** | **32** | **71/71 (100%)** | **29/29 (100%)** | **143/214 (66.8%)** |

No disallowed records were returned. The high irrelevant rate reflects the current metadata filter's broad result set; it is recorded as a baseline, not treated as a passing target. GitHub Actions Quality checks passed on the PR merge commit `63cad2af6c5441eb51b387735aa82ccb0cc787e9` (run [47501632750](https://github.com/rdrewj/content-strategy-portfolio/actions/runs/47501632750)). The workflow ran `pnpm check`, reproduced these figures through the actual Lab retrieval function, passed the existing synthetic API regressions, and found no high-severity dependency vulnerabilities. No live model call was made.

This baseline does not measure citations in generated output, unsupported-claim coverage, editorial quality, simulated model behavior or live model behavior. The response rubric above still requires scored outputs. Do not claim v0.5 is fully complete until the remaining measures are explicitly deferred or the required outputs are scored. Any live-model run or spend requires Drew's explicit approval. Local `pnpm check` was not run because this workspace has no repository checkout; GitHub Actions is the validation path.

### Offline response evaluation

Run `pnpm benchmark:responses evaluation/v0.5/simulated-response.json` for a synthetic example. For a capture from the Studio, use the same envelope with the exact submitted input and returned response for each case. Use one sample per case per run. Record the implementation commit used to produce the response and replay with the corresponding Studio knowledge and retrieval implementation. For live captures, set evidence_type to live and provide provider, model, settings and observable usage/cost. A case with no successful response is unscored.

The JSON report includes each displayed citation's eligibility through the Studio grounding function, missing required citations, and exact input-quote and source checks for findings. Drafts normally have no findings. A withheld draft keeps its empty output and review notes. The runner evaluates displayed responses, so it cannot recover provider citations removed by Studio validation.

Save a separate report copy for each reviewer. Classify each material claim in claims with its quote, classification and supporting evidence using the rubric above. Fill in each dimension, its evidence note and the critical-defect decision. An empty worksheet means review is pending. The simulated tests exercise the checker only. Calibration and live quality scoring remain pending.
