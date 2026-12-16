# Daybreak

A calm, full-page start to the day, inside Notion. A nature photograph that
follows the sun where you are, with the time, the weather and the few tasks
that belong to today.

- **A photograph for the time of day.** Dawn, morning, afternoon, evening and
  night each have their own, and the changeover follows your real sunrise and
  sunset, so a winter evening starts mid-afternoon.
- **Today, then this week.** Tasks come from your own tasks database. Click a
  task's circle to move it on a step.
- **A reader.** Click a task, or a row in a menu, and it opens in a pane of
  glass over the photograph. A task's name, status, dates and labels can be
  changed there.
- **Menus.** Short lists from the other databases you work from, along the
  top.
- **Tidying up.** Draw a box over rows, or Ctrl/Cmd and Shift click, then press
  Delete. On a phone, press and hold. Deleted rows go to Notion's trash, and
  Ctrl/Cmd Z or Undo brings them back.
- **Words you can read.** The page looks at each photograph and darkens it only
  where it is bright behind the words.
- **Weather**, from Open-Meteo, with the one thing worth knowing before you go
  out.
- **A line a day.** A word of the day, or whatever you'd like to see each
  morning.

It works on a phone as well as a desktop.

## Before you start

- **Custom blocks are in Notion's private alpha.** Your workspace needs the
  feature turned on before Daybreak can be added to a page. Without it you can
  still preview Daybreak on your own machine.
- You'll need Node 22 or newer and Notion's `ntn` CLI (version 0.23 or newer).
- An AI coding agent, such as Claude Code. Daybreak has to be fitted to your
  workspace, and the fitting is written for an agent to do with you.

## Set it up

Daybreak was built around one person's Notion workspace, and yours is
different: your tasks database has its own columns and its own status names.
So there is no fixed schema to copy. Instead, open this folder in your agent
and say:

> Read SETUP.md and set Daybreak up for my Notion workspace.

It will ask where you are, which databases you use for tasks, meetings and so
on, and whether you want the optional extras. It then fits the page to what
you already have, shows you a preview, and deploys when you say so.

[SETUP.md](SETUP.md) is the whole process, if you'd like to read it or do it
by hand.

### What needs an account

| Part | Needs |
|---|---|
| The page, tasks and menus | Notion only |
| Weather | Nothing. Open-Meteo is free for non-commercial use and has no key |
| The 23 built-in photographs | Nothing |
| A photo pool that grows daily (optional) | A free Unsplash developer key |
| Calendar (optional) | Not built yet: the page has the space, and SETUP.md has the options |

## Just to look

```bash
npm install
npm run dev
```

Open http://localhost:9873 and, in the Bindings panel, point each data source at
its "Daybreak sample …" file. The preview is read-only: changing a task only
works in a real workspace.

```bash
npm run check && npm test
```

## How it's built

- `src/index.ts` declares the page: what it may read and change, and the
  optional photo sync.
- `blocks/daybreak/src/` is the React app Notion embeds. `config.ts` holds
  your place; `day.ts` holds the rules for what belongs to today, kept free of
  React so they can be tested; `App.tsx` puts the page together.
- `blocks/daybreak/STYLE.md` describes the look: text on a photograph, three
  weights of glass, pills as the one control, and motion that glides.

The built-in photographs are from Unsplash, by way of the Lorem Picsum
catalogue, and each is credited on the page.

Made by [Thread & Stack](https://threadandstack.com).
