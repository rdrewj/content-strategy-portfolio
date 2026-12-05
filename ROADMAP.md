# Content Layer roadmap

Content Layer is a prototype of a headless enterprise content design system, demonstrated in Drew Johnson's portfolio. Its goal is to make governed content knowledge usable by people and software, and to show where human judgment remains essential. All examples use fictional financial-services content.

| Release | Status | Exit criteria |
| --- | --- | --- |
| v0.1–v0.3 | Implemented | Lab, deterministic evaluator, contextual knowledge, and cited AI Studio. See the [changelog](CHANGELOG.md) for evidence. |
| v0.3.1 · Reliability | Implemented; original live regressions passed December 4; grounding limits tracked in CL-03 | Distinguish response failures without logging private content; use structured output where supported; handle complex briefs and malformed output without relaxing citations; render readable plain copy; guard against unsupported claims; cover both reported briefs with regressions. Record what was actually tested. |
| v0.4 · Shared design system | Phase 1 merged (#86); shared foundations and living reference in PR #89; source and contrast checks recorded, rendered keyboard and viewport checks pending | Apply the portfolio's editorial foundations across the site, standardize recurring controls and surface states, preserve application-specific layouts, and publish a living reference. Verify keyboard, contrast, and narrow/wide layouts. |
| v0.5 · Evaluation | Planned | Publish 30–50 fictional cases and expected results. Measure retrieval, citations, grounding and copy quality separately, with regression tests and an evaluation dashboard. Clearly label live-model and simulated results. |
| v0.6 · Knowledge and retrieval | Planned | Expand standards, terminology, component guidance, approved examples, product facts and business rules; model relationships, applicability and authority. Compare metadata filtering, semantic retrieval and hybrid retrieval before adopting embeddings or vector storage. |
| v0.7 · API and MCP | Planned | Document a versioned API with access controls. Expose retrieval, terminology lookup, generation and evaluation over MCP and demonstrate an external assistant integration. |
| v0.8 · Figma | Planned | Map a small fictional component library to knowledge; demonstrate contextual guidance, generation and evaluation with citations in a Figma plugin. |
| v0.9 · Governance operations | Planned | Support authenticated editing, ownership, permissions, proposals, approvals, versions, exceptions, audit trails, and review schedules. |
| v1.0 · Integrated platform | Planned | Validate the combined workflows and update the public case study with implemented features, trade-offs, evidence and limitations. |

Use [Backlog](BACKLOG.md) for named issues, [Decisions](DECISIONS.md) for rationale, and [Evaluation](EVALUATION.md) for evidence. Update status when the implementation or evidence changes. Do not mark a release shipped based only on an open PR or preview.
