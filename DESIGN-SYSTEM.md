# Portfolio design system

This document records the initial v0.4 inventory, acceptance checklist and shipped results. The shared foundations and living browser reference are implemented; the original inventory and audit below describe the pre-v0.4 state.

## Existing foundations

Use the portfolio homepage and case-study editorial layer as the visual source of truth, especially `assets/editorial.css` applied on top of `assets/site.css`.

| Foundation | Editorial source | v0.4 shipped result |
| --- | --- | --- |
| Surfaces | Paper `#fafaf7`, inset paper `#f0f2ef` | Named semantic roles and shared canvas/surface tokens across portfolio and Lab. |
| Text | Ink `#202830`, muted ink `#58616a` | Shared text roles retain readable contrast across surfaces. |
| Accents | Blue `#245a75`, blue soft `#eaf0f2`, highlight `#e8d789` | Status roles are distinct from editorial emphasis. |
| Type | Georgia display and DM Sans body | Shared type scale aligns display, body, label and technical metadata. |
| Border and space | Rule `#d3dadc`; header/footer/content have different useful measures | Shared border tokens; reading and application layouts keep their appropriate measures. |
| Interaction | Editorial links and visible focus; Lab uses separate rust focus and button styles | Shared visible focus treatment; Lab retains its functional controls and application layout. |

## Initial inventory

Before v0.4, the homepage used shared site CSS plus editorial overrides, case studies used the editorial layer, and the Lab had a separate warm palette and rust accent. v0.4 mapped the portfolio and Lab to shared semantic tokens and aligned their visual foundations while preserving Lab-specific navigation, context controls, result grids and standards metadata. Privacy and archived tools remain in the inventory; historical tools are not re-enabled.

## Initial audit findings (before phase 1)

At 1,363 px in the live browser, the homepage display headline used Georgia on `#fafaf7`; the Lab used DM Sans on `#f4f1ea`. The Lab control border `#bfb7a9` on `#fffdf9` is only about 2:1. A distinct interactive-border token should reach 3:1 where that boundary is needed to identify the control. The original view switcher used page-state semantics for same-page panels; v0.4 defines selected state and keyboard behavior together. Respect reduced motion for Lab scrolling. Retain the application’s context controls and result layouts; do not force them into the editorial reading width.

## Lab controls · v0.4 phase 1

The four view buttons wrap and expose the selected panel with `aria-pressed` and `aria-controls`. Native Tab and Shift+Tab move focus independently of selection. Enter or Space activates the focused view.

Lab fields share `--control-edge` (#58616a), including the native Studio task select. The separate `--focus-ring` role uses the existing rust accent. Against field, inset and canvas surfaces, the minimum measured contrasts are 5.16:1 for the edge and 6.28:1 for the ring. Local Chromium checks covered 320, 375 and 1280 CSS pixels.

## Acceptance checks

- Compare representative pages at mobile and desktop widths, including Lab knowledge filters, evaluation, Studio result states and governance.
- Keep navigation, footer, button, link, card and form treatments consistent. Include default, hover, focus, disabled, loading, error, empty and success examples where relevant.
- Check keyboard order and visible focus, semantic labels, status announcements, contrast, no unintended horizontal overflow, readable reflow and no dependence on color alone.
- Keep the browser reference and this file aligned with shipped code. Record verification width, surface and known exceptions.

## Shared foundations and reference · v0.4 phase 2 · complete

PR #89 merged as `f6a30104f713702b63ab44ae1049af32d64b0428`. It adds semantic roles in `assets/tokens.css`, maps the portfolio editorial layer and Lab to those roles, aligns Lab display typography, and publishes `/lab/design-system.html` as a living browser reference. The Lab keeps its separate application layouts and context controls.

Contrast calculations recorded with the PR are 6.03:1 and 5.60:1 for control edges on canvas and inset surfaces, and 7.34:1 and 6.82:1 for focus on those surfaces.

### Rendered verification · December 5, 2026

On the public Lab page and design reference in Chrome, viewport checks at 320, 375 and 1280 CSS px found no horizontal document overflow (document and body widths matched the viewport). Both pages reflowed at 320 and 375; at 1280 they used their desktop layouts.

Keyboard checks confirmed the reference page's sequential Tab order through the skip link, brand/navigation, search, select, textarea, buttons and link; the focused example button displayed a distinct ring. On the Lab, Tab reached the view selector, Enter activated Evaluate content and changed the selected view, and Shift+Tab plus Enter returned to Knowledge.

Scope limits: this was a focused pass on the Lab's default Knowledge view and the reference page, not a sweep of every filter combination or Studio result, Governance, loading/error/success layout. It used Chrome only and does not establish screen-reader announcements or behavior in other browser engines. Treat those items as unverified, not passed. No code tests were added or run for this documentation closeout.
