# Gallery

A Notion custom block that shows a database of photos on a page, as a masonry
wall or a slideshow. Click a photo to see it large, then flick through with the
arrow keys.

- **Masonry or slideshow.** The wall fits its columns to the width of the page.
  Switch layout from the settings menu.
- **Open a photo large.** Left and right step through the photos.
- **Show only some photos.** Choose tags in the settings menu and the gallery
  shows just those. Newest photos come first.
- **Quiet captions.** Name, date and description sit in each photo's corner.
- **Read only for your photos.** The block never changes or archives a photo.
  It only writes its own settings, one row per gallery block.

## The databases it uses

When you insert the block, Notion asks you to bind it to two databases. Name the
properties the same and they match automatically.

**Photos**

| Property | Type | What it's for |
|---|---|---|
| Name | Title | The photo's title, shown in its corner |
| Photo | Files & media | The image. A row with several images shows each of them |
| Tags | Multi-select | Lets a gallery show only some photos |
| Date | Date | When it was taken; newest first |
| Description | Text | A line or two, shown when the photo is opened large |

**Galleries**

| Property | Type | What it's for |
|---|---|---|
| Name | Title | A label for the row |
| Settings | Text | Set by the block: layout and chosen tags. Don't edit |
| Block ID | Text | Set by the block to link the row to its gallery. Don't edit |

## Install and preview

```bash
npm install
npm run dev
```

Open http://localhost:9873. The dev shell previews the block against the files
in `data/`. They are empty databases with the right columns, so add a few rows
with image links to see a wall. Saving settings can only be tried in a real
workspace.

```bash
npm run check && npm test
```

## Deploy

```bash
ntn login
ntn workers deploy --name gallery
```

The first deploy creates the worker in the workspace `ntn` is logged into and
records it in `workers.json` (kept out of git). After that, `ntn workers deploy`
updates the same worker. Then type `/gallery` on any page.

## How it's built

- `src/index.ts` declares the block, its permissions and the two databases.
- `blocks/gallery/src/` is the React app Notion embeds: `App.tsx` (data and
  settings), `Masonry.tsx`, `Slideshow.tsx`, `Lightbox.tsx`, `SettingsMenu.tsx`,
  `PhotoImage.tsx`, and `gallery.ts` (turning rows into photos and reading and
  writing settings).
- The dev shell and the deployed block can't load fonts or scripts from the
  network, so Inter is bundled with the block.

Made by [Thread & Stack](https://threadandstack.com).
