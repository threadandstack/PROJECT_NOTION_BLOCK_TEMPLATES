# Setting Daybreak up

This file is written for an AI coding agent (Claude Code, Codex, Cursor or
similar) working alongside the person who wants Daybreak in their own Notion
workspace. If you are that person, you don't need to read it: open this folder
in your agent and say

> Read SETUP.md and set Daybreak up for my Notion workspace.

If you are the agent, work through the steps below in order, with the person.

## How to work

- **Use their databases as they are.** Daybreak was built around one person's
  workspace. Your job is to fit it to this person's, not to make their
  workspace look like the original. Don't create databases, add columns or
  rename anything of theirs unless a feature they want can't work without it,
  and ask first when that happens.
- **Ask, don't assume.** Each step says what to ask. Ask the questions of a
  step together, not one at a time.
- **Never ask for a key or password in chat.** Where a step needs one, the
  person types it into `.env` themselves. Don't read `.env` back out.
- **Don't log in or deploy for them unasked.** `ntn login` is theirs to run.
  Deploy only when they say so, and say which workspace it will land in first.
- **Keep the checks green.** `npm run check && npm test` should pass after each
  step. When you change a rule, change its test and the sample data with it.
- Read `.agents/INSTRUCTIONS.md` and the `custom-blocks` skill before changing
  code. They are Notion's own guidance and are newer than your training.

## What Daybreak is

A full-window page for Notion: a nature photograph that changes with the time
of day, the time, a greeting, the weather, today's tasks and this week's, menus
that open short lists from other databases, and a glass "reader" that opens a
task or a row without leaving the page.

| Part | Where it lives |
|---|---|
| What the page may read and write | `src/index.ts` |
| Place, and the words in the corner | `blocks/daybreak/src/config.ts` |
| Which tasks belong to today, and the status names | `blocks/daybreak/src/day.ts` |
| The menus along the top | `blocks/daybreak/src/menus.ts` |
| What can be changed in the reader | `blocks/daybreak/src/fields.ts` |
| The photographs | `blocks/daybreak/src/photos.ts`, `src/daybreak-photos.ts` |
| The word of the day | `blocks/daybreak/src/words.ts` |
| Choosing rows and deleting them | `blocks/daybreak/src/Picker.tsx`, `pick.ts`, `pick.css` |
| How much the photograph is darkened behind the words | `blocks/daybreak/src/shade.ts`, `pales.ts` |
| How it looks, and why | `blocks/daybreak/STYLE.md`, `blocks/daybreak/src/index.css` |

## 1. Check what's needed

| Need | Check | If it's missing |
|---|---|---|
| Node 22 or newer | `node --version` | Install it from nodejs.org |
| Notion's `ntn` CLI, 0.23 or newer | `ntn --version` | Follow developers.notion.com/workers |
| Logged in to the right workspace | `ntn whoami` | The person runs `ntn login` |
| Custom blocks switched on | Only shows at deploy | See below |

**Custom blocks are in Notion's private alpha.** A workspace without access
can preview Daybreak locally but can't add it to a page. Say this up front, so
nobody does an afternoon's fitting only to find out at the end. If they don't
have access, the local preview (step 2) still works, and they can ask Notion
for access.

Two more limits worth saying early: page guests can't see custom blocks, and
Notion Sites doesn't show them.

## 2. Preview it as it comes

```bash
npm install
npm run check && npm test
npm run dev
```

Open http://localhost:9873. In the shell's Bindings panel, point each data source
at its "Daybreak sample …" file. Show the person the page before changing
anything, so they know what they are fitting to their workspace.

The shell is read-only: clicking a status or changing a date shows an error
there and only works in a real workspace. It also can't show the status pill's
options. That is the shell, not a fault.

## 3. Make it theirs

Ask:

1. **Where are you?** A town or city is enough. Set `PLACE` in `config.ts`:
   name, latitude and longitude to two decimal places, and the IANA time zone.
   Set `TIME_ZONE` in `src/daybreak-calendar.ts` to the same zone.
2. **Do you want anything in the top-left corner?** A name or a few words go in
   `MARK`. A logo needs drawing as an inline SVG; `config.ts` says how.
3. **What should the line a day be?** It ships as a Mandarin word of the day.
   It can be another language, quotes, or nothing. Edit `words.ts`; to drop it,
   remove where `App.tsx` shows `word`.

The greeting uses the first name on their Notion account. Nothing to set.

## 4. Fit the tasks

This is the step that matters most. Ask which database holds their tasks, then
read its columns and the option names of its status and select columns. Use
whichever you have:

- a Notion connector or MCP server, if the session has one;
- `ntn workers customblocks sample <link to the database>`, which also writes
  real rows into `data/` for the preview (check with them before sampling: it
  copies their task names onto this machine);
- or ask them to paste the column names and options.

The page gives each task six things, by key. Match each to a column of theirs:

| Key | Type | What the page does with it |
|---|---|---|
| `title` | Title | The task's name |
| `progress` | Status | How far along it is. The circle beside a task steps through it |
| `schedule` | Status | When it's meant to happen: the working list, the unsorted pile, everything else |
| `start` | Date | A task on the working list joins Today once this date arrives |
| `deadline` | Date | A task due today or overdue is shown first |
| `area` | Select | A label shown beside the task in the menu and the reader |

Then make the code agree with their database:

1. **Names.** In `src/index.ts`, set each property's `name` to their column
   name. Notion matches by name when the page is added, so this saves them
   mapping by hand. The keys stay as they are.
2. **Option names.** In `day.ts`, the constants under "Tasks" hold the
   original author's option names: `Done`, `Cancelled`, `Blocked`, `This week`,
   `Inbox`, `Completed`. Change each to theirs. `menus.ts` filters the Tasks
   menu on the working-list name too, and `fields.ts` leaves the "finished"
   schedule option out of the reader.
3. **The steps.** `PROGRESS_STEPS` in `day.ts` is the order the circle clicks
   through, and `StatusIcon` in `icons.tsx` draws one icon per step. Set them
   to the options of their progress column, in order. Options that take a task
   off the page (blocked, cancelled) stay out of the steps on purpose.
4. **The rules.** `planDay` in `day.ts` decides what "today" means. Read it to
   them in plain words and ask whether it's how they work. Change it if not.

Their database won't match the original's shape. Common cases:

- **One status column, not two.** Bind `progress` and `schedule` to the same
  column and decide with them what counts as the working list: an option
  ("In progress"), a date ("due within seven days"), or a checkbox. Simplify
  `planDay` to match instead of forcing a second column on them.
- **A Select or a checkbox where the page expects a Status.** Change the
  `type` in `src/index.ts`. Check `plainValue` in `rows.ts` reads that type,
  and that the write in `App.tsx` and `fields.ts` sends that type's shape.
- **No start date, no area, no inbox.** Remove the key from `src/index.ts`,
  `toTasks`, `fields.ts` and the places that show it. A missing feature is
  better than an empty one.

Every key the page declares must be bound when it is added, so don't leave a
key declared that they have no column for.

Update `data/daybreak_tasks.json` to their column and option names, and the
task tests in `test/daybreak.test.mjs` to the new rules, then run the checks.

## 5. Fit the menus

The menus ship as Tasks, Projects, Documents, Meetings and Links. Ask which
databases they'd open most days. It need not be these, and three good ones beat
six.

For each menu they want, in `menus.ts`: the label, which columns make its
note and its reader facts, the sort, and any filter. In `src/index.ts`: a data
source with the same key, its properties named after their columns, a
`page.read` grant, and its place in the `page.archive` grant's list. In
`TopMenus.tsx`, `NOUNS` says what one row is called. A test checks the menus and
data sources agree. Remove the menus they don't want from all three files, and
their sample files from `data/`.

**Ask whether they want to delete from the page.** As it ships, tasks and menu
rows can be chosen and deleted from Daybreak. Deleting moves the page to
Notion's trash, with an Undo, and there is no "are you sure". If they would
rather the page could never delete, remove the `page.archive` grant from
`src/index.ts` and `<Picker />` from `App.tsx`. To keep it for some databases
only, shorten the grant's list and remove `pickable(...)` from the rows of the
rest.

Limits that shape a menu: a filter is one condition or one flat "and" group,
never "or"; a query returns at most 999 rows; and the page can read a row's
properties but not the body of its page.

## 6. Photographs

Daybreak ships with 23 photographs built in, from Unsplash, credited on the
page. They need no account and no key. Ask whether that is enough, or whether
they want a pool that grows by itself.

**To keep it simple (no key):** remove the photo pool. In `src/index.ts`,
delete the `daybreakPhotos` database, the pacer and `daybreakPhotosSync`, the
`photos` data source, and three grants: the `photos` read and the two Unsplash
origins. In `App.tsx`, remove the pool rows and `poolPhoto`, leaving
`photoFor`. Remove the pool tests. Delete `src/daybreak-photos.ts` and
`data/daybreak_photos.json`.

**For a growing pool (needs a free Unsplash key):** once a day the worker asks
Unsplash for a few new photographs for each part of the day and adds them to a
Notion database, which the page draws from.

1. They create a developer account and an app at unsplash.com/developers and
   copy its **Access Key**. A new app is in demo mode, 50 requests an hour,
   which is enough: a run makes about 35.
2. They add a line to `.env` in this folder: `UNSPLASH_ACCESS_KEY=…`. The file
   is kept out of git. Don't ask them to paste the key to you.
3. They need a database for the pool, anywhere in their workspace. With their
   go-ahead, create it, or tell them the columns: Name (title), Photo ID
   (text), Image (URL), Photographer (text), Profile (URL), Part of day
   (select: Dawn, Morning, Afternoon, Evening, Night), Colour (text), Added
   (date), Hide (checkbox) and Chosen (date). Ticking Hide retires a photograph they dislike. Chosen is
   written by the page when someone presses the "another photograph" button, so
   every Daybreak page shows the same one; the page needs permission to update this database.
4. After the first deploy (step 8): `ntn workers env push`, then
   `ntn workers databases attach daybreakPhotos <link to the database>`. If
   the deploy itself asks for the database first, attach and deploy again.

Unsplash's terms are already met in the code: images load from Unsplash's own
links, each use is reported, and the photographer is credited with a link.
Keep those three if you change this part.

## 7. Calendar

The page has a place for the next few events, read from a small Notion
database called "Daybreak calendar" that the worker creates on deploy. Nothing
fills it yet, so the page shows no calendar. Tell them that plainly and offer:

- **Leave it.** Nothing to do. Bind `events` to the "Daybreak calendar"
  database when adding the page.
- **Remove it.** Delete the `daybreakEvents` database, the `events` data
  source and its grant from `src/index.ts`, the agenda from `App.tsx`,
  `calendar.ts`, `src/daybreak-calendar.ts` and their tests.
- **Build the sync.** `src/daybreak-calendar.ts` already holds the tested half
  of a Google Calendar sync: what to ask for and what to keep. The missing
  half is signing in. Read the `auth-guide` and `sync` skills. Notion's own
  Google sign-in for workers isn't enabled on every account, and a deploy that
  declares it is refused where it isn't; the other route is their own Google
  Cloud OAuth client. This is a real piece of work. Agree it before starting.

## 8. Deploy and add the page

Before deploying, run `ntn whoami` and tell them which workspace it will go
to. Deploy when they say so:

```bash
ntn workers deploy --name daybreak
```

The first deploy creates the worker and writes `workers.json`, which is kept
out of git. After that a plain `ntn workers deploy` updates it.

Then add it to a page in Notion. Either type `/daybreak` on an empty page, or:

```bash
ntn workers customblocks make --key daybreak --target <link to the page>
```

If their workspace offers custom pages (a page that is nothing but the block,
at the full height of the window), use that: it is what Daybreak was designed
for. How that is offered has changed during the alpha, so check Notion's
current custom blocks documentation for the way to do it.

In Notion they will then:

1. **Connect each data source** to its database and confirm the columns.
2. **Approve access.** The page lists what it wants to read and change. Each
   person who opens the page approves once. If a later deploy changes the
   grants or the properties, Notion asks again.
3. **Allow the network origins**, which a workspace owner does once:
   `api.open-meteo.com` for the weather, and `images.unsplash.com` and
   `unsplash.com` if they kept the photo pool. Until then the page shows no
   weather and falls back to the built-in photographs. It never shows an error
   for either.

## 9. Check it live

Open the page with them and check what the preview couldn't show:

- The right tasks are under Today and This week.
- Clicking a task's circle changes its status in their database.
- Opening a task and changing its name or a date, then checking the database.
- If they kept deleting: delete a test task, then Undo, and check it came back.
- Each menu opens and lists what they expect.
- The weather shows their place.
- On a phone: the foot of the page clears Notion's own bar.

## What Daybreak can't do

Say these if they come up, so nobody chases them:

- It can't go full screen or change Notion's own bars, on desktop or phone.
- It can't read or write the body of a page, only properties, icon and cover.
- It can't open an external link in the browser; `openLink` in `rows.ts` is
  the one route Notion gives.
- It can't be seen by page guests or on Notion Sites.

## What each outside service needs

| Service | Used for | Needs |
|---|---|---|
| Notion | Everything | Private-alpha access to custom blocks, the `ntn` CLI, `ntn login` |
| Open-Meteo | Weather, sunrise and sunset | No key. Free for non-commercial use. A workspace owner allows the origin |
| Unsplash | The growing photo pool (optional) | A free developer app's Access Key in `.env`, pushed with `ntn workers env push` |
| Google Calendar | The calendar (optional, not built) | An OAuth sign-in; see step 7 |
