# Content Layer evaluation

## Evidence reconciliation · December 4, 2026

Source review is pinned to main `781927ec16ea239a06923930031772a037672aaf` (merged #86). Historical observations below remain tied to their original implementation. They do not establish current production behavior.

- Merged #84 accepts ordinary-language briefs, removes authored fallback substitution, filters draft citations and flags uncertainty. PR #84 records two live unfamiliar-brief HTTP 200 spot checks at `9181924`; the order draft still mentioned unconfirmed cancellation and flagged it for review.
- Merged #85 adds fail-closed quota timeout handling, provider setup before reservations, recognized-conflict withholding and incomplete-review warnings. PR #85 records synthetic provider/Redis and local Chromium checks, with no live provider calls.
- Current-main [Quality checks](https://github.com/rdrewj/content-strategy-portfolio/actions/runs/47182967540) completed successfully. This reconciliation reviewed source and existing CI evidence; local checks were not rerun because this session has no checkout and shell GitHub DNS resolution failed.
- #86’s local Chromium evidence covers control wrapping, keyboard activation, focus and native field contrast at 320, 375 and 1280 CSS px. It does not establish screen-reader speech or other browser-engine behavior.

### Remaining v0.3.1 closure gate

Run one Generate request for each exact single-page and four-page brief below on a deployment confirmed to contain #85 or later. Record deployment commit, model, settings, date, response status, page coverage, citation validity, review warnings and available usage counts. Drafts must not use authored answer substitution; unsupported specifics must be omitted or visibly flagged. If the result is withheld or fails, retain CL-01 and record the failure stage. Keep strict evaluation checks covered by controlled regressions. These two calls are spot checks, not a grounding or editorial quality benchmark. Paid calls require Drew’s approval; none were made during this reconciliation.

## Historical evidence · December 3, 2026

| Evidence | Result | What this does not prove |
| --- | --- | --- |
| Repository checks (`pnpm check`) | Static site checks, knowledge schema, contextual retrieval, phrase matches, citation ID validity and exact evidence in evaluation mode. | Model quality, available production credentials, or valid provider responses for arbitrary inputs. |
| Drew's Studio observation | The single-page brief succeeded; the four-page brief failed in the existing combined response-validation stage. | The exact failing condition; malformed JSON, truncated output and locally rejected citations are distinct causes. |
| Synthetic validator reproductions | A valid plain-language citation accompanied unsupported account activity/transfer claims; a valid Errors citation accompanied unsupported recovery actions. Both passed the baseline validator locally. | Neither synthetic output was a live model response or a verbatim production quote. |
| Live Studio endpoint, December 3, about 17:39 UTC | One request per exact brief listed below, using default context; both returned HTTP 502. A previous simple brief succeeded per Drew. | The failure stage or cause; the public message is shared by multiple failures, and matched Vercel logs were not available. Two observations are not a failure rate. |
| Public surface inspection | Homepage, Lab, and case study all returned HTTP 200. | Studio provider success, parity with main, authenticated logs, preview readiness or complete accessibility verification. |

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
