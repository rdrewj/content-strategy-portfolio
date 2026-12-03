# Content Layer backlog

Keep items here until verified or explicitly deferred. The [roadmap](ROADMAP.md) owns release scope; [evaluation](EVALUATION.md) owns test evidence.

| ID | Priority / target | Issue and acceptance |
| --- | --- | --- |
| CL-01 | High · v0.3.1 | Both generation briefs returned HTTP 502 on December 3 before and after #81. Baseline logs located the failure at combined validation; post-merge logs identified finding evidence validation. Separate generation and evaluation response contracts and verify both briefs against a live provider before closing this defect. |
| CL-02 | High · v0.3.1 | Use provider-structured output where supported, retaining local citation and evidence validation. For malformed or incomplete output, give a scoped next step without unbounded retries or extra spending. Exercise single- and multi-page briefs. |
| CL-03 | High · v0.3.1 | Product facts are asserted without brief evidence. Test both unsupported affordances and recovery instructions. Omit unsupported claims or flag them without displaying them as reliable product copy. Record residual limitations. The #83 exact-example fallback passed two live spot checks but preserved a hard block for ordinary briefs. Accept plain English, surface a draft and flag uncertainty, show only validated citations, and keep strict evidence standards for evaluation. |
| CL-04 | Medium · v0.3.1 | Escaped text currently shows literal Markdown markers. Verify readable visual formatting without allowing model-supplied HTML or compromising exact input evidence used in evaluation mode. |
| CL-05 | Medium · v0.4 | Separate palettes, type, header and layout conventions have drifted. Inventory surfaces, then apply shared foundations and components with [design-system](DESIGN-SYSTEM.md) acceptance checks. |
| CL-06 | Medium · portfolio | The live Content Layer case study claims that the current release makes no model calls and treats retrieval/evaluation as future work. Refresh it to distinguish the v0.1 baseline, shipped v0.3 capabilities and future governance/MCP work. Any example must distinguish a synthetic fixture from model-run evidence. |
| CL-07 | Medium · v0.5 | Formalize a synthetic benchmark, actual model run cost/coverage and review process. Prevent metrics for syntax and citations from being mistaken for model quality. |

Standing stewardship: check availability, broken links, dependencies, build and PR health, accessibility, infrastructure and roadmap risk. Escalate only issues that need a decision, explicit approval or access. Keep secrets and Schwab information out of the repository.
