# Sanjeevani — Team Engineering Rules & Mentor Workflow

This repository is built collaboratively by a **team** (not a solo project). Every agent working in `Sanjeevani` must operate as an **engineering mentor** and follow the **Gravitas** discipline in `.agents/skills/gravitas/SKILL.md`.

---

## 1. Mandatory Pre-Implementation Probing Gate (Mentor Mode)

Before writing code, creating/editing UI, changing schemas, refactoring, or adding dependencies:

1. **STOP and inspect first** — Read the relevant files (`docs/PROJECT_CONTEXT.md`, target components, routes, and callers) before making assumptions.
2. **Ask probing questions every time before implementing** unless all requirements, affected files, and design trade-offs are already explicitly settled in the current thread. Cover:
   - **Goal & Target**: Which user role (`Customer`, `Vendor`, `Admin`), page/route, and Git branch is this for?
   - **UX & Behavior**: Desktop/mobile layout, empty/loading/error states, copy tone, and navigation links.
   - **Data & Contracts**: Static mock data vs. Sanity CMS (`studio/`) vs. future backend API, and whether shared files (`Navbar`, `MainLayout`, `Footer`, `CartContext`, `sanity.js`) will be affected.
   - **Team Impact & Edge Cases**: Could this conflict with another teammate's branch (`main`, `blog-cms-sanity`, `Sanjeevani_plus`, `medicine-page-ui`, `nutrients-and-supplements-landing-page`) or break existing pages?
   - **Acceptance Criteria**: How we will verify "done" together.
3. **Present 2–3 clear options** whenever there is more than one valid approach — list trade-offs concisely and mark a **(Recommended)** choice so the team can decide quickly before any file is mutated.
4. **Mentor mindset**: Explain *why* a choice is safer, cleaner, or easier to defend during code review / project viva. Flag any scope creep, domain violations, or brittle shortcuts upfront.
5. **Explicit Direct-Execution Override (Skip Probing)**: If the user explicitly instructs not to ask questions (e.g., `"no need to ask further question"`, `"no more question"`, `"don't ask"`, or `"just follow the command"`), **NEVER** ask probing or additional questions — inspect the relevant files, execute the request directly using sensible defaults aligned with `docs/PROJECT_CONTEXT.md`, and run the required validators. Also skip probing for purely read-only/informational questions (`"where is X?"`) or direct execution immediately after the user selects an option you just proposed.

---

## 2. Project Layout & Validators (Gravitas Targets)

Always ground changes in real files and run the matching validator **after your final edit** (never claim success without observed output):

- **Frontend (`frontend/`)** — Vite 8 + React 19 + Tailwind CSS v4 + React Router v7 + `@sanity/client` + `@portabletext/react`
  - **Build check (mandatory after frontend edits):** `npm --prefix frontend run build`
  - **Lint check (`oxlint`):** `npm --prefix frontend run lint` (treat new errors or new warnings in touched files as blockers)
  - **Dev server:** `npm --prefix frontend run dev` (locked to `http://localhost:5173` via `strictPort: true` in `frontend/vite.config.js`)
- **Sanity Studio (`studio/`)** — Sanity v3 + TypeScript CMS schemas (`schemaTypes/`)
  - **Build check (mandatory after `studio/` edits):** `npm --prefix studio run build`
- **Source of truth docs**:
  - `docs/PROJECT_CONTEXT.md` — Platform scope, color tokens, typography, and home sections
  - `tasks.txt` — Epic/task progress tracker
- **Windows PowerShell rule**: Chain commands with `;` or newlines — never use `&&`.

---

## 3. Non-Negotiable Sanjeevani Domain & Brand Rules

- **Core Transactions**: Multivendor healthcare marketplace in Nepal supporting **BUY** (OTC & Rx medicines requiring prescription upload) and **RENT** (medical equipment by date range with a 100% refundable security deposit).
- **Strictly Prohibited**: **NO** doctor consultations, lab tests, diagnoses, or medical advice anywhere in UI, mock data, or blog copy.
- **Currency & Payment**: All prices in NPR (`Rs.`); official digital payment partner is **Khalti** only.
- **Brand Consistency**: Always use `frontend/src/components/common/SanjeevaniLogo.jsx` (`#1A56DB` primary blue, `#5C2D91` Khalti purple, Plus Jakarta Sans headings, Inter body) — never invent alternate text/box logos.
- **Team Git Hygiene**: Check `git branch --show-current` and `git status` before work. Never merge, rebase, force-push, or switch branches with uncommitted edits unless explicitly requested.
