import { Worker } from "@notionhq/workers"

const worker = new Worker()
export default worker

// ─── Gallery ────────────────────────────────────────────────────────────────
//
// A photo gallery from a database with a Files & media property: a masonry
// wall that fits its columns to the page width, or a slideshow. Clicking a
// photo opens it large; left and right flick through. Name, date and
// description sit quietly in each photo's bottom-right corner.
//
// Photos come from the Photos database and are only read. Each gallery's
// layout and choice of tags is a row of the Galleries database, matched by
// Block ID.
worker.customBlock("gallery", {
  name: "Gallery",
  description:
    "A photo gallery from a database: a masonry wall or a slideshow. Click a photo to see it large and flick through with the arrow keys.",
  icon: { type: "emoji", emoji: "🖼️" },
  slashCommand: "gallery",
  path: "./blocks/gallery",
  command: "npx vite build",
  output: "dist",
  version: 1,
  // Read the photos; read, create and update this gallery's settings row. Never archives.
  grants: [
    { action: "page.read", resource: "data_source:photos" },
    { action: "page.read", resource: "data_source:galleries" },
    { action: "page.insert", resource: "data_source:galleries" },
    { action: "page.update", resource: "data_source:galleries" },
  ],
  dataSources: {
    photos: {
      name: "Photos",
      description: "One row per photo. The image goes in Photo; Name, Date and Description show on it.",
      icon: { type: "emoji", emoji: "🖼️" },
      properties: {
        name: {
          name: "Name",
          description: "The photo's title, shown in its corner.",
          type: "title",
        },
        photo: {
          name: "Photo",
          description: "The image, uploaded to Notion. A row with several images shows each of them.",
          type: "files",
        },
        tags: {
          name: "Tags",
          description: "Lets a gallery show only some photos: choose tags in the gallery's settings.",
          type: "multi_select",
        },
        date: {
          name: "Date",
          description: "When the photo was taken. Newest photos come first; shown in the corner.",
          type: "date",
        },
        description: {
          name: "Description",
          description: "A line or two about the photo, shown when it's opened large.",
          type: "rich_text",
        },
      },
    },
    galleries: {
      name: "Galleries",
      description: "One row per Gallery block, made by the block: its layout and which photos it shows.",
      icon: { type: "emoji", emoji: "🗂️" },
      properties: {
        name: {
          name: "Name",
          description: "A label for the row.",
          type: "title",
        },
        settings: {
          name: "Settings",
          description: "Set by the block: layout and chosen tags. Don't edit.",
          type: "rich_text",
        },
        block: {
          name: "Block ID",
          description: "Set by the block to link the row to its gallery. Don't edit.",
          type: "rich_text",
        },
      },
    },
  },
})
