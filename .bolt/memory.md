# Project memory

## Product intent & audience

- **FindIt** – Smart Campus Lost & Found Platform (Vite + React, Supabase backend).
- Target: hackathon presentation; needs a polished, professional, fully functional demo.
- Core flows: auth (login/signup), dashboard, report lost/found items, browse reports with search/filters, possible-match indicators, claim system, admin claim approval (approve/reject).

## Brand personality & voice

- Modern, clean campus-tech feel; friendly and trustworthy.
- Professional tone suitable for judging; concise, action-oriented copy.

## Visual design & UX direction

- Palette: lavender, soft purple, white, subtle light-grey; purple gradients for headlines/buttons/brand panel.
- Aesthetic: rounded cards, subtle shadows, clean spacing, soft background glows, strong visual hierarchy.
- Typography: attractive/attractive-weight headings (gradient hero headline).
- Interactions: subtle hover lifts, animated navbar underlines, entrance animations, transitions.
- Patterns established:
  - Split-screen auth layout (branded purple side panel + clean form).
  - Feature/action cards with colorful accents on dashboard.
  - Status badges (reports, claims); coloured success/error alert messages on forms.
  - Count pills on browse sections; combined search bar + category filter dropdown.
  - Purple-highlighted "Possible Match" cards with match points and lost-vs-found comparison.
  - Claim submission via modal overlay with close button and inline feedback.
  - Admin: summary stat cards (Total, Awaiting Review, Resolved), green Approve / red Reject buttons.
- Fully responsive across desktop, tablet, mobile.
- Accessibility-adjacent: clear validation/feedback messages, password hint in signup.

## Decisions, constraints & rationale

- Design-only transformation: all existing functionality, routes, component names, and files preserved.
- Supabase config, database schema, auth logic, RLS policies, and business logic unchanged.
- No new dependencies, no external/paid APIs, no image uploading, no static mockups/dummy data.
- Build verified passing after changes; any errors introduced by restyling were fixed.
- User must inspect existing project before modifying — reuse existing structure rather than rewriting.

## Open questions & assumptions

- No authoritative `.bolt/prompt` instructions exist yet.
- Exact typography choices (font family/source) not specified — currently inferred from "attractive typography".
- Dark mode not requested/implemented; assume light theme only.
- Potential-match logic is pre-existing; only its presentation was improved.