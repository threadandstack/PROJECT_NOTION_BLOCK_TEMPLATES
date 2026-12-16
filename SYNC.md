# Keeping the templates in step

The blocks are built in [threadandstack/PROJECT_NOTION_BLOCKS](https://github.com/threadandstack/PROJECT_NOTION_BLOCKS)
(the live repo), where they share one worker. Each folder here is one of those
blocks lifted out as a worker of its own that anyone can deploy. A scheduled
agent brings changes across once a week, following this file. It can be
followed by hand too.

## The rules

1. **The live repo is only read.** Never commit to it, and never deploy
   anything: no `ntn login`, no `ntn workers deploy`.
2. **A template is not a copy.** Bring the live repo's changes across; don't
   overwrite a template folder with the live one. Each template has files and
   edits of its own (listed below) that must survive.
3. **Nothing goes out broken.** In every template you change, `npm ci`,
   `npm run check` and `npm test` must pass, and the block must build
   (`npx vite build` in `blocks/<name>/`, then delete `dist/`). If a template
   can't be made to pass, leave it as it was, push the others, and say so.
4. **Nothing personal goes out.** See "What a template leaves out".
5. **Held-back blocks stay out.** See "A block with no template yet".
6. Push straight to `main`, one commit per template, saying what changed for
   someone using the template.

## How to bring changes across

`.sync-state.json` records, per template, the live repo commit it was last
brought up to. For each block:

1. List what changed in the live repo since that commit, in the files that
   belong to the block: `blocks/<name>/`, its `worker.customBlock(...)`
   declaration and any databases or syncs it uses in `src/index.ts`, its
   helper files in `src/`, its tests in `test/`, and its sample data in
   `data/`. With no recorded commit, compare the two folders directly.
2. Apply those changes to the template. Where the template has deliberately
   moved away from the live code, keep the template's version and fit the
   change around it.
3. Bring across what the change needs: a new dependency in `package.json`
   (then `npm install` so the lockfile follows), a new test, new sample data.
   Keep the Notion SDK versions the same as the live repo's.
4. Update the template's README if what the block does has changed.
5. Run the checks, commit, and set the template's entry in
   `.sync-state.json` to the live commit you worked from.

If nothing changed for a block, do nothing for it.

**When the recorded commit is not on the live repo's `main`, leave that
template alone.** It was brought up to date by hand from a branch that has not
been merged, so it is ahead of `main`, and comparing the two would undo its
newer work. Check with `git merge-base --is-ancestor <commit> origin/main`.
Daybreak is in this state from 16 December 2026, from `daybreak-next`. Once
that branch is merged, carry on as usual. If it was squashed, so the commit
never reaches `main`, compare the folders directly and say so in the report.

## A block with no template yet

Every folder in the live repo's `blocks/` should have a template here, except
the ones held back below.

**Held back: `lightsmith`, called `lightful` until 15 December 2026.** Do not
make, update or publish a template for `blocks/lightsmith` or `blocks/lightful`,
and do not copy any of their files into another template, under either name.
The owner decided this on 11 December 2026 and will say when it changes. Leave
it out of the run's report unless something of Lightsmith's is already here.

To make a first one, follow `steplist/` for the shape:

- a folder named after the block, a complete worker by itself;
- `src/index.ts` with only that block's declaration, and only the databases
  and syncs it uses;
- `blocks/<name>/`, its tests (and `fonts.test.mjs` and
  `stylesheets.test.mjs` with their block list cut to this one), and its
  sample data from `data/`;
- `package.json` with only the dependencies this block uses, a `check` script
  for this block alone, and `"license": "MIT"`;
- `.gitignore`, `tsconfig.json`, `.agents/INSTRUCTIONS.md`, and the
  `.agents/skills/` the block needs (`custom-blocks` always; the sync and
  auth skills only if it has a sync);
- `AGENTS.md` and `CLAUDE.md` as symlinks to `.agents/INSTRUCTIONS.md`, and
  `.claude/skills` as a symlink to `../.agents/skills` (git mode 120000);
- a README in the manner of `steplist/README.md`: what it is, the database it
  uses, install and preview, deploy, how it's built;
- a row in the table in the root `README.md`.

The declaration key in `src/index.ts` is copied as it is, even where it
differs from the folder name (Steplist's key is `timeline`).

## What a template leaves out

- The Thread & Stack logo, and any other logo or brand artwork.
- People's names in code, comments, tests and sample data. Write "the reader"
  or "you" in comments; use an invented name in a test.
- Workspace, page, database and worker ids; `workers.json`; `.env`; anything
  that looks like a key or token.
- Notion page addresses. The live repo keeps the addresses of its sibling
  pages in code (`SIBLINGS` in `blocks/content/src/config.ts`, `PAGES` in
  `blocks/daybreak/src/menus.ts`, and the like in later pages). In a template
  every such `url` is the empty string, so the page falls back to looking the
  name up in the reader's own links database.
- Channel profiles and avatars. They are the original author's. In a template,
  `PROFILES` in `blocks/lightsmith/src/profiles.ts` must be an empty object with
  no avatar imports, and `blocks/lightsmith/src/avatars/` must not be copied. If
  a template would carry a name, handle or picture, do not push that template;
  report it.
- Webhook addresses. Any address on `webhook.notionusercontent.com`, or any
  other address a page sends to, is the empty string in a template. In
  particular `MEDIA_WEBHOOK` in `blocks/lightsmith/src/config.ts` must be
  `""`, which leaves the page with no picture upload until the reader sets
  their own. If a template would carry a non-empty webhook address, do not
  push it: leave that template as it was and report it.
- Places more exact than a city.
- Notes about how Thread & Stack works: which workspace a block goes to
  first, client names, internal conventions.
- The other blocks.

Each template's README ends "Made by [Thread & Stack](https://threadandstack.com)."
That line stays.

Before every push, search what you are about to commit for: 32-character hex
strings and UUIDs, `secret`, `token`, `api key`, `password`, `workers.json`,
`.env`, `Brendan`, and `Thread & Stack` anywhere but the credit line and the
root files. Anything found is removed or reworded before the push.

## What belongs to each template alone

These are not in the live repo, or differ from it on purpose. Never replace
them with the live version.

**Every template:** `README.md`, `package.json` (name, description, licence,
scripts), `package-lock.json`.

**`daybreak/`:**

- `SETUP.md`, the guide an AI agent follows to fit Daybreak to someone's own
  workspace. If a change to the page adds something a person has to set up,
  or changes a file SETUP.md points to, update SETUP.md to match.
- `blocks/daybreak/src/config.ts`: the place (`PLACE`, default London) and
  the optional words in the corner (`MARK`). The live page has `PLACE` in
  `weather.ts` and a `Logo.tsx`; the template has neither.
- `App.tsx` shows `MARK` where the live page shows its logo, and
  `index.css` has `.mark-text` where the live one has `.mark-logo`. The live
  page's `Wordmark.tsx` is brand artwork and is not copied.
- `test/pick.test.mjs` and `test/shade.test.mjs` have no check that other pages
  hold the same files, because there are no other pages here.
- No "Setup sessions" menu: not in `menus.ts`, not in `src/index.ts` (the
  `page.archive` grant included), not in `TopMenus.tsx`.
- The comment above the task option names in `day.ts`, and the opening
  comments of `words.ts`, `menus.ts`, `index.css` and the Daybreak section of
  `src/index.ts`, which are written for someone adapting the page.
