import { imageCover, Worker } from "@notionhq/workers"
import * as Builder from "@notionhq/workers/builder"
import * as Schema from "@notionhq/workers/schema"
import { BANDS, pickNew, searchesFor, searchUrl, SEEN_LIMIT, type UnsplashPhoto } from "./daybreak-photos.js"

// The worker runs on Node, but the project doesn't otherwise need Node's types.
declare const process: { env: Record<string, string | undefined> }

const worker = new Worker()
export default worker

// ─── Daybreak ───────────────────────────────────────────────────────────────
//
// A custom page, not a block: a full-window photograph with the time, a
// greeting, the weather and the day's tasks, after the Momentum new-tab page.
// The photograph follows the sun where you are (see blocks/daybreak/src/config.ts),
// and the tasks are read by the rules in blocks/daybreak/src/day.ts.
//
// The property names below are only suggestions. When the page is added in
// Notion, each key is bound to a column of the reader's own database, and
// Notion matches by name where it can. Change the names here to the reader's
// own column names so the binding is automatic. SETUP.md walks through it.
//
// It reads the tasks database and writes to it only what the reader changes
// on the page: a task's status, dates and the two choices in the reader.
worker.customBlock("daybreak", {
  name: "Daybreak",
  description:
    "A calm, full-page start to the day: a photograph that follows the sun, the time, the weather and today's tasks.",
  icon: { type: "emoji", emoji: "🌅" },
  slashCommand: "daybreak",
  path: "./blocks/daybreak",
  command: "npx vite build",
  output: "dist",
  version: 1,
  grants: [
    // Read the tasks, and mark one as done. Never creates.
    { action: "page.read", resource: "data_source:tasks" },
    { action: "page.update", resource: "data_source:tasks" },
    // The menus along the top read only when one is opened.
    { action: "page.read", resource: "data_source:projects" },
    { action: "page.read", resource: "data_source:documents" },
    { action: "page.read", resource: "data_source:meetings" },
    { action: "page.read", resource: "data_source:links" },
    // Deleting a task or a menu's row from the page: Notion's archive, which the page can undo.
    { action: "page.archive", resource: ["data_source:tasks", "data_source:projects", "data_source:documents", "data_source:meetings", "data_source:links"] },
    // The day's calendar, read from the Daybreak calendar database.
    { action: "page.read", resource: "data_source:events" },
    // The photographs: the pool is read from Notion, and each image comes straight from Unsplash.
    { action: "page.read", resource: "data_source:photos" },
    // Stepping to another photograph writes the time to its row, so every Daybreak page shows the same one.
    { action: "page.update", resource: "data_source:photos" },
    { action: "network.fetch", resource: "https://images.unsplash.com" },
    // The credit links to the photographer on Unsplash, as its terms ask.
    { action: "network.fetch", resource: "https://unsplash.com" },
    // The viewer's first name, for the greeting.
    { action: "user.read", resource: "current_user" },
    // The weather. Must match WEATHER_ORIGIN in blocks/daybreak/src/weather.ts.
    { action: "network.fetch", resource: "https://api.open-meteo.com" },
  ],
  dataSources: {
    tasks: {
      name: "Tasks",
      description: "Your tasks database. Only open tasks are read.",
      icon: { type: "emoji", emoji: "✅" },
      properties: {
        title: { name: "Task Name", description: "The task.", type: "title" },
        progress: {
          name: "Progress",
          description: "Not started, In progress, Done and so on. Ticking a task on the page sets this to Done.",
          type: "status",
        },
        schedule: {
          name: "Schedule Status",
          description: "Inbox, This week, Later. This week is the list the page shows.",
          type: "status",
        },
        start: {
          name: "Start date",
          description: "When the task is planned to start. A This week task whose start date has arrived belongs to today.",
          type: "date",
        },
        deadline: {
          name: "Hard deadline",
          description: "A date someone else is holding. A task due today or overdue is shown first.",
          type: "date",
        },
        area: { name: "Area", description: "Client, Sales, Marketing and so on. Shown in the Tasks menu.", type: "select" },
      },
    },
    // The rest feed the menus along the top. Keys must match blocks/daybreak/src/menus.ts.
    projects: {
      name: "Projects",
      description: "Open projects, soonest deadline first.",
      icon: { type: "emoji", emoji: "📁" },
      properties: {
        title: { name: "Project name", description: "The project.", type: "title" },
        progress: { name: "Progress", description: "Done and Cancelled projects are left out.", type: "status" },
        deadline: { name: "Hard deadline", description: "Orders the list and is shown beside the name.", type: "date" },
      },
    },
    documents: {
      name: "Documents",
      description: "The newest documents.",
      icon: { type: "emoji", emoji: "📄" },
      properties: {
        title: { name: "Name", description: "The document.", type: "title" },
        kind: { name: "Document Type", description: "Shown beside the name.", type: "select" },
        created: { name: "Created time", description: "Orders the list, newest first.", type: "created_time" },
      },
    },
    meetings: {
      name: "Meetings",
      description: "Meetings, latest date first.",
      icon: { type: "emoji", emoji: "🗓️" },
      properties: {
        title: { name: "Page", description: "The meeting.", type: "title" },
        date: { name: "Date", description: "Orders the list and is shown beside the name.", type: "date" },
      },
    },
    photos: {
      name: "Daybreak photos",
      description: "The pool of photographs, filled daily from Unsplash by the daybreakPhotosSync worker sync.",
      icon: { type: "emoji", emoji: "🏞️" },
      properties: {
        title: { name: "Name", description: "What the photograph shows.", type: "title" },
        image: { name: "Image", description: "The Unsplash image link the page loads.", type: "url" },
        author: { name: "Photographer", description: "Credited on the page.", type: "rich_text" },
        profile: { name: "Profile", description: "The photographer's Unsplash profile, linked from the credit.", type: "url" },
        band: { name: "Part of day", description: "Dawn, Morning, Afternoon, Evening or Night.", type: "select" },
        colour: { name: "Colour", description: "The photo's dominant colour. Tints the corner mark.", type: "rich_text" },
        hide: { name: "Hide", description: "Ticked photographs are never shown.", type: "checkbox" },
        chosen: { name: "Chosen", description: "When this photograph was last picked with the \"another photograph\" button. The one picked most recently today is shown on every Daybreak page.", type: "date" },
      },
    },
    events: {
      name: "Daybreak calendar",
      description: "The next few days of your calendar. Empty until something fills it: see SETUP.md.",
      icon: { type: "emoji", emoji: "📅" },
      properties: {
        title: { name: "Name", description: "The event.", type: "title" },
        starts: { name: "Starts", description: "When it starts: an instant for a timed event, a day for an all-day one.", type: "rich_text" },
        ends: { name: "Ends", description: "When it ends, in the same form as Starts.", type: "rich_text" },
        allDay: { name: "All day", description: "Ticked for events without a time.", type: "checkbox" },
        location: { name: "Location", description: "Where it is, if the event says.", type: "rich_text" },
        link: { name: "Link", description: "The event in Google Calendar.", type: "url" },
        call: { name: "Call", description: "The video call link, if there is one.", type: "url" },
      },
    },
    links: {
      name: "Links",
      description: "Saved links, in name order. Clicking one opens its URL.",
      icon: { type: "emoji", emoji: "🔗" },
      properties: {
        title: { name: "Name", description: "What the link is.", type: "title" },
        url: { name: "URL", description: "Where it goes.", type: "url" },
        kind: { name: "Select", description: "The kind of link, shown beside the name.", type: "select" },
      },
    },
  },
})

// ─── Daybreak photos ────────────────────────────────────────────────────────
//
// Once a day, adds new nature photographs from Unsplash to the "Daybreak
// photos" database, a handful for each part of the day. The Daybreak page
// draws from that database, so the photographs never run out and can't be
// predicted. Remove one you dislike by ticking Hide on its row.
//
// The database already exists in Notion (type "attached"); bind it with
// `ntn workers databases attach daybreakPhotos <database>`. The Unsplash key
// is the worker's UNSPLASH_ACCESS_KEY environment variable and never reaches
// the page. See src/daybreak-photos.ts for what Unsplash's terms require.
const daybreakPhotos = worker.database("daybreakPhotos", {
  type: "attached",
  initialTitle: "Daybreak photos",
  primaryKeyProperty: "Photo ID",
  schema: {
    properties: {
      Name: Schema.title(),
      "Photo ID": Schema.richText(),
      Image: Schema.url(),
      Photographer: Schema.richText(),
      Profile: Schema.url(),
      "Part of day": Schema.select(BANDS.map((name) => ({ name }))),
      Colour: Schema.richText(),
      Added: Schema.date(),
      // "Hide" is deliberately not declared here. Columns the worker declares are
      // read-only in Notion; Hide is the reader's own column, so they can tick it.
    },
  },
})

// Unsplash's free tier allows 50 requests an hour. A run makes at most 35, once a day,
// so the pacer only spaces them out; it is not what keeps the run under the limit.
const unsplashPacer = worker.pacer("unsplash", { allowedRequests: 1, intervalMs: 1500 })

type DaybreakPhotoState = { seen: string[]; runs?: number }

/** Unsplash says how many requests are left this hour. Stop while there is still one in hand. */
const spent = (response: Response) => response.status === 403 || response.status === 429 || Number(response.headers.get("x-ratelimit-remaining") ?? "50") < 1

worker.sync("daybreakPhotosSync", {
  database: daybreakPhotos,
  // Only ever adds rows. A row is never sent twice, so a ticked Hide is never undone.
  mode: "incremental",
  schedule: "1d",
  execute: async (state: DaybreakPhotoState | undefined) => {
    const key = process.env.UNSPLASH_ACCESS_KEY
    if (!key) throw new Error("UNSPLASH_ACCESS_KEY is not set for this worker.")
    const headers = { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" }
    const seen = new Set(state?.seen ?? [])
    const today = new Date().toISOString().slice(0, 10)
    const runs = state?.runs ?? 0
    const changes = []
    // If Unsplash's hourly limit runs out part-way, the run keeps what it has and stops.
    let limited = false

    for (const search of searchesFor(runs)) {
      if (limited) break
      await unsplashPacer.wait()
      const response = await fetch(searchUrl(search), { headers })
      if (!response.ok) {
        if (spent(response)) break
        throw new Error(`Unsplash search failed with ${response.status}.`)
      }
      limited = spent(response)
      const body = (await response.json()) as { results?: UnsplashPhoto[] }

      for (const row of pickNew(body.results ?? [], search.band, seen)) {
        if (limited) break
        // Unsplash asks to be told when a photo is put to use. No report, no row.
        await unsplashPacer.wait()
        const reported = await fetch(`https://api.unsplash.com/photos/${encodeURIComponent(row.id)}/download`, { headers })
        limited = spent(reported)
        if (!reported.ok) continue
        seen.add(row.id)
        changes.push({
          type: "upsert" as const,
          key: row.id,
          cover: imageCover(row.preview),
          properties: {
            Name: Builder.title(row.name),
            "Photo ID": Builder.richText(row.id),
            Image: Builder.url(row.image),
            Photographer: Builder.richText(row.photographer),
            Profile: Builder.url(row.profile),
            "Part of day": Builder.select(row.band),
            Colour: Builder.richText(row.colour),
            Added: Builder.date(today),
          },
        })
      }
    }

    return { changes, hasMore: false, nextState: { seen: [...seen].slice(-SEEN_LIMIT), runs: runs + 1 } }
  },
})

// ─── Daybreak calendar ──────────────────────────────────────────────────────
//
// A block can't reach a calendar, so the Daybreak page reads the next few days
// of the reader's calendar from this small Notion database. Only names, times,
// places and links are kept; src/daybreak-calendar.ts decides what is kept.
//
// Nothing fills it yet. src/daybreak-calendar.ts holds the tested half of a
// Google Calendar sync (what to ask for and what to keep); the missing half is
// the sign-in. Notion's own Google sign-in for workers (worker.oauth with
// provider "google") is not enabled on every account, and a deploy that
// declares it is refused where it isn't. Until a sync is added the database
// stays empty and the page simply shows no calendar. SETUP.md has the options.
worker.database("daybreakEvents", {
  type: "managed",
  initialTitle: "Daybreak calendar",
  primaryKeyProperty: "Event ID",
  schema: {
    properties: {
      Name: Schema.title(),
      "Event ID": Schema.richText(),
      // For reading in Notion. The page reads Starts and Ends, which carry no time zone to misread.
      When: Schema.date(),
      Starts: Schema.richText(),
      Ends: Schema.richText(),
      "All day": Schema.checkbox(),
      Location: Schema.richText(),
      Link: Schema.url(),
      Call: Schema.url(),
    },
  },
})
