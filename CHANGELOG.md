# Content Layer changelog

This is a record of completed repository releases, not an assertion that every workflow was exercised against production. Planned work belongs in the [roadmap](ROADMAP.md).

## v0.4 · Shared design system · implemented December 5, 2026

- [#86](https://github.com/rdrewj/content-strategy-portfolio/pull/86) merged wrapping Lab view controls, selected-panel semantics, stronger native field boundaries and visible focus.
- [#89](https://github.com/rdrewj/content-strategy-portfolio/pull/89) added shared semantic visual tokens, mapped the portfolio and Lab styles to them, aligned Lab display type and published the living [design reference](https://www.rdrewj.com/lab/design-system.html).
- Public Chrome checks on December 5 covered the Lab and design reference at 320, 375 and 1280 CSS px with no horizontal document overflow. Keyboard checks confirmed the reference's visible focus example and Lab view switching. See [Design system](DESIGN-SYSTEM.md) for scope and limitations. Screen-reader and other-browser verification remains untested.

## v0.3.1 · Reliability patches verified December 4, 2026

- [#81](https://github.com/rdrewj/content-strategy-portfolio/pull/81) shipped structured Studio responses, distinct failure diagnostics, safer formatting, a finite product-claim guard, and controlled regression checks.
- Initial production checks of #81 still failed at finding validation. [#82](https://github.com/rdrewj/content-strategy-portfolio/pull/82) separated generation and evaluation contracts; live checks then reached the product-fact guard.
- [#83](https://github.com/rdrewj/content-strategy-portfolio/pull/83) introduced exact-example authored fallbacks. [#84](https://github.com/rdrewj/content-strategy-portfolio/pull/84) removed them and accepted ordinary-language briefs, returning usable drafts with review warnings and only validated retrieved citations. Its PR records two successful live unfamiliar-brief spot checks on merge `9181924`; these are not a quality rate.
- [#85](https://github.com/rdrewj/content-strategy-portfolio/pull/85) made quota timeouts fail closed, initialized the provider client before reservations, withheld recognized conflicting wording and surfaced incomplete review notes. Its verification used simulated services, not a live provider.
- One live rerun per original brief on production `781927e` returned HTTP 200 with all requested page drafts, validated displayed citation IDs and visible assumption warnings. Product details were still invented; human review remains necessary and CL-03 stays open. See [Evaluation](EVALUATION.md).

## v0.3

- [#76](https://github.com/rdrewj/content-strategy-portfolio/pull/76): Added Studio generation and semantic evaluation using approved contextual knowledge, validated citations and human-review output.
- [#77](https://github.com/rdrewj/content-strategy-portfolio/pull/77): Corrected Vercel function configuration and updated the dependency lockfile.
- [#78](https://github.com/rdrewj/content-strategy-portfolio/pull/78), [#79](https://github.com/rdrewj/content-strategy-portfolio/pull/79), [#80](https://github.com/rdrewj/content-strategy-portfolio/pull/80): Added diagnostic stages and improved Redis initialization, client IP handling and rate-limit failure classification.
- Public homepage, Lab and case-study HTML returned HTTP 200 on December 3, 2026. Drew reported one successful simple Studio brief and a separate multi-page failure. See [Evaluation](EVALUATION.md) for evidence limits.

## v0.2

- [#75](https://github.com/rdrewj/content-strategy-portfolio/pull/75): Added contextual knowledge records, terminology, component guidance, and metadata filtering.

## v0.1

- [#73](https://github.com/rdrewj/content-strategy-portfolio/pull/73): Added the standards library, deterministic evaluator and governance demonstration.
- [#74](https://github.com/rdrewj/content-strategy-portfolio/pull/74): Added the case study and Lab navigation.
