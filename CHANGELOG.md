# Content Layer changelog

This is a record of completed repository releases, not an assertion that every workflow was exercised against production. Planned work belongs in the [roadmap](ROADMAP.md).

## v0.3.1 · Deployed December 3, 2026

- [#81](https://github.com/rdrewj/content-strategy-portfolio/pull/81) shipped structured Studio responses, distinct failure diagnostics, safer formatting, a finite product-claim guard, and controlled regression checks.
- Production verification confirmed the release was active; both drafting examples still failed at local finding validation. This release improved observability but did not restore generation on those examples. See [Evaluation](EVALUATION.md).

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
