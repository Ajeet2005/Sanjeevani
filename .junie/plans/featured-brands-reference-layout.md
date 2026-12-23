---
sessionId: session-261220-174232-peni
---

# Requirements

### Goal
Update the existing homepage pharmaceutical-brand strip to match the supplied compact, evenly spaced logo-row reference, constrained to the same centered content width as adjacent homepage sections.

### Scope
- Adjust only the existing `FeaturedBrands` strip styling on the homepage.
- Constrain the complete strip and its outer frame to a centered `max-w-7xl` width on wide screens while preserving full available width on smaller screens.
- Remove the internal vertical divider bars between logos.
- Keep current logos, medicine links, homepage placement, marquee behavior, and reduced-motion support.
- Do not add pages/sections, change other homepage content, or introduce assets.

# Technical Design

### Current Implementation
`frontend/src/pages/public/HomePage.jsx` renders `FeaturedBrands` in the homepage sequence. `frontend/src/components/common/FeaturedBrands.jsx` supplies six inline SVG logos in linked groups, repeated for its continuous marquee; `frontend/src/components/common/FeaturedBrands.css` defines the strip geometry and currently applies `border-right` to each logo. The CSS file is already modified in the worktree, so implementation must preserve unrelated existing edits.

### Proposed Changes
Update `FeaturedBrands.css` in place to match the reference’s compact horizontal row: align the marks cleanly, balance spacing, remove only the internal logo separators, and constrain the framed strip to a centered `max-w-7xl` width on wide screens. Preserve its responsive fit, section location, logo links, marquee pause/focus behavior, and reduced-motion fallback. Leave `FeaturedBrands.jsx`, routes, and all other pages untouched unless implementation inspection shows a CSS-only change cannot achieve the requested layout.

# Testing

### Validation Approach
- Run the required frontend production build and lint after the CSS change.
- Check the existing homepage strip at desktop and narrow viewport widths for centered content-width framing, full mobile fit, even logo spacing, complete logo visibility, and absence of internal divider bars.
- Confirm through component/style inspection that current link targets, hover/focus behavior, marquee pausing, and reduced-motion fallback remain intact.

# Delivery Steps

### ✓ Step 1: Match the reference logo-row styling
The existing homepage brand strip has a compact, balanced horizontal layout with no bars between logos and is centered within the homepage content width.

- Refine spacing, alignment, and logo sizing in `frontend/src/components/common/FeaturedBrands.css` to follow the supplied reference.
- Constrain the strip and its outer frame to centered `max-w-7xl` width on wide screens.
- Remove the per-logo internal border without removing the strip’s existing outer framing.
- Preserve the current logo set, medicine links, marquee structure, focus/hover behavior, and reduced-motion rules.

### ✓ Step 2: Tune responsive fit and validate the existing strip
All current pharmaceutical marks remain readable and accessible at desktop and narrow viewport widths without affecting other pages.

- Adjust responsive logo spacing or sizing in `FeaturedBrands.css` only as needed to prevent clipping and keep the row visually balanced.
- Verify the homepage-only scope by leaving `HomePage.jsx` placement, routes, and other sections unchanged.
- Run `npm --prefix frontend run build` and `npm --prefix frontend run lint`; inspect desktop/mobile layout and confirm the logo interactions and reduced-motion behavior remain intact.