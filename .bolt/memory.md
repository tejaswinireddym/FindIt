# Project memory

## Product intent & audience

- **FindIt** – Smart Campus Lost & Found Platform (Vite + React, Supabase backend).
- Target: hackathon presentation; polished, professional, fully functional demo.
- Core flows: auth (login/signup), dashboard, report lost/found items, browse with search/filters, possible-match indicators, claim system, admin claim approval (approve/reject).
- Project is in a polish/redesign phase: main redesign complete, followed by page-scoped redesigns (Browse Reports most recently).

## Brand personality & voice

- Modern, clean campus-tech feel; friendly and trustworthy.
- Professional tone suitable for judging; concise, action-oriented copy.
- Explicit feel: "calm, clean, modern, professional" — avoid excessive gradients/animations, avoid overly minimal or overly decorative results.

## Visual design & UX direction

- Palette: white + soft lavender backgrounds, deep purple primary accent, dark navy headings; purple reserved for brand/CTAs/badges. Gradients deliberately toned down (solid purple headline accents, solid white inner panels).
- Global patterns: rounded cards, subtle shadows, clean borders, calm hover lifts (3–4px), restrained animations honoring `prefers-reduced-motion`, visible keyboard focus outlines, sticky-navbar scroll offset for anchors.
- Established component patterns:
  - Split-screen auth layout (purple brand panel + form); refined inputs/validation.
  - Dashboard feature/action cards with icon tiles.
  - Status badges; coloured success/error alerts; count pills.
  - Browse Reports page (redesigned): hero banner "Find What You've Lost" with soft lavender radial-glow background; search bar with magnifying icon; restyled category dropdown; All/Lost/Found pill-style display filter (new UI-only filter); responsive grid 3/2/1 columns.
  - Report cards: large category icon tile (per-category icons), item name, Lost/Found label, status badge, trimmed description, meta list with category + human-readable date ("12 Dec 2026" style) + campus location.
  - Possible-match cards: lavender-highlighted, "✦ Possible Match" badge, match score pill, side-by-side Lost vs Found comparison panels, "Why it matched" reasons list.
  - Claim modal: scrolls on short screens; conditions unchanged.
  - Admin: summary stat cards, green Approve / red Reject buttons; long claim text wraps safely.
  - Empty states throughout: icon + headline + guidance adapting to filter vs genuinely-empty contexts.
- Footer brand/links vertically aligned; navbar/footer consistent.
- Fully responsive desktop/tablet/mobile; hero spacing tuned on narrow screens.

## Decisions, constraints & rationale

- Design-only transformations: routes, components, files, and names preserved; Supabase queries, config, schema, auth, RLS, and business logic unchanged. Page-scoped redesigns touch only the target page's files.
- Strict user constraints: no new features, no dummy data, no image uploads, no external APIs, no paid services, no new dependencies.
- Match logic pre-existing; only presentation improved (calculations byte-for-byte identical). The new Lost/Found pill filter is display-only, layered on top of untouched search/category logic.
- After every styling change, run production build and fix introduced errors (build currently passing).
- Always inspect existing implementation before modifying; reuse existing structure.

## Open questions & assumptions

- No authoritative `.bolt/prompt` instructions exist yet.
- Exact typography (font family/source) unspecified — inferred from "elegant typography"; light theme only, dark mode not requested.
- Match logic is a black box; only its UI touched — regression risk if data shape changes.
- Remaining pages may get similar page-scoped redesign requests; established Browse Reports patterns are the likely template.