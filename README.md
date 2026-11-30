# timeline-chart

A small, client-only web app to build [Mermaid timeline](https://mermaid.js.org/syntax/timeline.html) diagrams for
software delivery – sprints, Program Increments (PIs), release trains and milestones – without writing Mermaid by hand.
Diagrams are rendered with [Pele](https://pele.run), a fast, lightweight Mermaid renderer.

- **Form-based editor**: sections (PI, quarter…) → periods (sprint, month…) → items (stories, releases…)
- **Drag & drop** with the ⠿ handle (mouse and touch): move Gantt tasks and timeline periods to another section,
  timeline items to another period. Without a mouse, ↑/↓ at the edge of a section moves an entry into the
  neighbouring section; <kbd>Esc</kbd> cancels a drag.
- **Live preview** rendered by Pele, horizontal (`LR`) or vertical (`TD`), with colour presets; the title can be
  centred (Pele default) or aligned left (applied to preview and PNG/SVG export)
- **Text size** (100 %, 125 %, 150 %): bigger text for documents and slides. Pele lays the chart out with the bigger
  text (bars, rows and axis grow with it), legend and notes are scaled along. Tip for a chart in a Word document:
  a fixed Gantt width of about 650–800 px plus 125–150 % keeps the text readable at text-column width. Kept as a YAML
  comment `# timeline-builder text-size: 125` in the frontmatter (the Pele playground shows 100 %).
- **Responsive diagrams**: the preview re-lays out to the available width; on narrow screens a wide horizontal
  timeline switches to vertical automatically (toggle "Responsive"). Pinch/scroll zoom is built in.
- **Resizable editor** (desktop): drag the divider between editor and preview (or focus it and use ←/→, Shift for
  bigger steps) to make the editor wider while editing and narrower to look at the chart; double-click resets it.
  The width is remembered.
- **Two chart types**: *Timeline* (periods with items) and *Gantt* (bars that span several sprints)
- **Sprint / PI generator**: start date, sprint length, sprints per PI, optional IP iteration, date labels
- **Milestones & deadlines**: every item/period has a type (🏁 milestone, ⏰ deadline, 🚀 release, ⚠️ risk, ✅ done)
- **Export**: download PNG or SVG (optionally transparent), copy the Mermaid code. The PNG size is picked next to
  the PNG button: pixel density (1×–4×, default 2×) or a width in pixels (1280, 1920, 2560, 3840 or any other);
  very large images are reduced to what browsers can draw (16.7 megapixels)
- **Restore from an exported file**: PNG and SVG exports carry the complete app state (PNG `iTXt` chunk, SVG
  `<metadata>`). *Import → Open file…* or dropping the file on the page restores the diagram exactly as it was –
  durations, sprints, colours, notes and all settings (undo goes back). `.mmd` files are read as Mermaid code.
- **Pele playground**: the *Pele CSS* tab next to the Mermaid code gives CSS for the playground's CSS tab
  ([pele.run](https://pele.run)) – a complete `.pele { --pele-… }` theme and, for Gantt charts, the colours of PIs,
  sprints, sections, statuses and row stripes (by the task ids in the Mermaid code). Paste the Mermaid code and the
  CSS there and the diagram looks like in this app; only the "…" shortening of long labels is not possible in CSS.
- **Import** existing Mermaid timeline code, **share links** (the whole timeline is stored in the URL), autosave in the browser, undo/redo
- Works on desktop and mobile (on phones the app switches to Edit / Preview / Code tabs)

No build step and no dependencies: plain HTML, CSS and ES modules. Pele (core + the timeline diagram only) is loaded
from jsDelivr. Exports are rendered separately at natural size, so a PNG saved on a phone is not squeezed.

## Gantt mode

For work that spans several sprints. Switch with **Timeline | Gantt** at the top of the editor; each mode keeps its own
data.

- **No date juggling**: you give at most one date – when the plan starts (defaults to next Monday). Every bar has a
  **duration** (*sprints*, *weeks* or *working days*) and starts **after the previous bar** of its section. Optionally a
  bar starts at the plan start, at a sprint, **after another task** (dependency) or on an exact date, or runs *until* a
  sprint/date. The editor shows the computed dates under each bar.
- **PIs & sprints**: *Generate…* creates them from settings (sprint length, number of sprints, sprints per PI, IP
  iteration, sprint numbers continuing or **starting again at 1 in every PI**). Afterwards every PI and sprint is
  editable in the *PIs & sprints* list: rename, change a sprint's length in weeks, add, delete, reorder (a sprint moved
  past the edge of a PI moves into the neighbouring PI). A PI without a name holds sprints that belong to no PI.
  Sprint dates follow from the plan start and the sprint lengths.
- The chart shows a **PI row** and a **Sprint row** with all sprints side by side (no "staircase").
- **Order** of the entries:
  - *Compact* (`displayMode: compact`): entries that don't overlap share a row – few rows, but within a section the
    rows are sorted by start date.
  - *In my order*: one row per entry, exactly in the editor's order (keep related tasks together). Mermaid's normal
    layout is used and the app collapses the PI and sprint rows into one row each afterwards (`js/gantt-collapse.js`);
    the Pele playground cannot do that, so there sprints get one row each.
- **Sections** (teams, epics, workstreams) contain **bars**, **milestones** ◆ and **deadlines** (vertical line).
  Milestones close to each other get their own rows: in the code a milestone is written as a range as wide as its
  label, centred on its date (Pele draws the diamond in the middle), so the compact layout sees them overlap.
  A deadline label can span several lines: write `<br>` in its name (`Report<br>draft to client`). The code keeps the
  `<br>` (standard Mermaid); the app splits the label after rendering and moves labels below it down where needed.
- **Notes** (📝): keep names short and put details in a note. Every entry shows a **tooltip** on hover (name, dates,
  note, link) in the preview and in exported SVGs. With *Notes below chart* entries get a number (¹) and the notes are
  listed under the chart – visible in PNGs and prints too. URLs in notes become links.
- **Legend** (toggle *Legend*): a row below the time axis, right-aligned, with only what occurs in the chart –
  statuses (if not all planned), milestones, deadlines, links, notes. Section colours are explained by the section
  names. Not available in the Pele playground (CSS cannot add elements). Under *Legend texts* each entry can get its
  own text (e.g. German labels); empty fields use the default.
- **Links** (🔗): an entry becomes clickable (Mermaid `click <id> href "…"`, so it works in other Mermaid tools too) and
  is marked with ↗; links open in a new tab. Notes are kept in the code as a `%% notes …` comment.
- **Status**: planned, in progress (outlined), done (faded), critical (red).
- **Look** of a bar: solid, *hatched* (e.g. an independent work package) or *dashed* (an option). Mermaid has no
  such styles, so they are kept as a `%% task-looks {…}` comment; the Pele playground CSS approximates hatching.
- **End dates** (*Dates* next to the plan start): a dot at the end of a bar with its end date after it, and the date
  next to a milestone – on *all entries* or only on *chosen entries*; the 📅 button of an entry hides (or shows) its
  date. Format `31.03.2027` or `2027-03-31`. The chart grows on the right to fit them. Kept as `%% end-dates …` and
  `%% end-date-tasks {…}` comments. See the examples *Gantt: EBP project* and *Gantt: EBP offer (steps)* (the steps
  of an offer as "sprints" of different lengths with the prefix *Schritt*, the positions of the effort estimate as
  sections).
- **Time axis** (*Axis* next to the plan start): presets *05 Jan* (one tick per sprint), *by month 01.2027* (a grid
  line per month) and *05.01.2027*, or *Custom…*: any label format (Mermaid `axisFormat`, strftime: `%d` day, `%m`
  month, `%Y` year, `%b` Jan, `%V` week number, e.g. `KW %V`) and a tick interval in days, weeks or months (or
  automatic: one per sprint). Both are standard Mermaid (`axisFormat`, `tickInterval`) and come back on import.
  Month and weekday names in **English or German** (*Deutsch*: Mär, Mai, Okt, Dez …; Pele only writes English, the
  app translates the labels in the preview and in exports; kept as `%% axis-language de`).
- Change a duration or the plan start and everything that follows moves with it.
- **Row stripes**: the alternating row colours are configurable next to the plan start – *Standard* (grey / none),
  *Subtle grey* (grey / a lighter grey mixed from the theme), *No stripes*, or two custom colours.
- **Width**: the chart width grows with the plan (about 40px per week, 1000–4000px, Mermaid `useWidth`). On desktop
  the preview shows it at full width and scrolls horizontally; **⤢ Wide** hides the editor so the chart can use the
  whole window. PNG/SVG exports have the same width as the preview (so the wide view gives a wide export). On phones
  it scales down (zoom for details) and exports use the chart's own width.
  The **Width** slider (plan card, two handles, 300–8000px) sets your own range instead of 1000–4000: the chart grows
  with the plan but stays within it, and the desktop preview widens it only up to the maximum. Both handles on the
  same value = fixed width (preview and export alike), e.g. for a slide; **Auto** goes back to the automatic range.
  Kept as `%% chart-width <min> <max>` (`auto` for a bound left automatic).
- **Colours**: PIs are black and sprints grey (in dark themes: light), so colour is left to the sections. Each section
  (e.g. a category of work) has its own colour: automatic (never red, which means *critical*) or chosen with the
  colour dot in the section header.

The generated Mermaid code is a standard `gantt` chart with concrete dates, so it renders the same everywhere. The
settings and the edited PIs/sprints are stored as `%% sprint-calendar …` / `%% sprint-plan …` comments: importing the
code restores them and the sprint references, but durations
and "after" rules come back as fixed sprints/dates. Share links and the browser autosave keep the full plan.

## Run locally

```sh
npm start          # python3 -m http.server 8000, then open http://localhost:8000
npm test           # unit tests (Node ≥ 20, no install needed)
```

Any static file server works; ES modules just need to be served over HTTP rather than opened as `file://`.

## Keyboard

| Key | In an item / period |
| --- | --- |
| <kbd>Enter</kbd> | add the next item |
| <kbd>Shift</kbd>+<kbd>Enter</kbd> | line break (written as `<br>`) |
| <kbd>Backspace</kbd> on an empty item | delete it |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Z</kbd>, +<kbd>Shift</kbd> | undo / redo |

## Supported Mermaid timeline syntax

```
---
config:
  theme: forest            # default | neutral | dark | forest | base (app-only themes: see below)
  timeline:
    disableMulticolor: true
---
timeline TD                # or "timeline" / "timeline LR"
  title My timeline
  accTitle: Accessible title
  accDescr: Accessible description
  2024 : Period without a section
  section PI 1 <br> 5 Jan – 13 Mar
    Sprint 1 : Item A : Item B
             : Item C      # continuation line adds more items to Sprint 1
```

Characters that would break the grammar are escaped automatically (`#` → `#35;`, `: ` → `#58;`).

Themes: Pele styles diagrams with CSS variables, so the theme menu applies colour presets (`js/themes.js`) to the
preview and bakes them into SVG/PNG exports. On SVG export every `var(...)` is replaced by its concrete colour and the
background is a real rectangle (`js/svg-vars.js`), so the file looks the same in programs without CSS-variable support
(Inkscape, Illustrator, PowerPoint, …). The matching Mermaid theme name is written into the code's frontmatter so the
diagram looks similar in other Mermaid tools. App-only themes such as **EBP** (EBP red, light red for work packages,
blue-grey for client approvals, critical items in EBP red, square bars) write the closest Mermaid theme plus a YAML comment
(`# timeline-builder theme: ebp`) that the importer reads back.

Mermaid has no native milestone/deadline concept in timelines, so item types are stored as an emoji prefix
(e.g. `🏁 Go-live`). That keeps them visible in the chart and lets them survive copy & import.

## Project structure

```
index.html          markup, dialogs
css/style.css       layout (desktop two-column, phone tabs), light/dark
js/model.js         data model, item types, Mermaid serialisation   ← start here to extend the syntax
js/parser.js        Mermaid code → model (import)
js/generator.js     sprint / PI calendar and timeline generator
js/gantt.js         Gantt model, Mermaid serialisation and import
js/gantt-editor.js  Gantt editor UI
js/gantt-style.js   colours Gantt bars like the timeline, shortens overflowing labels
js/examples.js      built-in examples (add your own)
js/themes.js        Pele colour presets (CSS variables)
js/export.js        SVG / PNG download, clipboard
js/svg-vars.js      resolves CSS variables to concrete colours for SVG export
js/pele-css.js      CSS for the Pele playground (theme + Gantt colours)
js/drag.js          drag & drop between lists (pointer events: mouse and touch)
js/svg-title.js     left-aligned diagram title
js/gantt-notes.js   tooltips, numbered notes below the chart, link markers
js/gantt-collapse.js "In my order" layout: PI and sprint rows collapsed into one row each
js/embed.js         app state embedded in PNG (iTXt) / SVG (<metadata>) exports, read back on import
js/gantt-legend.js  legend below the gantt chart (only elements that occur)
js/storage.js       localStorage autosave, share-link encoding
js/app.js           UI wiring
test/               node:test unit tests
```

Typical extensions:

- **New item type** – add an entry to `KINDS` in `js/model.js`.
- **New colour theme** – add a preset to `PRESETS` in `js/themes.js` and its id to `THEMES` in `js/model.js`.
- **New example / template** – add a string to `EXAMPLES` in `js/examples.js`.
- **New diagram option** – add a field in `emptyTimeline()` / `normalize()`, write it in `toMermaid()`, read it in
  `parseMermaid()`, and add a control in `index.html` + `bindSettings()`.

## Deployment

`.github/workflows/deploy.yml` runs the tests on every push and pull request and deploys the static files to
**GitHub Pages** on pushes to `main`.

One-time setup: *Settings → Pages → Build and deployment → Source: **GitHub Actions***.
