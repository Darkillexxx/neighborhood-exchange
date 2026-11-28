# CLAUDE.md

Rules for both developers and for the AI assistants we work with.
If a rule here is wrong, change it in a pull request so everyone gets the change.

In this repository these rules take precedence over anyone's personal or global assistant settings
(for example a global rule that asks for TypeScript, a coverage target or a different folder layout).

## What this is

Mobile web app in one phone-width column: React 19 + Vite, plain CSS, no backend.
All data is mock data in `src/data/` plus `localStorage`.
Setup, commands and the folder layout are in `README.md`.

The app is being redesigned to the Figma page "kiez · Field Notes UI".
The work is split into issues #4 to #24. Issue #25 is the tracking issue: it has the order of work and the open decisions.

## Workflow

1. Assign the issue to yourself before you start, so two people never build the same thing.
2. Check the issue's "Depends on" list. Do not start until those issues are merged into `dev`.
3. One issue = one branch from `dev` named `<issue-number>-<short-name>` (for example `4-design-tokens`) = one pull request into `dev` with `Closes #N` in the description.
   GitHub closes issues automatically only for pull requests into `main`, so close the issue by hand after the merge.
4. The other developer reviews the pull request before it is merged.
5. `main` changes only through a `dev` to `main` pull request. Every push to `main` deploys to GitHub Pages.
6. Before opening a pull request: `npm run lint`, `npm test` and `npm run build` pass, and you have looked at the changed screens at 393 px wide.
7. Commit messages: `<type>: <description>` with the types feat, fix, style, refactor, docs, test, chore.

## Scope

- Build what the issue says and nothing more. "Out of scope" sections are binding.
- Open questions in an issue or in #25 are for the humans. Do not settle them in code: ask, or build the smallest version and say so in the pull request.
- If the design and the issue text disagree, follow the design and leave a comment on the issue.
- No new dependencies unless the issue names them or both developers agree.
- `src/index.css`, `src/App.jsx` and `src/data/` are shared by every ticket. Keep changes to them small and mention them in the pull request.

## Code

- JavaScript and JSX, no TypeScript. Function components and hooks. No state library, no CSS framework.
- One component is `Name.jsx` plus `Name.css` in `src/components/`. One screen is one file in `src/pages/`.
- Class names follow `.block__element--modifier`.
- Colours, fonts, radii and the side padding come only from the custom properties in `src/index.css`.
  No hex or `rgb()` values in other stylesheets. For a lighter or transparent shade use `color-mix()` with a token.
  If a token is missing, add it to `src/index.css` and say so in the pull request.
- Logic (filtering, formatting, validation) lives in `src/data/*.js` as pure functions, with a vitest test next to it.
  Components stay thin. There are no component or end-to-end tests for now.
- Do not mutate objects or arrays; return new ones.
- Accessibility: real `<button>` and `<a>` elements, a label for every input, visible focus, touch targets of at least 44 px, WCAG AA contrast.
- UI text, code, comments, issues and pull requests are in English. Prices are in `€`.
- Comments are short and explain why, not what.

## Public repository

No secrets, email addresses, local paths or private links (the Figma file link included) in code, issues or pull requests.
Refer to a design by its frame name and node ID.
