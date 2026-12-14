# ReactReloadedRevision

A study repository containing **the same mini e-commerce app built twice**, so you can compare plain React with Next.js in real, working code.

| Folder | Stack | Run |
|---|---|---|
| [`vite-shop/`](vite-shop) | Vite + React 19 + TypeScript | `cd vite-shop && npm install && npm run dev` |
| [`next-shop/`](next-shop) | Next.js 16 (App Router) + TypeScript | `cd next-shop && npm install && npm run dev` |

Both apps have product listing, filtering/search, product details, a persistent cart, quantity controls and checkout. Vite runs on `http://localhost:5173`, Next on `http://localhost:3000`.

---

## Contents

- [How to study this repo](#how-to-study-this-repo)
- [Interview questions & answers](#interview-questions--answers)
  - [1. Core React](#1-core-react)
  - [2. State, rendering & effects](#2-state-rendering--effects)
  - [3. Architecture, context & performance](#3-architecture-context--performance)
  - [4. Advanced React](#4-advanced-react)
  - [5. Next.js](#5-nextjs)
  - [6. TypeScript](#6-typescript)
  - [7. Senior-level judgement](#7-senior-level-judgement)

---

## How to study this repo

Read the same feature in both folders and ask *why is this different?*

| Feature | Vite shop | Next shop |
|---|---|---|
| Entry point | `src/main.tsx` → `createRoot` | `app/layout.tsx`, hydration automatic |
| Catalog | `src/data/products.ts` | `lib/products.ts` with `async` getters |
| Filtering | `useState` in `src/App.tsx` | URL `?category=` + `await searchParams` |
| Product detail | modal in `App.tsx` | `app/products/[id]/page.tsx` |
| Cart state | `src/context/CartContext.tsx` | `components/CartProvider.tsx` |
| Product card | all client | server card + `AddToCartButton` client island |
| Checkout | simulated in the browser | real `POST /api/checkout` route handler |

The single biggest lesson: **Next.js components are Server Components by default.** They can be `async` and fetch data but cannot use state, effects or event handlers. Files that need those start with `'use client'`. Compare the two cart files — the logic is almost identical; the Next version only adds the directive and a client wrapper in the layout.

---

## Interview questions & answers

> These are answered the way I would actually explain them in a senior interview: definition first, then the trade-off, then what I have seen go wrong in production. "In this repo" points to a file you can open and read.

### 1. Core React

#### Q1. What problem does React solve?

**Answer.** React lets you describe UI as a pure function of data: `UI = f(state, props)`. Instead of manually finding DOM nodes and mutating them, you return a description of the UI (JSX) and React reconciles it with what is currently on screen. The real value is not "the Virtual DOM" — it is the component model: isolated pieces with their own state, composed into a tree, with one-way data flow.

**Senior note.** The mental shift is from *imperative steps* to *declaring a snapshot*. Once you think in snapshots, bugs like "why didn't my state update immediately?" stop being mysterious.

---

#### Q2. What is JSX and what does it compile to?

**Answer.** JSX is syntax sugar for `React.createElement` (or the automatic JSX runtime). It is still JavaScript: you embed expressions with `{}`, attributes are camelCase (`className`, `onClick`, `htmlFor`), and `style` takes an object.

```jsx
const card = <ProductCard name={product.name} style={{ color: 'red' }} />
// ~= jsx(ProductCard, { name: product.name, style: { color: 'red' } })
```

**Senior note.** Common interview trap: `<div>{count && <Badge />}</div>` renders `0` when count is `0`. Guard it with `count > 0 && ...`. Also remember only *expressions* go inside `{}` — no `if` statements or loops directly.

---

#### Q3. Why must component names start with a capital letter?

**Answer.** React uses the case to distinguish a component from a DOM tag. `<Greeting />` compiles to a reference to the `Greeting` variable; `<greeting />` is treated as a custom HTML element. Lowercase custom elements work for web components, not for React components.

---

#### Q4. What are props and `children`? Why are props read-only?

**Answer.** Props are inputs from a parent. Data flows down only. A child cannot modify a prop; it can only call a callback the parent passed down. `children` is the special prop containing whatever was nested between the tags, which enables composition:

```tsx
<Panel title="Details"><p>Arbitrary content</p></Panel>
// Panel renders {children} wherever it wants
```

**Senior note.** Read-only props are a feature, not a restriction. They make a component's behaviour predictable and testable. Prefer composition with `children` over passing large configuration objects when the parent owns the content. See `ProductCard` in both shops.

---

#### Q5. What is a Fragment and when do you need the keyed form?

**Answer.** A Fragment groups siblings without adding a DOM node: `<>...</>`. Use it when a component must return multiple elements, or when an extra wrapper would break CSS/flex/table structure. The shorthand cannot accept attributes, so for lists you use `<React.Fragment key={id}>`.

**Senior note.** In tables especially, an extra `<div>` is invalid HTML and browsers will "fix" the DOM in surprising ways — Fragments avoid that.

---

#### Q6. What patterns do you use for conditional rendering?

**Answer.** Plain JavaScript: ternaries for A-or-B, `&&` for show/hide, early `return` for guards, and a dedicated component for complex branches.

```tsx
{user ? <Dashboard /> : <Login />}
{unread > 0 && <Badge>{unread}</Badge>}
if (!product) return <NotFound />
```

**Senior note.** Conditional rendering *unmounts* the hidden component, so its local state is lost. If you need to preserve state, keep it mounted and hide with CSS. For expensive sections this is also a performance trade-off.

---

#### Q7. Why are list keys important? Why shouldn't I use the array index?

**Answer.** Keys tell React which element is which across renders, so it can match them when reconciling. Use a stable id from your data. An index works only if the list is static: insert, delete or reorder items and React will reuse the wrong component instance, so local state (input values, expanded rows) follows the position instead of the item.

**Senior note.** I have debugged "wrong item selected after sorting" bugs more than once. The fix was always a stable id. Keys only need to be unique among siblings, not globally.

---

#### Q8. Is the Virtual DOM always fast? What is reconciliation really?

**Answer.** On every render React builds a JSX tree and compares it with the previous one. For differing DOM nodes it updates only what changed. That comparison has a cost, so "React is fast" is not magic — it is fast because most updates are small and React avoids touching the real DOM unnecessarily.

**Senior note.** If you render 10,000 rows, the diff itself becomes the bottleneck. The answer is virtualization (react-window), pagination, or moving work off the client — not blindly adding `React.memo`.

---

### 2. State, rendering & effects

#### Q9. How is state different from a normal variable or a ref?

**Answer.** A normal variable is recreated on every render and changing it does not re-render. State is React-managed memory: calling the setter schedules a re-render with the new value. A ref is React-managed memory that does *not* trigger a render — an escape hatch for DOM nodes and bookkeeping values.

```tsx
const [count, setCount] = useState(0) // changing this re-renders
const renders = useRef(0)             // changing this does not
```

---

#### Q10. What does "state is a snapshot" mean?

**Answer.** State is a value frozen for a particular render. If you call `setCount(count + 1)` twice in one handler, both calls see the same `count`, so you only add one. Use the functional form when the next value depends on the previous one: `setCount(c => c + 1)`.

**Senior note.** This is also why closures in effects can be stale: the effect captured the state of the render in which it was created.

---

#### Q11. What happens when you call a state setter?

**Answer.** React schedules a re-render. Multiple setters in the same event handler are batched, so you get one render with all updates applied. React decides *when* to actually render; you never get the new value on the next line of the handler.

**Senior note.** "Why is my console.log one step behind?" is almost always someone expecting state to update synchronously.

---

#### Q12. When does a component render?

**Answer.** On initial mount, when its own state changes, when a prop changes, or when its parent re-renders. A child re-renders when its parent re-renders even if its props are unchanged, unless it is memoized. Rendering means React calls your function to get a new JSX snapshot; it does not mean the DOM was updated.

**In this repo.** `src/App.tsx` in `vite-shop` keeps filter state locally; `app/page.tsx` in `next-shop` derives filtering from the URL instead.

---

#### Q13. What does "pure component" mean and why does StrictMode render twice?

**Answer.** Pure means: same props and state → same output, and no side effects during render (no fetch, no subscription, no mutating props/state/external variables). StrictMode intentionally double-invokes renders and effects in development to expose impure code. If your component behaves differently on the second call, you have a bug that will appear under concurrent rendering.

**Senior note.** A module-level counter incremented during render is a classic impurity. In production React may call render again at any time, so side effects in render are never safe.

---

#### Q14. What are the Rules of Hooks and why do they exist?

**Answer.** Call hooks only at the top level of a component or custom hook, never in loops, conditions or nested functions, and only from React functions. React tracks hooks by *call order* across renders. If a hook is sometimes skipped, state gets attached to the wrong hook on the next render.

**Senior note.** This is not a style preference — it is how hook state is stored. Use the `eslint-plugin-react-hooks` rule; it catches mistakes before they become "impossible" bugs.

---

#### Q15. When do you choose `useReducer` over `useState`?

**Answer.** When state has several sub-values that change together, when there are many different actions, or when the update logic is complex enough that you want it in one pure, testable function. Reducers are still local state, not global state.

```tsx
const [state, dispatch] = useReducer(reducer, { count: 0 })
dispatch({ type: 'add', amount: 5 })
```

**Senior note.** Start with `useState`; move to a reducer when the setters start multiplying. It is also the mental model behind Redux, so the transition is easy. See `CartContext.tsx` — the cart uses a reducer.

---

#### Q16. What is `useEffect` actually for?

**Answer.** Synchronizing with systems *outside* React: timers, subscriptions, event listeners, browser APIs, imperative DOM updates. It runs after the DOM is committed. Always return a cleanup function when you start something that persists.

```tsx
useEffect(() => {
  const id = setInterval(() => setSeconds(s => s + 1), 1000)
  return () => clearInterval(id)
}, [])
```

**Senior note.** The dependency array is a contract: list every reactive value you read. Wrong deps cause stale closures; omitting the array causes an effect after every render. Do not use an effect to transform data for rendering — compute it during render. Do not fetch in an effect when your framework can fetch on the server.

---

#### Q17. `useEffect` vs `useLayoutEffect`?

**Answer.** `useLayoutEffect` runs synchronously after DOM mutations but before the browser paints. Use it when you must measure layout and reposition before the user sees a flicker. It can block painting, so default to `useEffect`.

**Senior note.** In SSR, `useLayoutEffect` has no DOM to measure during server rendering and can produce warnings — one more reason it should be rare. Animate with CSS where possible.

---

### 3. Architecture, context & performance

#### Q18. When would you use a ref instead of state?

**Answer.** For DOM access (`focus()`, `scrollIntoView`, measuring) and for values that must survive renders but should not affect the UI (previous value, timer id, render counter). Updating `ref.current` does not re-render, so anything visible on screen belongs in state.

**Senior note.** Overusing refs means React has no idea your data changed, so it cannot re-render. That is exactly why refs are called an escape hatch.

---

#### Q19. What is prop drilling and how does Context fix it? What is the cost?

**Answer.** Prop drilling is passing data through many intermediate components that do not use it. Context provides the value directly to any descendant via a Provider and `useContext`.

**Senior note.** The cost: when the Provider's `value` changes, every consumer re-renders. A new inline object/array as `value` changes identity on every render, so memoize it or split contexts by concern. Context is for relatively stable global values (theme, user, locale), not a high-frequency state bus.

---

#### Q20. When do you use local state, Context, or Redux?

**Answer.**

| Need | Tool |
|---|---|
| One component, ephemeral | local state |
| Two siblings need it | lift state up |
| Many components, rarely changing | Context |
| Complex, frequently changing shared state, needs devtools/audit | Redux Toolkit |

**Senior note.** The mistake I see most is reaching for Redux too early. It adds indirection and boilerplate; local state and composition solve most problems. In this repo both shops keep the cart in a Context + reducer rather than Redux on purpose.

---

#### Q21. What is Redux Toolkit and why is mutation inside a slice safe?

**Answer.** `createSlice` generates action creators and a reducer from a name, initial state and reducer functions. `configureStore` sets up middleware and DevTools. The apparent mutation (`state.value += 1`) is handled by Immer, which produces an immutable new state behind the scenes. Redux itself is still immutable and the reducers are conceptually pure.

```ts
incrementBy: (state, action: PayloadAction<number>) => { state.value += action.payload }
```

---

#### Q22. What do `React.memo`, `useMemo` and `useCallback` do? When should you *not* use them?

**Answer.**

- `memo(Component)` skips a re-render if props are shallow-equal.
- `useMemo(fn, deps)` caches a computed value.
- `useCallback(fn, deps)` caches a function identity.

**Senior note.** Do not memoize everything. Comparisons and cached closures cost memory and CPU, and inline objects/functions defeat shallow equality anyway. Profile first, then memoize the hotspot. React 19's Compiler aims to do this automatically, but it still requires pure components and correct hook usage.

---

#### Q23. I wrapped a child in `memo` but it still re-renders. Why?

**Answer.** Shallow comparison sees a new reference as a change. Inline objects, arrays and functions are new on every render:

```tsx
<Child style={{ color: 'red' }} />      // new object every render
<Child onClick={() => doThing(id)} />  // new function every render
```

Fix with `useMemo`/`useCallback`, restructure props to primitive values, or move the component down the tree. Also remember: a memoized child still re-renders if its own state changes or its context changes.

---

#### Q24. What is lifting state up / state colocation?

**Answer.** Keep state as close as possible to where it is used. When two siblings need the same changing value, move it to their closest common parent and pass value + setter down. This avoids duplicate sources of truth.

**In this repo.** `CartProvider` is the common parent for `Header` (count) and `CartView`/`CartDrawer` (items) — neither sibling owns the cart.

---

#### Q25. What is a custom hook and when should you extract one?

**Answer.** A function starting with `use` that calls other hooks. Extract one when stateful logic is reused across components, or to make a component simpler. It must still obey the Rules of Hooks.

```ts
function useToggle(initial = false) {
  const [on, setOn] = useState(initial)
  return [on, () => setOn(v => !v)] as const
}
```

---

### 4. Advanced React

#### Q26. What is a Portal and where do you use one?

**Answer.** `createPortal(children, targetNode)` renders into a DOM node outside the React root — typically modals, dropdowns and toasts that must escape `overflow:hidden` or stacking contexts. Crucially, the React tree is unchanged, so events, context and state work normally.

**In this repo.** The older tutorial version used `#portal-root`; the shop uses a modal-in-place instead, which is fine when there is no clipping issue.

---

#### Q27. What is Suspense and what can it actually suspend for?

**Answer.** Suspense shows a `fallback` while part of the tree is not ready. With `React.lazy()` it covers code splitting:

```tsx
const Details = lazy(() => import('./Details'))
<Suspense fallback={<Spinner />}><Details /></Suspense>
```

**Senior note.** In plain React, data fetched in `useEffect` does **not** suspend. Suspense for data needs an integrated framework or data layer. Prefer framework-level streaming/data loading over inventing your own suspense cache.

---

#### Q28. What is hydration and what causes hydration errors?

**Answer.** Hydration is React attaching to server-rendered HTML and making it interactive instead of rebuilding the DOM. The server output and the first client render must match. Mismatches come from `typeof window` branches, `Date.now()`/`Math.random()`, locale-formatted dates, changing external data, invalid HTML nesting, or browser extensions modifying the DOM.

**Fix in this repo.** Dark Reader injected `data-darkreader-*` attributes into `<html>`; we added `suppressHydrationWarning` to that element. Per Next's docs this suppression applies one level deep and React will not patch mismatched text — use it sparingly.

---

#### Q29. Server Components vs Client Components?

**Answer.** Server Components render on the server, can be `async`, have direct access to server resources, and ship zero JavaScript for themselves. They cannot use state, effects, event handlers or browser APIs. Client Components (`'use client'`) can do all those things and ship JS.

**Senior note.** A Server Component can render a Client Component; a Client Component cannot import a Server Component. You *can* pass server-rendered content into a client component as `children`/slots. Default to server; add `'use client'` only at the leaves that need interactivity. That is why `ProductCard` is server and only `AddToCartButton` is client in `next-shop`.

---

#### Q30. What are Server Actions?

**Answer.** Async functions marked `'use server'` that can be called from forms or client components. They run on the server, so mutations, validation and database writes live next to your server code without writing a separate API endpoint.

```tsx
// actions.ts
'use server'
export async function addItem(formData: FormData) { /* validate + write */ }

// page.tsx
<form action={addItem}>...</form>
```

**Senior note.** Still validate and authorize on the server — the client is never trusted. Use Route Handlers when you need a real HTTP API for external consumers or non-form clients. This repo uses both: Server Actions in the tutorial version, a Route Handler for checkout in the shop.

---

#### Q31. React 19 APIs you should know: `useActionState`, `useOptimistic`, `use`.

**Answer.** `useActionState(fn, initial)` gives you `[state, formAction, isPending]` for form results and errors. `useOptimistic` shows a temporary result immediately and rolls it back when the action settles. `use()` reads a promise or context during render and suspends until ready.

**Senior note.** Optimistic UI is great for perceived speed, but only use it for operations that usually succeed and are safe to reverse, with a clear failure state.

---

#### Q32. Will React Compiler replace `useMemo` / `useCallback`?

**Answer.** Largely, yes — the Compiler auto-memoizes stable values at build time. But it cannot fix impure components, incorrect hook usage or bad architecture. You still need to understand rendering to know *why* something re-renders.

---

### 5. Next.js

#### Q33. App Router vs Pages Router?

**Answer.** App Router is the current model: file-system routing under `app/`, layouts, nested loading/error boundaries, Server Components by default, and co-located route handlers. Pages Router (`pages/`) is older, client-by-default with `getServerSideProps`/`getStaticProps`. New work should use App Router.

---

#### Q34. What do `layout.tsx`, `page.tsx`, `loading.tsx` and `error.tsx` do?

**Answer.**

| File | Role |
|---|---|
| `layout.tsx` | shared shell wrapping child routes; preserves state on navigation |
| `page.tsx` | the actual route content |
| `loading.tsx` | Suspense fallback while the segment loads |
| `error.tsx` | error boundary for the segment; must be a Client Component and receives `reset` |

**Senior note.** Layouts do not re-render on navigation between child pages — a good place for providers, nav and shared data.

---

#### Q35. How do dynamic routes work, and why is `params` a Promise?

**Answer.** `app/products/[id]/page.tsx` serves `/products/p1`. `generateStaticParams()` lists ids to pre-render at build time. In current Next, `params` and `searchParams` are Promises because the router can stream and resolve them asynchronously, so you `await` them.

```tsx
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await getProduct(id)
  if (!product) notFound()
  // ...
}
```

---

#### Q36. How does data fetching change for a React developer moving to Next?

**Answer.** You stop fetching in `useEffect` for initial page data. A Server Component is `async` and awaits the data directly, so the HTML arrives with the content already there — better first paint and SEO, and no client-side loading flash. Client-side fetching remains right for user-specific, highly interactive data after mount.

---

#### Q37. Route Handler vs Server Action?

**Answer.** Server Actions are for mutations tied to your UI (forms, button actions) and come with progressive enhancement. Route Handlers are real HTTP endpoints (`GET/POST/...`) for external clients, webhooks, or mobile apps. Use the simplest tool that fits; do not build a REST API just for your own form.

---

#### Q38. How do you handle metadata and SEO?

**Answer.** Export `metadata` from a layout or page, or use `generateMetadata({ params })` for dynamic values. No manual `<title>` tag and no effect that sets `document.title`.

```ts
export const metadata: Metadata = { title: 'Northstar Supply', description: '...' }
```

---

#### Q39. How do you debug a hydration mismatch?

**Answer.** Read the client/server diff in the error — it tells you which element and attribute differ. Check for `Date.now()`, random values, locale formatting, browser-only branches, invalid nesting, and extensions. Use `suppressHydrationWarning` only for genuinely external modifications on a specific element. Keep server and first client render deterministic.

---

### 6. TypeScript

#### Q40. What does TypeScript actually buy you in a React app?

**Answer.** It catches wrong prop names/types, wrong event handler signatures, missed null cases, and bad ref types at compile time instead of runtime. The biggest win in a large codebase is refactoring safety and self-documenting component APIs.

**In this repo.** `Product` and `CartLine` in both shops give every component a typed contract.

---

#### Q41. How do you type props, events and refs?

**Answer.**

```tsx
type CardProps = { product: Product; onSelect?: (id: string) => void }

function Card({ product, onSelect }: CardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const onChange = (e: ChangeEvent<HTMLInputElement>) => setText(e.target.value)
  const onSubmit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault() }
  return <div ref={ref}>...</div>
}
```

**Senior note.** Derive types instead of duplicating them: `ComponentProps<typeof Button>`, `ReturnType<typeof fn>`, etc.

---

#### Q42. `interface` vs `type`?

**Answer.** Both describe object shapes. `interface` can be merged/augmented and is idiomatic for public APIs and class-like contracts; `type` can express unions, intersections, mapped and conditional types. In modern React codebases `type` is common for props; consistency matters more than the choice.

---

#### Q43. `any` vs `unknown`?

**Answer.** `any` disables type checking. `unknown` is the safe top type: you must narrow it before use. At API boundaries parse JSON into `unknown` and validate/cast deliberately — this is how you avoid pretending untrusted data is typed.

---

#### Q44. How do you type a Redux store without writing state interfaces twice?

**Answer.** Infer them:

```ts
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppSelector = useSelector.withTypes<RootState>()
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
```

`PayloadAction<number>` types `action.payload` inside a slice. See `next-shop/lib/store.ts` (and `vite-shop`’s JS equivalent).

---

### 7. Senior-level judgement

#### Q45. How do you decide where state should live?

**Answer.** I ask three questions: who needs it, how often does it change, and is it derived? If one component needs it, keep it local. If siblings need it, lift it. If many distant components need a stable value, Context. If it changes frequently and needs tooling, Redux. If it can be computed from existing state, do not store it at all. Server-derived data in Next belongs on the server whenever possible.

---

#### Q46. Walk me through debugging "this component re-renders too much".

**Answer.** I confirm the re-render with a render counter or React DevTools Profiler, find what triggered it (own state, parent render, context change), then check prop identities — inline objects and functions are the usual culprits. I fix the cause first (move state down, split context, stabilize props), and only then consider `memo`. I measure after each change.

---

#### Q47. How do you structure a feature in a production React app?

**Answer.** By feature, not by file type: `features/cart/{components,hooks,types,api}`. Shared UI goes in a common `components/` folder. Keep data-fetching logic out of presentational components, keep types next to what they describe, and give each feature a single entry point. Both shop folders are deliberately small versions of this idea.

---

#### Q48. How do you keep a large app fast without premature optimization?

**Answer.** Architecture first: colocate state, avoid huge context values, paginate/virtualize long lists, keep heavy components behind route boundaries, and let the framework fetch on the server. Measure with the Profiler, fix the measured hotspot, then re-measure. Memoization is the last step, not the first.

---

#### Q49. How would you migrate a legacy client-only React app to Next.js?

**Answer.** Incrementally. First move static/SEO-critical pages to App Router routes and keep the rest in the old app behind a reverse proxy or rewrite. Then move data fetching out of effects into Server Components route by route. Adopt `'use client'` at the leaves; do not convert everything at once. Keep shared components framework-agnostic where possible and add tests around the navigation seams.

---

#### Q50. It works locally but breaks in production — what do you check first?

**Answer.** Differences between environments: environment variables, API URLs, StrictMode/behaviour that only appears in development, caching and revalidation, build-time vs request-time rendering, browser-only code running during SSR, and asset paths. For React specifically I check stale-closure effects and reliance on double-invoked dev behaviour that hides impurity.

---

## Final advice for interviews

Do not recite definitions. Explain **what you would do and why**, name the trade-off, and give a concrete example. Interviewers hire for judgement: knowing *when not* to use a tool (Redux, memoization, effects, refs) is more impressive than knowing the API.
