# Portfolio and Content Layer architecture

Current implementation was reconciled against main `9e8557a44c404f5fae7335872ea1ac7348818073` (merged #93). Historical release behavior and evidence are recorded in [Evaluation](EVALUATION.md). Future systems are in the [roadmap](ROADMAP.md).

## Surfaces and data flows

| Surface | Implementation |
| --- | --- |
| Portfolio | Static HTML on Vercel, primarily styled by shared CSS and page-level overrides. Case studies, privacy page and résumé are independent of the Lab API. |
| Knowledge browser | `/lab/` reads `lab/standards.json` directly. Schema 2.0 includes 18 standards, 3 terminology records and 5 component records, including draft records. Records carry IDs, owners, versions, applicability and relationships. |
| Deterministic evaluator | The Lab's **Standards check** (`lab/engine.js`) filters approved records by component, domain and intent, then tests configured phrases in the browser without an AI provider. It distinguishes automated findings from rules requiring human review. |
| AI Studio | The **Evaluate with AI** task in `lab/app.js` posts a bounded fictional input, mode and optional context to `/api/content-layer`. The server separately loads, validates and retrieves approved applicable records, excluding governance-only records from model grounding. This is provider-backed and requires human review. |
| Archived tools | CSX Audit and Copy Clinic remain visible as historical work. The crawler is permanently retired. POST requests to `/api/crawl` always return 410. POST requests to `/api/analyze` and `/api/critique` return 410 unless `ENABLE_RETIRED_TOOLS=true`. This flag does not affect the Studio API. |

## Studio runtime

1. The Vercel function checks the request and whether live AI and its required dependencies are configured. The browser-based library and deterministic evaluator work independently of the AI provider.
2. Upstash Redis applies separate daily request limits (5 per client IP and 30 global) before any call to Anthropic. The Studio does not fall back to an unbounded or per-instance limit.
3. Claude Sonnet 4.6 receives the bounded brief, its scenario context and retrieved authority. The request includes a mode-specific structured JSON schema. Stop reasons, parsing failures and local validation failures are classified separately.
4. The application parses the response and validates shape, citation IDs and, in evaluation mode, exact evidence from the submitted input. It returns citation details from the repository, not from the model. A valid guidance citation does not establish a product fact.
5. The browser renders the result as escaped text, with findings, citations and a human-review section. Model text is escaped before a limited Markdown formatter renders headings, emphasis and lists. Responses are not cacheable; output is experimental and not compliance certification.

The request path does not require proprietary or customer data. Do not put secrets or real customer data in fixtures, docs or logs. Do not conflate repository configuration with Vercel runtime access: deployed credentials, matched historical request logs, provider acceptance of a new schema and billing details were not established by source review.

## v0.3.1 deployed patch and follow-up

The Studio requests Claude’s [structured JSON format](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) and separates provider, stop reason, JSON parsing, and local validation failures. Logs carry a stage and bounded diagnostic code, not brief text or raw responses. Local limits, citations, and exact evidence checks remain in place. Current generation checks flag recognized possible product assumptions and withhold wording matching recognized brief conflicts. These are finite phrase checks; they do not establish factual correctness. The browser escapes model text before formatting a limited set of presentational Markdown. There are no new provider calls, auto-retries, dependencies, or production configuration changes. Initial #81 production checks found that the common response contract incorrectly applied evaluation-finding requirements to drafting. Merged #82 separates the provider response formats by mode. Generate returns draft text, cited standards, and review notes; evaluate also returns findings backed by exact input evidence. Only retrieved citation IDs are displayed; draft citation gaps and possible product assumptions are surfaced for review. Evaluation remains strict. The UI response still includes an empty findings list for drafts.

## Vetted starting-point drafts (#83, historical)

In #83, if a generated draft passed model response and citation validation but failed the product-fact check, the Studio could return an independently authored neutral draft for one of three recognized fictional briefs. The fallback required a matching brief and scenario, current approved guidance and the same local checks. It reused no portion of the rejected draft and made no second provider call. Its source was explicitly identified. #84 removed this behavior; current generation has no authored fallback substitution.

## Plain-language drafting (merged #84–85)

Drafting accepts product facts in ordinary prose. A structurally valid AI draft remains available when some details or citations cannot be verified. Only matching citations from the retrieved record set are shown; specific assumptions and questionable details are presented for review. A model draft is not confirmation of product facts. #84 removed the three known-example templates and hard draft rejection for fact and citation gaps. #85 withholds recognized conflicting wording and warns when review notes are incomplete. Evaluation is separate and still fails closed on invalid evidence or citations. Request bounds and daily limits remain unchanged. Client initialization precedes quota reservations; both quota gates reject explicit timeouts and invalid limiter results. Ambiguous reservation outcomes retain quota, and the SDK has zero retries. One provider call is made only after both gates allow it. These reservations count attempts, not confirmed billed calls.

## Evaluation artifacts · v0.5 in progress

The repository contains a versioned case schema, a review rubric and 32 approved synthetic cases across ordinary, conflicting, missing and ambiguous contexts. `scripts/check-benchmark.mjs` validates approved record labels against the same applicability function used by the Lab. `scripts/run-benchmark.mjs` invokes the Lab's `retrieve()` function and reports deterministic retrieval coverage, required-record recall, irrelevant retrieval and disallowed-record retrieval; it makes no model calls. The current reference calculation returns all 71 labeled relevant records and all 29 required records, while 143 of 214 returned records are outside the per-case relevant set (66.8%). This is a context-filter baseline, not semantic retrieval or model-quality evidence. Citation validity against generated output, unsupported-claim coverage and editorial quality still require output review. Case content is not part of the Lab runtime flow.

## Quality and release

GitHub Actions runs frozen dependency installation, `pnpm check` and an advisory audit on PRs and pushes to main. Dependabot is configured monthly. The Vercel function bundle explicitly includes the knowledge JSON. Use separate branches, compare previews to public behavior when accessible, and require Drew's explicit approval to merge into main.
