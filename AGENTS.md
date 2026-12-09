# Project instructions

## Stack and scope
- Current app: static, single-page HTML/CSS/vanilla JS; no build tool or package manager is configured.
- Planned backend: Supabase, not yet connected in this repository. Treat it as planned until configuration exists; apply database access policies before using client-side access.
- Read [docs/SRS.md](docs/SRS.md), [docs/BRAND.md](docs/BRAND.md), and [docs/PLAN.md](docs/PLAN.md) before work.

## File map
- `index.html` — current page markup and inline SVG mark.
- `styles.css` — current page styles and responsive rules.
- `script.js` — current mobile navigation and copyright year behavior.
- `tokens.css` — reference design tokens for new UI; it is not currently imported by `styles.css`.
- `style-guide.html` — isolated visual reference page.
- `assets/` — image assets; `docs/` — product and project documents.

## Commands
- Preview from the repository root: `python -m http.server 8000`; open `http://localhost:8000/` or `/style-guide.html`.
- Inspect changed files: `git status --short`.
- No build, test, or lint command is configured yet.

## Work rules
1. Work on one task from `docs/PLAN.md` at a time; keep changes scoped to that task and its FR IDs.
2. Before editing, inspect the affected HTML structure, CSS selectors, and script dependencies. Prefer scoped class names; do not rewrite the page shell as part of an unrelated task.
3. Before every DOM operation in JavaScript, check that the target element exists; handle missing elements without throwing.
4. Keep design values in tokens. Never commit keys, passwords, service-role credentials, or other secrets. Do not put Supabase secrets in browser code.
5. Preserve Supabase authorization at the data layer; hiding UI links is not access control.
6. After a task, review its FR acceptance criteria and changed files. Use a commit subject containing the requirement ID, e.g. `FR-04: add inquiry form`.
7. Keep Won't and post-MVP items out of the first-release implementation.
