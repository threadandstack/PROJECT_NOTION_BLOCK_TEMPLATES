# Tilting callout

A Notion custom block: a callout, with an icon, text and colour, that leans
towards the pointer when you hover over it. A soft glare follows the cursor to
sell the angle.

- **Edit in place.** Click the text and type, as in Notion. Select text to bring
  up a small toolbar for bold, italic, underline, strikethrough, code, links and
  colour. The usual shortcuts work too.
- **Pick an icon and a colour** from the menus on the callout. The colour can
  tint the text or fill the whole callout, as in Notion's own callouts.
- **Gentle by design.** The tilt is small (at most 8° across and 6° up and
  down) and stops for anyone who has asked their system for reduced motion.
- **Nothing is written until you save.** An untouched block never writes to
  Notion.

## The database it uses

Custom blocks have no storage of their own, so each callout is a row in a
Callouts database, matched to its block by Block ID. One database can hold every
tilting callout in the workspace. When you insert the block, Notion asks you to
bind it to a database with these properties. Name them the same and they match
automatically.

| Property | Type | What it's for |
|---|---|---|
| Text | Title | The callout's words, as plain text |
| Formatted text | Text | Set by the block: the text with its formatting. Don't edit |
| Icon | Text | A single emoji beside the text; empty for none |
| Colour | Text | A Notion colour such as `gray_background`, `blue_background` or `red` |
| Block ID | Text | Set by the block to link the row to its callout. Don't edit |

## Install and preview

```bash
npm install
npm run dev
```

Open http://localhost:9873. The dev shell previews the block against
`data/worker_callouts.json`, an empty database with the right columns. Saving
can only be tried in a real workspace.

```bash
npm run check && npm test
```

## Deploy

```bash
ntn login
ntn workers deploy --name tilting-callout
```

The first deploy creates the worker in the workspace `ntn` is logged into and
records it in `workers.json` (kept out of git). After that, `ntn workers deploy`
updates the same worker. Then type `/tilting-callout` on any page.

## How it's built

- `src/index.ts` declares the block, its permissions and the database.
- `blocks/tilting-callout/src/` is the React app Notion embeds: `App.tsx` (data
  and saving), `TiltSurface.tsx` and `tilt.ts` (the lean and the glare),
  `callout.ts` (colours, icons and turning rows into a callout), and an in-place
  text editor (`InlineText.tsx`, `FormatToolbar.tsx`, `editorDom.ts`), with
  `IconMenu.tsx` and `ColourGrid.tsx` for the pickers.
- The bridge drops title formatting in both directions, so the formatted text
  travels as JSON in its own column.
- `<form>` elements don't work in the sandbox, and nothing can load from the
  network, so Inter is bundled with the block.

Made by [Thread & Stack](https://threadandstack.com).
