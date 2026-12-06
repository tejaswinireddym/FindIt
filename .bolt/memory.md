# Project memory

## Product intent & audience

- **FindIt** – Smart Campus Lost & Found Platform (Vite + React, Supabase backend).
- Target: hackathon presentation; polished, professional, fully functional demo.
- Core flows: auth (login/signup), dashboard, report lost/found items, browse with search/filters, possible-match indicators, claim system, admin claim approval (approve/reject).
- Main redesign is complete; project is now in a final UI/UX polish/maintenance phase — small styling refinements only, no feature work.

## Brand personality & voice

- Modern, clean campus-tech feel; friendly and trustworthy.
- Professional tone suitable for judging; concise, action-oriented copy.
- User explicitly wants a "calm, clean, modern, professional" feel — explicitly avoid excessive gradients and animations.

## Visual design & UX direction

- Palette: lavender, soft purple, white, subtle light-grey; purple reserved for brand/headlines/buttons. Gradients deliberately toned down: hero headline second line is now solid purple, match badges are solid purple, match card inner panels are solid white (avoid gradient-on-gradient).
- Aesthetic: rounded cards, subtle shadows, calm hover lifts (reduced from 4–6px to 3–4px), restrained entrance animations (shortened, respect `prefers-reduced-motion`).
- Accessibility polish done: visible keyboard focus outlines; sticky-navbar scroll offset so anchored sections (How It Works, Contact) aren't hidden.
- Established component patterns:
  - Split-screen auth layout (purple brand panel + form); refined input styling and validation messages.
  - Dashboard feature/action cards with icon tiles and refined spacing.
  - Status badges; coloured success/error alerts; count pills; combined search + category filter (larger mobile touch target).
  - Possible-match cards with match points and lost-vs-found comparison.
  - Claim modal: scrolls properly on short screens; improved layout/readability.
  - Admin: summary stat cards (Total, Awaiting Review, Resolved), green Approve / red Reject buttons; long claim text wraps safely.
- Footer brand/links vertically aligned; navbar/footer consistent.
- Fully responsive desktop/tablet/mobile; hero spacing/alignment tuned on narrow screens.

## Decisions, constraints & rationale

- Design-only transformation: all routes, components, files, and names preserved; Supabase config, schema, auth, RLS, and business logic unchanged.
- Strict user constraints: no new features, no dummy data, no image uploading, no paid services, no new dependencies.
- Match logic is pre-existing; only presentation improved.
- After every styling change, run production build and fix any introduced errors (build currently passing).
- Always inspect existing implementation before modifying; reuse existing structure.

## Open questions & assumptions

- No authoritative `.bolt/prompt` instructions exist yet.
- Exact typography (font family/source) unspecified — inferred from "attractive typography"; light theme only, dark mode not requested.
- Match logic is a black box; only its UI was touched — regression risk if data shape changes.