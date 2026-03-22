# ⚡ TaskForge — Team Task Management System

> A production-grade, zero-dependency task management app built with plain HTML, CSS, and JavaScript.

---

## 📁 Project Structure

```
taskforge/
│
├── index.html              # Main entry point — app shell & HTML structure
│
├── css/
│   ├── reset.css           # Browser normalisation & scrollbar styles
│   ├── variables.css       # Design tokens — colours, spacing, radii, shadows
│   ├── layout.css          # Header, sidebar, main shell, page header
│   ├── components.css      # Buttons, chips, forms, toasts, member list, progress
│   ├── kanban.css          # Kanban board, columns, task cards
│   ├── modal.css           # Task create/edit modal overlay
│   └── animations.css      # Keyframes, staggered card reveals, skeleton shimmer
│
└── js/
    ├── data.js             # Seed data — team members, default tasks, constants
    ├── store.js            # State management — CRUD, localStorage persistence, queries
    ├── drag.js             # Drag-and-drop module for Kanban columns
    ├── ui.js               # All rendering — board, list, sidebar, modal, detail panel, toasts
    └── app.js              # Bootstrap, keyboard shortcuts, global event listeners
```

---

## ✨ Features

### Core Task Management
| Feature | Details |
|---|---|
| **Create Tasks** | Title, description, assignee, status, priority, tag, due date, time estimate |
| **Edit Tasks** | Full edit via modal — all fields editable |
| **Delete Tasks** | One-click delete with toast confirmation |
| **View Detail** | Slide-in detail panel with full task info and quick actions |
| **Cycle Status** | Quickly move a task through To Do → In Progress → Done |
| **Clear Done** | Bulk-remove all completed tasks |

### Kanban Board
| Feature | Details |
|---|---|
| **3 Columns** | To Do / In Progress / Done |
| **Drag & Drop** | Move cards between columns by dragging |
| **Priority Stripe** | Coloured left border — 🔴 High / 🟠 Medium / 🟢 Low |
| **Overdue Indicator** | Due date turns red with ⚠ if past today |
| **Done Dimming** | Completed cards are visually de-emphasised |
| **Add Inline** | "+ Add task" button at the bottom of each column |

### List View
| Feature | Details |
|---|---|
| **Table Layout** | Compact table showing all task data at a glance |
| **Toggle** | Switch between Board and List view via the ⊞ / ☰ button |
| **Truncated Desc** | Description shown as a subtle sub-row, truncated |

### Filtering & Search
| Feature | Details |
|---|---|
| **Sidebar Filters** | Filter by status (All / To Do / In Progress / Done) or priority |
| **Tag Filters** | Filter by tag: Dev / Design / QA / Bug / Feature |
| **Priority Chips** | Quick-filter bar above the board |
| **Live Search** | Real-time global search across title, description, assignee, tag |
| **Sort** | Sort by Created Date / Due Date / Priority / Title |

### Team & Members
| Feature | Details |
|---|---|
| **5 Team Members** | Pre-configured with avatars and unique colours |
| **Assignee Display** | Avatar + first name shown on every card |
| **Member Task Count** | Sidebar shows how many tasks each person has |

### Progress & Stats
| Feature | Details |
|---|---|
| **Progress Banner** | Live count of Completed / In Progress / To Do tasks + % bar |
| **Mini Stats** | Sidebar shows Completion %, Overdue count, Estimated hours |
| **Colour-coded %** | Gradient progress fill (blue → yellow) |

### Persistence & UX
| Feature | Details |
|---|---|
| **localStorage** | All tasks auto-saved in the browser — persists across page reloads |
| **Seed Data** | 8 realistic pre-loaded tasks on first launch |
| **Toast Notifications** | Non-blocking feedback for every action (create, update, delete, move) |
| **Keyboard Shortcuts** | See table below |
| **Accessible Focus** | Visible focus rings via `:focus-visible` |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl/Cmd + K` | Open "New Task" modal |
| `Ctrl/Cmd + F` | Focus global search |
| `Escape` | Close any open modal or panel |

---

## 🚀 Getting Started

No build tools or dependencies required.

```bash
# Clone or download the project
# Then simply open in a browser:
open index.html
```

Or serve with any static file server:
```bash
npx serve .
# or
python3 -m http.server 3000
```

---

## 🏗️ Architecture

### `data.js`
Pure constants — team members array (`MEMBERS`), tag list, priority ordering, and `DEFAULT_TASKS` seed data. No side effects.

### `store.js`
Immediately Invoked Function Expression (IIFE) exposing a clean API:
- `add(data)` — Creates a task with a unique ID and timestamp
- `update(id, changes)` — Merges changes and updates `updatedAt`
- `remove(id)` — Deletes by ID
- `getStats()` — Returns aggregate counts, percentages, hour totals
- `sorted(tasks, by)` — Returns a sorted copy of a task array
- Auto-persists to `localStorage` on every mutation

### `drag.js`
Thin wrapper around the HTML5 Drag and Drop API. Tracks the `_dragId` of the card being dragged, applies a `.dragging` class, and calls `Store.update()` + `TaskUI.renderAll()` on drop.

### `ui.js`
The largest module — handles:
- Filtering pipeline: sidebar filter → priority filter → tag filter → search → sort
- Board rendering: generates card HTML strings injected via `innerHTML`
- List rendering: builds a `<table>` with inline action buttons
- Modal: open/close/validate/save for both create and edit
- Detail panel: slide-in from the right with all task metadata
- Toast system: appends/removes DOM elements with CSS animations
- Sidebar: live counts, member task tallies, tag filter buttons
- Progress: banner numbers + animated fill bar

### `app.js`
Entry point — called on `DOMContentLoaded`. Triggers the initial render and registers global keyboard listeners and event handlers.

---

## 🎨 Design System

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#0b0c0e` | Page background |
| `--surface` | `#13151a` | Cards, sidebar, header |
| `--accent` | `#f0c040` | Primary actions, active states |
| `--accent2` | `#3b82f6` | In-progress indicator, links |
| `--danger` | `#ef4444` | High priority, delete, overdue |
| `--success` | `#22c55e` | Done status, low priority |
| `--warning` | `#f97316` | Medium priority |
| `--font-head` | Syne | Headings, UI labels, buttons |
| `--font-mono` | IBM Plex Mono | Data, tags, counts, timestamps |

---

## 📌 Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge). Requires no polyfills. Uses standard HTML5 Drag and Drop API and `localStorage`.

---

## 🛠️ Extending

### Add a new team member
In `js/data.js`, append to the `MEMBERS` array:
```js
{ id: 'm6', name: 'Your Name', initials: 'YN', color: '#your-hex' }
```

### Add a new tag
In `js/data.js`, add to the `TAGS` array. Then add the corresponding CSS class in `css/components.css`:
```css
.tag-yourtag { background: rgba(R,G,B,0.12); color: #hex; border-color: rgba(R,G,B,0.2); }
```

### Reset to seed data
Open the browser console and run:
```js
Store.reset();
location.reload();
```

---

*Built as a demonstration of structured, production-quality frontend development using only HTML, CSS, and JavaScript — no frameworks, no build step.*
