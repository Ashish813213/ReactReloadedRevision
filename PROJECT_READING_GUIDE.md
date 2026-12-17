# Project Reading Guide — how to open any codebase

A repeatable **5-pass flow** for understanding an unfamiliar project. It works for React, Next.js, Node, or almost any app: you always look for the same things, in the same order, and write down the same notes.

> Rule: **do not start by reading files top to bottom.** Start by building a map, then follow one feature end-to-end.

---

## Contents

- [The 5-pass flow](#the-5-pass-flow)
- [File priority list — what to open first](#file-priority-list--what-to-open-first)
- [Annotated tree of a typical React / Next project](#annotated-tree-of-a-typical-react--next-project)
- [Applied to this repo](#applied-to-this-repo)
- [Pass 0 — Orient (5–10 min)](#pass-0--orient-510-min)
- [Pass 1 — Find the entry point (10 min)](#pass-1--find-the-entry-point-10-min)
- [Pass 2 — Draw the tree (20 min)](#pass-2--draw-the-tree-20-min)
- [Pass 3 — Find the data and state (30 min)](#pass-3--find-the-data-and-state-30-min)
- [Pass 4 — Follow one feature end-to-end (45–60 min)](#pass-4--follow-one-feature-end-to-end-4560-min)
- [Pass 5 — Build, config, tests, edge cases (30 min)](#pass-5--build-config-tests-edge-cases-30-min)
- [Note-taking template](#note-taking-template)
- [Command cheat sheet](#command-cheat-sheet)
- [Red flags to look for](#red-flags-to-look-for)
- [The 10-minute version](#the-10-minute-version)

---

## The 5-pass flow

```text
PASS 0  ORIENT          README, package.json, folder names
             ↓          "What is this app and how do I run it?"
PASS 1  ENTRY POINT     main.jsx / layout.jsx / index.js
             ↓          "Who starts the app? What wraps everything?"
PASS 2  STRUCTURE       folder tree + routing files + types
             ↓          "Where does each responsibility live?"
PASS 3  DATA & STATE    types, data layer, contexts, stores, effects
             ↓          "Who owns the data? What is derived?"
PASS 4  ONE FEATURE     trace a single user action from click to UI
             ↓          "How does a change actually flow through the app?"
PASS 5  QUALITY         build, env, tests, errors, performance, edge cases
                        "What breaks in production?"
```

You should be able to explain the app to someone else after Pass 4. Pass 5 is what makes you useful to the team.

---

## File priority list — what to open first

Open files in this order. Each one answers a specific question.

| # | File type | Typical names | Question it answers | Key points to write down |
|---|---|---|---|---|
| 1 | README | `README.md` | What is this and how do I run it? | Purpose, commands, ports, main folders |
| 2 | Manifest | `package.json` | What is the stack? | `scripts`, dependencies, versions, `"type": "module"` |
| 3 | Config | `jsconfig.json`, `vite.config.js`, `next.config.mjs`, `.env.example` | How is it built? | Path aliases (`@/*`), env vars, bundler plugins |
| 4 | Entry point | `src/main.jsx`, `app/layout.jsx`, `index.js` | Who boots the app? | `createRoot` vs hydration, global providers, global CSS |
| 5 | Routing map | `app/**/page.jsx`, `routes/`, `router.jsx` | What are the screens? | Route tree, layouts, dynamic segments, loading/error files |
| 6 | Domain types | `data/products.js`, `models/`, `schema.js` | What is the vocabulary? | Core entities and their fields; unions / discriminated types |
| 7 | Data layer | `data/`, `lib/`, `api/`, `services/` | Where does data come from? | Sync vs async, fetch location, cache/revalidation |
| 8 | State owners | `context/`, `store/`, `hooks/` | Who owns changing data? | Reducer actions, providers, derived values |
| 9 | Feature components | `components/`, `features/` | How is UI composed? | Props contracts, hooks used, events, keys, memo |
| 10 | Styles | `globals.css`, `*.module.css` | How is it styled? | Tokens, layout system, breakpoints, CSS-in-JS |
| 11 | Tests | `*.test.jsx`, `__tests__/` | What behaviour matters? | What is covered, what is mocked, naming |
| 12 | CI / deploy | `.github/workflows/`, `Dockerfile` | How does it ship? | Build command, env, deploy target |

**If you only have 15 minutes, do rows 1–6.**

---

## Annotated tree of a typical React / Next project

```text
project/
├── README.md                  ← 1. purpose + run commands
├── package.json               ← 2. scripts & dependencies = the stack
├── jsconfig.json              ← 3. paths, strict, jsx mode
├── .env.example               ← 3. required environment variables
├── vite.config.js             ← 3. bundler / aliases
│
├── src/                       ← CLIENT-SIDE (Vite) app
│   ├── main.jsx               ← 4. ENTRY: createRoot, providers, global CSS
│   ├── App.jsx                ← 5. top-level composition / routing
│   ├── data/products.js       ← 6. domain vocabulary (entity shapes)
│   ├── data/                  ← 7. static data or API adapters
│   ├── context/               ← 8. shared state (Provider + reducer)
│   ├── hooks/                 ← 8. reusable stateful logic
│   ├── components/            ← 9. presentational + composite UI
│   │   ├── Header.jsx
│   │   ├── ProductCard.jsx
│   │   └── CartDrawer.jsx
│   ├── features/              ← 9. feature-first alternative to components/
│   │   └── cart/
│   │       ├── components/
│   │       ├── hooks/
│   │       └── model.js      ← 6. feature-local shape / constants
│   └── styles.css             ← 10. design tokens & layout
│
├── app/                       ← NEXT.JS App Router (server-first)
│   ├── layout.jsx             ← 4. ENTRY shell: html/body, providers, nav, metadata
│   ├── page.jsx               ← 5. route /
│   ├── loading.jsx            ← 5. Suspense fallback for this segment
│   ├── error.jsx              ← 5. error boundary (must be client)
│   ├── globals.css            ← 10. global styles
│   ├── products/
│   │   └── [id]/page.jsx      ← 5. dynamic route, generateStaticParams
│   ├── cart/page.jsx          ← 5. route /cart
│   └── api/
│       ├── products/route.js  ← 7. GET endpoint
│       └── checkout/route.js  ← 7. POST endpoint
│
├── components/                ← shared components (server or client)
│   ├── CartProvider.jsx       ← 8. 'use client' state owner
│   ├── Header.jsx             ← 9. client: uses hooks
│   ├── ProductCard.jsx        ← 9. server: no 'use client'
│   └── AddToCartButton.jsx    ← 9. small client island
│
├── lib/                       ← 6–7. types + data access + shared utils
│   └── products.js
│
└── tests/                     ← 11. behaviour contracts
```

**How to read a tree:** each level answers "where does this responsibility live?" If you see the same concern in three places, that is either intentional (client/server split) or tech debt — find out which.

---

## Applied to this repo

Here is the reading order for the three projects, with numbers matching the table above.

```text
D:\Mr.Ashish\ReactReloaded\
├── README.md                          ← 1 + the whole interview Q&A
├── PROJECT_READING_GUIDE.md           ← this file
├── .gitignore                         ← what is intentionally NOT committed
│
├── vite-shop/                         ← PROJECT A: Vite + React + JSX (Context cart)
│   ├── package.json                   ← 2
│   ├── jsconfig.json                  ← 3
│   ├── vite.config.js                 ← 3
│   ├── index.html                     ← 4/#root, <title>
│   └── src/
│       ├── main.jsx                   ← 4: createRoot + StrictMode
│       ├── App.jsx                    ← 5: composition, filter state, modal state
│       ├── data/products.js                   ← 6: Product, CartLine, Category
│       ├── data/products.js           ← 7: the catalog (source of truth)
│       ├── context/CartContext.jsx    ← 8: reducer + context + localStorage
│       ├── components/
│       │   ├── Header.jsx             ← 9: useCart() → count
│       │   ├── ProductCard.jsx        ← 9: useCart().add(id)
│       │   └── CartDrawer.jsx         ← 9: checkout simulation
│       └── styles.css                 ← 10
│
├── redux-shop/                        ← PROJECT C: same UI, Redux Toolkit cart
│   ├── package.json                   ← 2 (@reduxjs/toolkit + react-redux)
│   ├── jsconfig.json                  ← 3
│   ├── vite.config.js                 ← 3
│   ├── index.html                     ← 4
│   └── src/
│       ├── main.jsx                   ← 4: createRoot + <Provider store>
│       ├── App.jsx                    ← 5: same UI, no cart provider
│       ├── data/products.js                   ← 6 (copy of Vite version)
│       ├── data/products.js           ← 7 (copy of Vite version)
│       ├── store/
│       │   ├── cartSlice.js           ← 8: createSlice + action creators
│       │   ├── index.js               ← 8: configureStore + inferred types
│       │   ├── hooks.js               ← 8: typed useAppSelector/useAppDispatch
│       │   ├── selectors.js           ← 8: createSelector → items/count/subtotal
│       │   └── storage.js             ← 8: localStorage via store.subscribe
│       ├── components/                ← 9: dispatch(add(...)), useAppSelector(...)
│       └── styles.css                 ← 10
│
└── next-shop/                         ← PROJECT B: Next.js App Router + JSX
    ├── package.json                   ← 2
    ├── jsconfig.json                  ← 3 (note the @/* alias)
    ├── next.config.mjs                 ← 3
    ├── app/
    │   ├── layout.jsx                 ← 4: providers, Header, metadata, html attrs
    │   ├── page.jsx                   ← 5: await searchParams → products
    │   ├── loading.jsx                ← 5: streaming fallback
    │   ├── error.jsx                  ← 5: client error boundary
    │   ├── globals.css                ← 10
    │   ├── products/[id]/page.jsx     ← 5: dynamic route + generateStaticParams
    │   ├── cart/page.jsx              ← 5: server page wrapping client view
    │   └── api/
    │       ├── products/route.js      ← 7: GET /api/products
    │       └── checkout/route.js      ← 7: POST /api/checkout
    ├── components/
    │   ├── CartProvider.jsx           ← 8: 'use client' + same cart reducer
    │   ├── Header.jsx                 ← 9: client (usePathname + cart count)
    │   ├── ProductCard.jsx            ← 9: SERVER component
    │   ├── AddToCartButton.jsx        ← 9: client island
    │   └── CartView.jsx               ← 9: client + real fetch to API
    └── lib/
        ├── products.js                ← 6 + 7: types, data, async getters
        └── (no store — Context is in components/)
```

**First six files to open in this repo:**

1. `README.md` — understand the purpose and the comparison table.
2. `vite-shop/package.json` — see the minimal stack (React + Vite + JSX).
3. `vite-shop/src/main.jsx` — see the browser entry point.
4. `next-shop/app/layout.jsx` — see the Next shell and automatic hydration.
5. `vite-shop/src/context/CartContext.jsx` and `next-shop/components/CartProvider.jsx` side by side — see that the logic is the same and only the boundary differs.
6. `redux-shop/src/store/cartSlice.js` + `selectors.js` — see the same cart expressed as a Redux slice with generated actions and memoized derived state.

---

## Pass 0 — Orient (5–10 min)

**Goal:** know what the app does and how to run it before reading a single function.

**Open:** `README.md`, `package.json`, top-level folder names.

**Write down:**

```text
App purpose:        a mini shop used to compare Vite React with Next.js
Run command:        npm run dev
Ports:              5173 (Vite), 3000 (Next)
Stack:              React 19, JavaScript (JSX), Vite 6 / Next 16
Big folders:        vite-shop/ (Context, client), redux-shop/ (Redux Toolkit, client),
                    next-shop/ (server-first App Router)
Missing from git:   node_modules, .next, dist (see .gitignore)
```

**Questions to answer:**

- Is this a library, an app, or a monorepo?
- Which files are generated vs hand-written? (`.next/`, lockfiles, `AGENTS.md`)
- What commands exist in `scripts`? Which one do I actually run?

---

## Pass 1 — Find the entry point (10 min)

**Goal:** understand how the app boots and what wraps every screen.

**Look for:** `main.jsx`, `index.jsx`, `app/layout.jsx`, `_app.jsx`, `server.js`.

**In Vite:**

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>,
)
```

Key points:
- one root DOM node;
- React owns rendering completely;
- global providers are added manually.

**In Next:**

```tsx
<html lang="en" suppressHydrationWarning>
  <body>
    <CartProvider><Header /><main>{children}</main></CartProvider>
  </body>
</html>
```

Key points:
- Next owns the HTML document;
- `layout.jsx` wraps all routes and does not re-render on navigation;
- providers must be Client Components if they use hooks;
- metadata lives here.

**Question to ask:** *"If a user opens `/cart` directly, which files run?"* This reveals the real bootstrap path.

---

## Pass 2 — Draw the tree (20 min)

**Goal:** know where responsibilities live.

**Do this:**

1. List only directories and route files (ignore component internals).
2. Mark every file that decides **routing** (`page.jsx`, router config).
3. Mark every file that creates a **Provider** or store.
4. Mark every file named `error`, `loading`, `layout`, `middleware`.
5. Note where types and data live.

**Template:**

```text
Routes:       / , /cart , /products/[id] , /api/products , /api/checkout
Layouts:      app/layout.jsx (shared shell)
Providers:    CartProvider (client)
State holders: CartContext (Vite), CartProvider (Next)
Data:         lib/products.js (server), src/data/products.js (client)
Boundaries:   'use client' → CartProvider, Header, AddToCartButton, CartView, error.jsx
```

**Key insight to look for:** the set of `'use client'` files *is* the architecture of a Next app. Everything else is server-rendered.

---

## Pass 3 — Find the data and state (30 min)

**Goal:** identify the source of truth and who changes it.

**Open in order:** `data/products.js` → data layer → context/store → one component that consumes them.

**For each piece of state, fill in:**

| State | Owner | Who reads it | Who writes it | Derived values | Persisted? |
|---|---|---|---|---|---|
| Cart lines | `CartProvider` | Header, CartView | add/increase/decrease/remove | count, subtotal, items | localStorage |
| Filter | `App` (Vite) / URL (Next) | product grid | buttons / links | visible products | no |
| Checkout status | `CartView` / `CartDrawer` | checkout form | form submit | — | no |

**Questions:**

- Is any **derived** value stored in state? (That is a bug risk — see Q24/Q50 in the README.)
- Is state duplicated in two places?
- Where does data cross the server/client boundary?
- Are there effects that fetch, subscribe, or sync? Do they have cleanup and correct dependencies?

---

## Pass 4 — Follow one feature end-to-end (45–60 min)

**Goal:** understand the actual flow, not just the file layout.

Pick the most important user action — here, **"Add to cart"** — and trace it:

```text
Vite (Context)                       Redux shop
1. button onClick                    button onClick
2. useCart().add(id)                 dispatch(add(id))
3. hand-written dispatch             generated action creator
4. hand-written reducer              createSlice reducer + Immer
5. useMemo in provider               createSelector selectors
6. Context value change              store notifies useAppSelector subscribers
7. useEffect → localStorage          store.subscribe → localStorage
8. React patches the DOM             React patches the DOM
```

In Next the first steps are the same as Vite, but the Provider must be a
`'use client'` component and `ProductCard` stays on the server.

**Do this for three flows:**

- the main happy path (add to cart);
- one data flow (load products on the server vs from a local module);
- one failure path (checkout error or hydration error).

**What to write down for each step:** file name, function name, and what data changes. If you cannot name the file at a step, you have found a gap in your understanding — go back.

---

## Pass 5 — Build, config, tests, edge cases (30 min)

**Goal:** know what happens outside the happy path.

**Checklist:**

- [ ] Run `npm run build` — does it pass? Note bundle sizes and which routes are static/dynamic.
- [ ] Read `jsconfig.json` — strictness, path aliases, JSX mode.
- [ ] Read `.env.example` (if present) — required config.
- [ ] Find tests — what behaviour is treated as a contract?
- [ ] Search for `useEffect` — check dependencies and cleanup.
- [ ] Search for `any`, `as`, `@ts-ignore` — how much type safety is real?
- [ ] Search for `console.log` — debugging leftovers.
- [ ] Look for `error.jsx`, `loading.jsx`, `try/catch` — how does it fail?
- [ ] Check `suppressHydrationWarning` / `dangerouslySetInnerHTML` — deliberate escape hatches.
- [ ] Run the app and click every button once.

**Build output tells you architecture.** In `next-shop`:

```text
○ /                    static/dynamic marker
● /products/[id]       pre-rendered (generateStaticParams)
ƒ /api/checkout        server-rendered on demand
```

The symbols tell you which pages ship as HTML and which run per request.

---

## Note-taking template

Copy this into your notes for any project:

```markdown
# <Project name> — reading notes

## 1. Orientation
- Purpose:
- Run:
- Stack:
- Ports / URLs:

## 2. Entry & boot
- Entry file:
- Root providers:
- Global styles:
- What runs on server vs client:

## 3. Structure
Routes:
Layouts:
Providers:
Data layer:
State owners:

## 4. Domain model
- Core types and fields:
- Source of truth:
- Derived values:

## 5. Feature trace: <feature name>
1. Event:
2. Handler:
3. Action/API:
4. State/data change:
5. Re-render targets:
6. Side effects:

## 6. Risks / questions
- 
- 

## 7. Things I changed to learn
- 
```

---

## Command cheat sheet

PowerShell / Git commands that speed up the first passes:

```powershell
# tree of folders (no node_modules)
cmd /c "tree /F /A | more"

# top-level files only
Get-ChildItem -Force | Select-Object Mode,Name

# find all route / entry files
Get-ChildItem -Recurse -File -Include page.jsx,layout.jsx,main.jsx,route.js | Select-Object FullName

# search for a concept (e.g. where state is read)
rg "useCart|useState|useEffect|dispatch" src app components

# find all client boundaries
rg "'use client'" .

# see what the build will include
git status --short
cat .gitignore

# history (if the repo has some)
git log --oneline -10
```

Useful questions to feed to `rg`:

| Search | Finds |
|---|---|
| `createRoot\|hydrateRoot` | entry point |
| `createContext\|Provider` | state owners |
| `useEffect` | side effects and possible bugs |
| `'use client'` | Next client boundary |
| `fetch(\|route.js\|'use server'` | data mutations |
| `key={` | lists and possible index keys |
| `export const metadata` | SEO |
| `localStorage` | persistence |

---

## Red flags to look for

When you see these, dig deeper — they are usually where the bugs hide:

| Signal | Likely issue |
|---|---|
| `key={index}` on a mutable list | state follows position, not item |
| `useState` for a value computed from other state | two sources of truth, stale values |
| `useEffect` with `[]` but reading state | stale closure |
| Effect without a cleanup function | leak / duplicate listeners |
| `useEffect` that fetches initial page data (Next) | should be a Server Component |
| `'use client'` at the top of almost every file | server/client boundary drawn too high |
| `any` or `as` everywhere | types not actually enforced |
| Huge context value with inline object | all consumers re-render every time |
| `memo` on everything | premature optimisation hiding identity bugs |
| `suppressHydrationWarning` on `<body>` | real mismatch being hidden |
| `console.log` in production code | leftover debugging |

---

## The 10-minute version

If you have only ten minutes:

1. `README.md` — 2 minutes.
2. `package.json` — 1 minute (scripts + deps).
3. Entry file — 2 minutes (`main.jsx` or `app/layout.jsx`).
4. Folder tree — 2 minutes (routes, providers, data, components).
5. `data/products.js` + the main state file — 2 minutes.
6. One component that uses them — 1 minute.

Then say out loud: **"When the user clicks X, these files run in this order: …"** If you can do that, you understand the project.

---

## Final principle

Reading a project is not about finishing every file. It is about being able to **predict what will happen when you change one line**. Every pass should make a prediction easier. When you can predict the effect of a change, you understand that part of the codebase — and when you cannot, you know exactly which file to open next.
