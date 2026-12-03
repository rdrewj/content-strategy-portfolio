# Content Layer decisions

## D01 · Keep the web stack small (accepted)

Use static HTML/CSS/JS, versioned JSON, and Vercel serverless functions. This keeps the portfolio independent of model uptime, preserves deploy simplicity, and makes the synthetic knowledge reviewable in GitHub. Adopt additional infrastructure only for a measured need.

## D02 · Approved repository records are the content authority (accepted)

Filter by approved status and applicability before grounding AI requests. Cite IDs validated against retrieved records and show their repository versions. Governance metadata is descriptive until workflows ship. Citation membership and exact quotation provide traceability; neither is proof that a product claim is true.

## D03 · Separate structural validity, factual grounding and review (accepted direction; implementation tracked in v0.3.1)

Use provider formatting controls for structure where supported, local validation for trusted IDs and exact evidence, and a distinct check for claims against explicit scenario facts. Do not loosen citation verification, render untrusted HTML, or use a prompt alone as evidence of reliability. Record controlled tests separately from live-model checks and route unresolved issues to review rather than presenting them as fact.

## D04 · Limit provider work before the model sees the request (accepted)

Keep the per-IP and global Redis request budgets and bounded inputs. No new paid infrastructure, limit increases, or automatic retries that change cost without Drew's approval. Missing AI dependencies should not disable deterministic tools.

## D05 · Use the live editorial portfolio as the shared design baseline (accepted direction)

Take the active editorial stylesheet and its live presentation as source of truth, not the separate Lab theme or stale pre-override tokens. Keep Lab workflows and layouts that solve an application-specific problem.

## D06 · Add vector storage only if benchmarks justify it (accepted direction)

Current retrieval uses metadata filters. Measure missing and irrelevant results against a synthetic corpus before considering embeddings or hybrid retrieval. Cost, explainability and added maintenance belong in the decision alongside quality.

## D07 · Studio quota reservations and draft review

Request validation, knowledge retrieval, client construction and payload preparation precede quota reservations. The daily IP gate (5) runs first. An IP denial or failure skips the global gate. Once admitted, the IP attempt stays counted even if the global gate (30 per day) denies or fails. Both gates must confirm admission before the single SDK invocation. A Redis timeout can leave the counter update uncertain. Provider errors, network timeouts and rejected model output retain reservations. Dispatch is observable at the SDK boundary, while receipt and billing can be unknown. Refunding or counting after dispatch could admit concurrent calls beyond the budget.

Generation uses the brief for supplied facts and allows ordinary writing choices. Phrase checks can flag possible assumptions and withhold copy with a possible conflict. They can miss paraphrases, misunderstand negation or flag allowed wording. A human still needs to resolve product facts. An explicitly empty review list is valid. If notes are missing, invalid or dropped at the display limit, the draft carries a review warning.
