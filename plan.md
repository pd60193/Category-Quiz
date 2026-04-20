# Category Quiz — Mystery Trivia Build Plan

> **Note:** Once approved, the first implementation step is to copy this file to `/Users/priyam/Desktop/learn/category-quiz/plan.md` so it lives with the project. (Plan-mode restricts file edits to this path until approval.)

---

## Context

You're hosting a 1920s Sherlock Holmes-themed mystery trivia night. This project is a web-based quizmaster tool: a projector-friendly interface to run categorised rounds, reveal multi-media questions (text + KaTeX math + markdown + image/audio/video), track scores across multiple teams, and handle grouped answer-marking in batches. The tool needs server-side persistence so a browser refresh or dev-server restart mid-event doesn't nuke the game state.

**Primary user:** you, running the event from a laptop, likely casting to a TV or projector in a dim room.
**Secondary users:** teams viewing the projected screen — they never touch the UI.

---

## Decisions Locked (from clarifying questions)

| Area          | Decision                                                                                                                                              |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tech stack    | **Vite + React + TypeScript** (client) + **Express + TypeScript** (server)                                                                            |
| Aesthetic     | **Gaslit Victorian Noir** — dark moss/ink bg, brass + burgundy accents, fog, gas-lamp glows, Playfair Display SC / Cormorant Garamond / Special Elite |
| Config source | **JSON files in `/config/`** at repo root (hand-edited, git-versioned)                                                                                |
| Scoring       | (a) quizmaster marks teams after reveal, (b) per-question score values, (c) negative marks supported — **no timer**                                   |
| Media         | Images + audio + video, local files _and_ URLs, **multiple media items per question**                                                                 |

---

## Architecture

### Repo layout

```
category-quiz/
├── client/                    # Vite + React + TS
│   ├── public/media/          # bundled images/audio/video
│   ├── src/
│   │   ├── components/        # BrassPanel, GasLampGlow, WaxSeal, InkStamp, CategoryTile, Leaderboard, QuestionView, MarkingGrid, MediaGallery, ReviewScreen
│   │   ├── pages/             # HomePage, BatchPage, MarkPage, ReviewPage
│   │   ├── store/             # Zustand slices: config, session, currentBatch
│   │   ├── lib/               # api.ts, markdown.ts (markdown-it + katex), sfx.ts
│   │   ├── styles/            # tokens.css (vars), global.css, noise.svg, fog.svg
│   │   ├── types/             # shared with server via relative import
│   │   └── App.tsx
│   └── vite.config.ts         # proxies /api → :3001
├── server/                    # Express + TS
│   ├── src/
│   │   ├── index.ts           # bootstrap
│   │   ├── routes/            # config.ts, state.ts
│   │   ├── state/             # session.ts (atomic JSON writes)
│   │   └── types/             # mirrors client/types
│   └── tsconfig.json
├── config/
│   ├── quiz.json              # categories + questions
│   └── teams.json             # team names + members
├── data/
│   └── session.json           # runtime state (gitignored)
├── plan.md                    # copy of this plan
├── package.json               # npm workspaces
└── README.md
```

### Data model (TypeScript)

```ts
// Quiz config
type Quiz = {
  title: string;
  batchSize: number; // default 5
  categories: Category[];
};
type Category = {
  id: string;
  name: string;
  icon?: string; // SVG id or emoji-like glyph
  questions: Question[];
};
type Question = {
  id: string;
  prompt: string; // markdown + KaTeX
  answer: string; // markdown + KaTeX
  points: number; // positive award
  negativePoints?: number; // deduction on wrong (default 0)
  media?: MediaItem[];
};
type MediaItem = {
  type: 'image' | 'audio' | 'video';
  src: string; // /media/foo.jpg or https://...
  caption?: string;
};

// Teams config
type Team = { id: string; name: string; members: string[]; color?: string };

// Runtime session state (persisted)
type Session = {
  asked: string[]; // question IDs already revealed
  scores: Record<string, number>; // teamId → cumulative score
  batches: Batch[]; // history for review
  currentBatch: string[] | null; // question IDs selected but not yet marked
};
type Batch = {
  id: string;
  questionIds: string[];
  marks: Record<string, Record<string, boolean | null>>; // teamId → qId → correct?
  delta: Record<string, number>; // teamId → points awarded this batch
  at: number; // timestamp
};
```

### Server API

| Method | Path               | Purpose                                                                                  |
| ------ | ------------------ | ---------------------------------------------------------------------------------------- |
| GET    | `/api/config`      | Return `{ quiz, teams }`                                                                 |
| GET    | `/api/state`       | Return current `Session`                                                                 |
| POST   | `/api/state/batch` | Set/replace `currentBatch` question IDs                                                  |
| POST   | `/api/state/ask`   | Append question ID to `asked`                                                            |
| POST   | `/api/state/mark`  | Commit marks → compute delta → update scores → push batch history → clear `currentBatch` |
| POST   | `/api/state/reset` | Wipe session (with confirmation)                                                         |

Writes are atomic: write to `data/session.json.tmp`, then rename. Client mirrors state in localStorage as defence-in-depth.

### Client state (Zustand)

- `configStore` — quiz + teams (loaded once at boot)
- `sessionStore` — server-synced session; all mutations go through API then update local
- `batchStore` — transient selection UI state

---

## Visual Design — Gaslit Victorian Noir

### Tokens

```css
--ink: #0f1410; /* page bg */
--moss: #1a2420; /* card surface */
--brass: #b8935a; /* accents, borders, filigree */
--brass-hi: #d4b27e; /* hover / lit state */
--burgundy: #8b2e2e; /* highlights, team-1 */
--absinthe: #6b8e7f; /* correct-answer glow, team-2 */
--parchment: #e8dcc0; /* body text */
--fog: rgba(184, 147, 90, 0.08);
```

### Type

- **Display:** Playfair Display SC — chapter headings, category names
- **Body:** Cormorant Garamond — question text, labels
- **Mono:** Special Elite (typewriter) — code blocks, answer stamps

### Signature effects

- Grain/noise overlay across `<body>` (SVG turbulence, 4% opacity)
- Gas-lamp radial glow on hover (`radial-gradient(circle, var(--brass-hi), transparent 60%)`)
- Brass filigree SVG corners on panels
- "SOLVED" sepia ink-stamp (rotated ~-7°) on answered questions
- Fog-dissipation page transitions (Framer Motion)
- Book-page-turn animation on major route changes

---

## User Flows

1. **Home** → category tiles w/ remaining counts + leaderboard. Click tile to open question list drawer.
2. **Batch build** → select up to N questions across categories (from config). Start batch.
3. **Question view** → full-screen reveal, markdown + KaTeX + media. Prev/Next within batch. "Reveal Answer" stamps answer into view.
4. **Marking grid** → teams × questions. Tick = correct (+pts), X = incorrect (−negativePoints). Commit → server.
5. **Review** → batch recap: per-team delta, clickable questions (re-view, non-scoring).
6. **Revisit** → grayed-out questions remain clickable for reference (view-only, no score impact).

---

## Implementation Checklist

### Phase 0 — Scaffolding

- [ ] Copy this plan to `/Users/priyam/Desktop/learn/category-quiz/plan.md`
- [ ] Initialize npm workspaces at repo root
- [ ] Scaffold `client/` via `npm create vite@latest -- --template react-ts`
- [ ] Scaffold `server/` — minimal Express + tsx dev runner
- [ ] Root script `dev` runs both via `concurrently`
- [ ] `.gitignore`: `node_modules`, `data/session.json`, `dist`, `.env`

### Phase 1 — Config & server

- [ ] Define `types/` (shared Quiz/Team/Session)
- [ ] Author placeholder `config/quiz.json` — 5 categories × 5 Qs with mixed media examples
- [ ] Author placeholder `config/teams.json` — 2 teams
- [ ] Implement server routes listed above
- [ ] Atomic session persistence; boot-time state restoration
- [ ] Vite proxy `/api` → `localhost:3001`

### Phase 2 — Design system ★ _consult user before building out_

- [ ] Install Google Fonts (Playfair Display SC, Cormorant Garamond, Special Elite)
- [ ] Define CSS token file (`styles/tokens.css`)
- [ ] Build SVG assets: brass filigree corner, gas-lamp, fog, noise, alchemical/cipher icons
- [ ] Primitive components: `<BrassPanel>`, `<GasLampGlow>`, `<WaxSeal>`, `<InkStamp>`
- [ ] Framer Motion timing tokens
- [ ] **→ Build a single screenshot-quality mockup of the home page + one question view and get user sign-off before continuing**

### Phase 3 — Home + Leaderboard

- [ ] `<CategoryTile>` — name, remaining count, icon, hover glow, grayed-when-exhausted
- [ ] `<Leaderboard>` — ranked teams, brass medallions for top 3
- [ ] Zustand stores wired to server
- [ ] Route: `/`

### Phase 4 — Question view

- [ ] markdown-it + KaTeX pipeline (inline `$...$` and block `$$...$$`)
- [ ] `<MediaGallery>` — image grid, `<audio>`/`<video>` players with themed controls
- [ ] "Reveal Answer" interaction (stamp animation)
- [ ] Within-batch prev/next nav
- [ ] Revisit-only mode for grayed questions
- [ ] Route: `/q/:id`

### Phase 5 — Batch build + marking

- [ ] Batch drawer (multi-category selection, up to N)
- [ ] `<MarkingGrid>` — teams × questions, click cells to tick/X/unset
- [ ] Score preview (per-team delta) before commit
- [ ] Commit → `POST /api/state/mark`
- [ ] Routes: `/batch`, `/mark`

### Phase 6 — Review

- [ ] Post-commit review screen (per-team delta, clickable questions)
- [ ] Revisit navigation from review
- [ ] Route: `/review/:batchId`

### Phase 7 — Polish

- [ ] Fog-dissipation + book-page transitions
- [ ] Keyboard nav (←/→ prev/next, R reveal, Esc back)
- [ ] Responsive layout (tablet + phone)
- [ ] Optional sound effects, toggleable
- [ ] Manual E2E walkthrough

### Phase 8 — Ship

- [x] `npm run build` produces client `dist/` + server bundle
- [x] README with run instructions + config schema docs
- [x] Production serving: `npm start` runs Express with `SERVE_CLIENT=1`, SPA fallback, single-port deploy
- [ ] Pre-event dry run on the actual projector

---

## Major Decisions Still Needing Your Input

These are flagged in the checklist — I will pause and ask before proceeding:

1. **Phase 2 visual sign-off** — I'll build a single screenshot-quality mockup of the home page + one question view, and get your approval before building out the rest of the component library.
2. **Batch size default** — CLAUDE.md says 5. Confirming that's the default in `quiz.json` and whether it's per-quiz or per-batch-adjustable.
3. **Sound effects** — toggleable? Default on or off?
4. **Session reset** — is the reset endpoint gated (password/confirm modal) or just exposed?
5. **Question media fallbacks** — if a media file fails to load, show a placeholder or hide silently?

---

## Verification

End-to-end smoke test once built:

```bash
# from repo root
npm install
npm run dev          # starts client (5173) + server (3001)
```

Then in the browser:

1. Open `http://localhost:5173`
2. Home page renders w/ categories + leaderboard
3. Select 5 questions across categories → Start Batch
4. Each question view: markdown, KaTeX, media all render
5. Reveal answer shows correctly for each
6. Commit marks → scores update on leaderboard
7. Kill server, restart — state persists
8. Revisit grayed-out question — opens view-only, no score change
9. Responsive check at 768px and 375px widths

---

## Files to be created

- `/Users/priyam/Desktop/learn/category-quiz/plan.md` (copy of this)
- `package.json` (workspace root)
- `client/**` (Vite + React scaffold + all components/pages/stores/styles)
- `server/**` (Express + routes + session persistence)
- `config/quiz.json`, `config/teams.json`
- `.gitignore`, `README.md`
