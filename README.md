# Drew Johnson portfolio and Content Layer

[rdrewj.com](https://www.rdrewj.com) is a static portfolio with a [Content Layer Lab](https://www.rdrewj.com/lab/), a fictional prototype of a governed enterprise content design system. Its library and deterministic evaluator work without AI; its optional Studio uses Claude with retrieved knowledge, citations and human review. CSX Audit and Copy Clinic are separate, retired prototypes whose APIs return HTTP 410 by default. The crawler has been removed. POST requests to `/api/crawl` return 410 even when `ENABLE_RETIRED_TOOLS=true`.

**Current release:** v0.4 is the latest shipped milestone. The v0.5 branch now contains 32 approved synthetic cases and a deterministic retrieval runner (`pnpm benchmark:retrieval`, also included in `pnpm check`). This baseline measures retrieval labels only; model output, claim grounding and editorial quality remain unscored. See the [roadmap](ROADMAP.md) and [evaluation record](EVALUATION.md) for evidence and remaining work.

## Project record

- [Roadmap](ROADMAP.md) · releases and exit criteria
- [Architecture](ARCHITECTURE.md) · implemented data flows and dependencies
- [Backlog](BACKLOG.md) · defects and technical debt
- [Changelog](CHANGELOG.md) · completed repository releases
- [Decisions](DECISIONS.md) · accepted choices and rationale
- [Evaluation](EVALUATION.md) · fixtures, observations, methodology and limitations
- [Design system](DESIGN-SYSTEM.md) · editorial visual foundations and conventions

## Development

The primary surfaces are `index.html`, `case-studies/`, `lab/`, `assets/` and the archived `tools/`. Vercel serves static files and the serverless functions under `api/`. The deploy does not require a front-end bundler.

Use Node.js 22 and pnpm 11, matching CI:

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm audit --audit-level high
```

Serve over local HTTP to exercise the static Lab and JSON loading. Use Vercel's local environment tooling or a deployment preview for end-to-end API work. Live Studio requires an authorized Anthropic and Upstash configuration; manage secrets through the hosting provider, never in the repository. Keep development data fictional. Log neither submitted content nor raw model output.

Inspect main and the live site before changing behavior. Submit focused branches and PRs with testing evidence and limitations; update the relevant project artifacts. Do not merge into main without Drew's explicit approval.

The portfolio is intentionally excluded from search indexing through page-level directives and `robots.txt`. See [privacy](https://www.rdrewj.com/privacy.html) for analytics disclosure.
