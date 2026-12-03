# Portfolio and Content Layer architecture

This describes the baseline at `8c2f5ce`, the deployed v0.3.1 patch, and the proposed follow-up. Future systems are in the [roadmap](ROADMAP.md).

## Surfaces and data flows

| Surface | Implementation |
| --- | --- |
| Portfolio | Static HTML on Vercel, primarily styled by shared CSS and page-level overrides. Case studies, privacy page and résumé are independent of the Lab API. |
| Knowledge browser | `/lab/` reads `lab/standards.json` directly. Schema 2.0 includes 18 standards, 3 terminology records and 5 component records, including draft records. Records carry IDs, owners, versions, applicability and relationships. |
| Deterministic evaluator | `lab/engine.js` filters approved records by component, domain and intent and tests configured phrases in the browser. It distinguishes automated findings from rules requiring human review. |
| AI Studio | `lab/app.js` posts a bounded fictional input, mode and optional context to `/api/content-layer`. The server separately loads, validates and retrieves approved applicable records, excluding governance-only records from model grounding. |
| Archived tools | CSX Audit and Copy Clinic remain visible as historical work. Their dedicated API endpoints return 410 by default; this is separate from the Studio API. |

## Studio runtime

1. The Vercel function checks the request and whether live AI and its required dependencies are configured. The browser-based library and deterministic evaluator work independently of the AI provider.
2. Upstash Redis applies separate daily request limits (5 per client IP and 30 global) before any call to Anthropic. The Studio does not fall back to an unbounded or per-instance limit.
3. Claude Sonnet 4.6 receives the bounded brief, its scenario context and retrieved authority. The baseline asks for JSON in the prompt. It does not use a provider-enforced schema or separately classify truncated responses.
4. The application parses the response and validates shape, citation IDs and, in evaluation mode, exact evidence from the submitted input. It returns citation details from the repository, not from the model. A valid guidance citation does not establish a product fact.
5. The browser renders the result as escaped text, with findings, citations and a human-review section. The baseline can display literal Markdown markers. Responses are not cacheable; output is experimental and not compliance certification.

The request path does not require proprietary or customer data. Do not put secrets or real customer data in fixtures, docs or logs. Do not conflate repository configuration with Vercel runtime access: deployed credentials, matched historical request logs, provider acceptance of a new schema and billing details were not established by source review.

## v0.3.1 deployed patch and follow-up

The Studio requests Claude’s [structured JSON format](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) and separates provider, stop reason, JSON parsing, and local validation failures. Logs carry a stage and bounded diagnostic code, not brief text or raw responses. Local limits, citations, and exact evidence checks remain in place. A finite product-claim check rejects common unsupported actions, promises, and recovery instructions; an explicit review notice covers the residual risk. The browser escapes model text before formatting a limited set of presentational Markdown. There are no new provider calls, auto-retries, dependencies, or production configuration changes. Production post-merge spot checks confirmed this release is live but identified a remaining generation failure: the common contract applies evaluation-finding requirements to drafting. The follow-up separates the provider response formats by mode. Generate returns draft text, cited standards, and review notes; evaluate also returns findings backed by exact input evidence. Local citation and product-claim checks persist. The UI response still includes an empty findings list for drafts.

## Vetted starting-point drafts (#83, historical)

If a generated draft passes model response and citation validation but fails the product-fact check, the Studio can return an independently authored neutral draft for one of three recognized fictional briefs. The fallback must match the brief and scenario, use current approved guidance, and pass the same local checks. It does not reuse any portion of the rejected draft or make a second provider call. The response identifies the source explicitly. Other failures and unrecognized briefs do not use the fallback.

## Plain-language drafting (proposed)

Drafting accepts product facts in ordinary prose. A structurally valid AI draft remains available when some details or citations cannot be verified. Only matching citations from the retrieved record set are shown; specific assumptions and questionable details are presented for review. A model draft is not confirmation of product facts. This replaces the three known-example templates and the hard draft rejection for fact and citation issues. Evaluation is separate and still fails closed on invalid evidence or citations. Runtime configuration, request bounds, and provider limits remain unchanged.

## Quality and release

GitHub Actions runs frozen dependency installation, `pnpm check` and an advisory audit on PRs and pushes to main. Dependabot is configured monthly. The Vercel function bundle explicitly includes the knowledge JSON. Use separate branches, compare previews to public behavior when accessible, and require Drew's explicit approval to merge into main.
