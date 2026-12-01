# Portfolio implementation rules

For every new page and section, build responsive, content-aware layouts from the start. Translate Figma Auto Layout principles into CSS Grid, Flexbox and intrinsic sizing: let content determine height, allow wrapping, use flexible container widths and gaps, and set minimum and maximum sizes where useful. Avoid fixed dimensions and absolute positioning for primary layout unless the design requires them; retain intentional positioning for overlays, artwork and motion.

Use the approved desktop design as the visual baseline (1440px viewport, 1280px maximum standard content width, and 80px reference side margins). Adapt fluidly to narrower and wider viewports while preserving the existing visual language, readable line lengths and intentional full-bleed sections. Use shared components and design tokens where appropriate. Preserve accessibility, keyboard interaction and reduced-motion support.

Verify new work in the rendered browser at representative desktop, tablet and mobile widths, including intermediate sizes. Check for horizontal overflow, clipping, overlap, content reflow and working interactions; fix issues found and report any unverified cases.

Decorative dividers and structural borders on light backgrounds must use the shared `--color-border-light: #DDDDDD` token at 1px by default. Preserve intentional widths and use suitable colours on non-white backgrounds; functional borders and focus indicators must remain sufficiently visible.
