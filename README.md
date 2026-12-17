# ReactReloadedRevision

A study repository containing **the same mini e-commerce app built three times**, so you can compare plain React, Next.js and Redux Toolkit in real, working code.

| Folder | Stack | Run |
|---|---|---|
| [`vite-shop/`](vite-shop) | Vite + React + JSX (cart in Context) | `cd vite-shop && npm install && npm run dev` |
| [`next-shop/`](next-shop) | Next.js 16 (App Router) + JSX | `cd next-shop && npm install && npm run dev` |
| [`redux-shop/`](redux-shop) | Vite + React + JSX (cart in Redux Toolkit) | `cd redux-shop && npm install && npm run dev` |

All three apps have product listing, filtering/search, product details, a persistent cart, quantity controls and checkout. Vite runs on `http://localhost:5173`, Next on `http://localhost:3000` (Vite will use the next free port if both are running).

---

## Contents

- [Part 0 — Start here](#part-0--start-here)
  - [What to read, in what order](#what-to-read-in-what-order)
  - [The five mental models](#the-five-mental-models)
  - [How the three shops differ](#how-the-three-shops-differ)
- [Part 1 — Interview questions & answers](#part-1--interview-questions--answers)
  - [1. Core React](#1-core-react)
  - [2. State, rendering & effects](#2-state-rendering--effects)
  - [3. Architecture, context & performance](#3-architecture-context--performance)
  - [4. Advanced React](#4-advanced-react)
  - [5. Next.js](#5-nextjs)
  - [6. TypeScript](#6-typescript)
  - [7. Senior-level judgement](#7-senior-level-judgement)
- [Part 2 — Worked walkthroughs](#part-2--worked-walkthroughs)
  - [Walkthrough 1: from a click to a new UI](#walkthrough-1-from-a-click-to-a-new-ui)
  - [Walkthrough 2: why your cart total goes stale](#walkthrough-2-why-your-cart-total-goes-stale)
  - [Walkthrough 3: moving a component to the server](#walkthrough-3-moving-a-component-to-the-server)
  - [Walkthrough 4: debugging a hydration mismatch](#walkthrough-4-debugging-a-hydration-mismatch)
  - [Walkthrough 5: Context cart vs Redux cart](#walkthrough-5-context-cart-vs-redux-cart)
- [Part 3 — Cheat sheets](#part-3--cheat-sheets)
  - [When to use what](#when-to-use-what)
  - [Bug checklist](#bug-checklist)
  - [Practice exercises](#practice-exercises)
- [Final advice](#final-advice)

---

# Part 0 — Start here

## What to read, in what order

Do not read the projects top to bottom. Compare **one feature at a time**:

1. Open `vite-shop/src/main.jsx`, `next-shop/app/layout.jsx` and `redux-shop/src/main.jsx`. Ask: *who starts the app, and what wraps everything?*
2. Open `vite-shop/src/App.jsx` and `next-shop/app/page.jsx`. Ask: *where does the filter state live?* (`redux-shop/src/App.jsx` is the same pattern as Vite.)
3. Open `vite-shop/src/context/CartContext.jsx`, `next-shop/components/CartProvider.jsx` and `redux-shop/src/store/cartSlice.js`. This is the key comparison: **Context with a reducer** vs **Redux Toolkit with a slice**.
4. Open `vite-shop/src/components/ProductCard.jsx`, `next-shop/components/ProductCard.jsx` and `redux-shop/src/components/ProductCard.jsx`. Notice `useCart().add(id)` vs `dispatch(add(id))`, and that only the Next card is a Server Component.
5. Open `next-shop/app/api/checkout/route.js` and compare it with the simulated checkout inside both Vite drawers.

That is the whole repo in five comparisons.

---

## The five mental models

Almost every React question reduces to one of these. Learn them and the APIs become details.

### 1. UI is a function of state

```tsx
UI = f(state, props)
```

You never "change the screen". You change state, and React calls `f` again to produce a new description of the screen.

```tsx
// Imperative (jQuery style): find the node and mutate it
document.querySelector('#count')!.textContent = String(n + 1)

// Declarative (React): describe the snapshot and let React patch the DOM
<button onClick={() => setN(n + 1)}>{n}</button>
```

### 2. State is a snapshot, not a live variable

```tsx
const [n, setN] = useState(0)

function handle() {
  setN(n + 1)
  setN(n + 1)
  console.log(n) // logs 0 — n is frozen for THIS render
}
// after the next render, n === 1 (not 2!)
```

Use the functional form when the next value depends on the previous one:

```tsx
setN(c => c + 1)
setN(c => c + 1) // next render: 2
```

### 3. Data flows down, events flow up

```tsx
function Parent() {
  const [count, setCount] = useState(0)
  return <Child count={count} onIncrement={() => setCount(c => c + 1)} />
}

function Child({ count, onIncrement }: { count: number; onIncrement: () => void }) {
  return <button onClick={onIncrement}>{count}</button>
}
```

The child never owns the number. It receives the value and a way to request a change. This is why state shared by siblings must be lifted to their common parent.

### 4. Render must be pure

Given the same props/state, your component must return the same JSX and must not touch anything outside itself.

```tsx
// ❌ impure: mutates a prop
function Bad({ items }: { items: string[] }) {
  items.sort()
  return <ul>{items.map(i => <li key={i}>{i}</li>)}</ul>
}

// ✅ pure: copy first
function Good({ items }: { items: string[] }) {
  const sorted = [...items].sort()
  return <ul>{sorted.map(i => <li key={i}>{i}</li>)}</ul>
}
```

### 5. Server first, client only where needed (Next.js)

A Next App Router component is a Server Component by default. It can be `async` and await data, but it cannot use state, effects, event handlers or browser APIs. `'use client'` opts a file into the browser world.

```tsx
// app/products/page.jsx — Server Component
import AddToCartButton from '@/components/AddToCartButton'

export default async function Products() {
  const products = await getProducts() // runs on the SERVER
  return products.map(p => (
    <div key={p.id}>
      <h2>{p.name}</h2>                     {/* zero JS for this text */}
      <AddToCartButton id={p.id} />          {/* small client island */}
    </div>
  ))
}
```

---

## How the three shops differ

| Feature | Vite shop | Next shop | Redux shop |
|---|---|---|---|
| Entry point | `src/main.jsx` → `createRoot` | `app/layout.jsx`, hydration automatic | `src/main.jsx` → `createRoot` + `<Provider>` |
| Catalog | `src/data/products.js` (sync) | `lib/products.js` (`async`) | `src/data/products.js` (sync) |
| Filtering | `useState` in `App.jsx` | URL `?category=` + `await searchParams` | `useState` in `App.jsx` |
| Product detail | modal | `app/products/[id]/page.jsx` | modal |
| Cart state | Context + `useReducer` | Context + `'use client'` | Redux Toolkit slice + store |
| State consumers | `useCart()` | `useCart()` | `useAppSelector()` / `useAppDispatch()` |
| Derived values | `useMemo` in provider | `useMemo` in provider | memoized `createSelector` selectors |
| Persistence | `useEffect` → localStorage | `useEffect` → localStorage | `store.subscribe` → localStorage |
| Product card | all client | server card + client button | all client |
| Checkout | simulated with `setTimeout` | real `POST /api/checkout` | simulated with `setTimeout` |
| Metadata | `<title>` in `index.html` | `export const metadata` | `<title>` in `index.html` |

**Context vs Redux, in one line:** Context + `useReducer` is a local state machine shared through a provider; Redux is a single external store with dispatch, typed hooks, devtools and memoized selectors. Both are valid — the Redux version makes state transitions explicit and observable, at the cost of more files.

---

# Part 1 — Interview questions & answers

> Each answer follows the same shape: **what it is → how it works → a concrete example → the trade-off I would mention in an interview**. `In this repo` points to a file you can open.

## 1. Core React

### Q1. What problem does React solve?

**Answer.** React lets you describe UI as a pure function of data: `UI = f(state, props)`. Instead of finding DOM nodes and mutating them step by step, you return a description of the UI and React reconciles it with what is on screen. The real value is not "the virtual DOM" — it is the component model: isolated pieces with their own state, composed into a tree, with one-way data flow.

**Example — the same feature, two styles:**

```tsx
// Imperative: you own every step
const btn = document.querySelector('#btn')!
btn.addEventListener('click', () => {
  const el = document.querySelector('#count')!
  el.textContent = String(Number(el.textContent) + 1)
})

// Declarative: you own the data, React owns the DOM
function Counter() {
  const [n, setN] = useState(0)
  return <button id="btn" onClick={() => setN(n + 1)}><span id="count">{n}</span></button>
}
```

**Senior note.** If you think in *steps*, React feels restrictive. If you think in *snapshots*, it feels obvious. The "why didn't my state update?" questions all come from the imperative mental model leaking in.

---

### Q2. What is JSX and what does it compile to?

**Answer.** JSX is syntax sugar for `React.createElement` / the automatic JSX runtime. It is still JavaScript.

```jsx
const card = <ProductCard name={product.name} style={{ color: 'red' }} />

// roughly compiles to:
jsx(ProductCard, { name: product.name, style: { color: 'red' } })
```

Four rules worth memorising:

| JSX | Reason |
|---|---|
| `{expression}` for JS | Only expressions, not `if` / `for` statements |
| `className`, not `class` | `class` is a JS reserved word |
| `style={{ color: 'red' }}` | Double braces: outer = JS expression, inner = object |
| One root element | Use `<>...</>` for siblings |

**Worked trap:**

```tsx
const count = 0
// ❌ renders the text "0" in the DOM
{count && <Badge>{count}</Badge>}
// ✅ renders nothing
{count > 0 && <Badge>{count}</Badge>}
// ✅ also fine
{Boolean(count) && <Badge>{count}</Badge>}
```

**Senior note.** A `map()` returning JSX is just an expression, so lists work naturally inside `{}`.

---

### Q3. Why must component names start with a capital letter?

**Answer.** React uses case to tell a component from a DOM tag. `<Greeting />` is a reference to the variable `Greeting`; `<greeting />` is treated as a custom HTML element.

```tsx
function Greeting() { return <h1>Hi</h1> }

<Greeting />  // ✅ calls your function
<greeting />  // ❌ creates <greeting> DOM element, React warns
```

Lowercase tags are fine for real web components (`<my-widget>`), just not for React components.

---

### Q4. What are props and `children`? Why are props read-only?

**Answer.** Props are inputs from a parent. Data flows down only; a child cannot change a prop, it can only call a callback the parent gave it. `children` is the special prop containing whatever was nested between the tags.

```tsx
// Parent
<Panel title="Details">
  <p>Any content at all</p>
  <button>Save</button>
</Panel>

// Child
function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className="panel-body">{children}</div>
    </section>
  )
}
```

**Why read-only?** Because the parent is the source of truth. If a child could mutate a prop, you would no longer know which component owns the value.

```tsx
// ❌ never do this
function Bad({ items }) { items.push('x'); return ... }

// ✅ ask the parent to change it
function Good({ items, onAdd }) {
  return <button onClick={() => onAdd('x')}>Add</button>
}
```

**In this repo.** `ProductCard` receives a typed `product` prop; `Header` receives an `onCartClick` callback from `App`.

---

### Q5. What is a Fragment and when do you need the keyed form?

**Answer.** A Fragment groups siblings without adding a DOM node.

```tsx
// Shorthand — no attributes allowed
function Row() {
  return <><td>A</td><td>B</td></>
}

// Full form — needed when a key is required (inside a list)
items.map(item => (
  <React.Fragment key={item.id}>
    <dt>{item.term}</dt>
    <dd>{item.description}</dd>
  </React.Fragment>
))
```

**Why it matters:** an extra `<div>` inside a `<table>` is invalid HTML; browsers silently "repair" the DOM and React then gets confused. Fragments keep the DOM clean.

---

### Q6. What patterns do you use for conditional rendering?

**Answer.** Plain JavaScript, because JSX is JavaScript.

```tsx
// 1. Ternary — exactly one of two branches
{user ? <Dashboard user={user} /> : <Login />}

// 2. && — render or render nothing
{unread > 0 && <Badge>{unread}</Badge>}

// 3. Early return — guards, keeps the happy path flat
if (!product) return <NotFound />
if (loading) return <Spinner />
return <ProductDetail product={product} />

// 4. Variable — when the choice is complex
let content
if (status === 'error') content = <Error />
else if (status === 'loading') content = <Spinner />
else content = <List items={items} />
return <div>{content}</div>
```

**The state trap:** conditional rendering *unmounts* the hidden component, so its local state dies.

```tsx
{show && <Form />} // typing in Form is lost when show becomes false
```

If you must preserve state, keep it mounted and hide with CSS (`display: none`), or lift the state up.

---

### Q7. Why are list keys important? Why is the array index usually wrong?

**Answer.** Keys are identity hints React uses to match elements between renders. With a stable id, React knows "this row is still product p3". With an index, React thinks "row 0 is row 0" even after the data moved.

**Full failure scenario:**

```tsx
function List() {
  const [todos, setTodos] = useState([
    { id: 'a', text: 'A' },
    { id: 'b', text: 'B' },
  ])

  return <>
    <button onClick={() => setTodos([{ id: 'new', text: 'New' }, ...todos])}>
      Insert at top
    </button>
    {todos.map((todo, index) => (
      <Row key={index} text={todo.text} />   {/* ❌ index */}
    ))}
  </>
}

function Row({ text }: { text: string }) {
  const [draft, setDraft] = useState(text) // local state
  return <input value={draft} onChange={e => setDraft(e.target.value)} />
}
```

**What happens:** type "A edited" into the first input, then click *Insert at top*. React matches by key `0`, so it reuses the old component instance — now "A edited" appears next to the **New** todo. State followed the position, not the item.

```tsx
{todos.map(todo => <Row key={todo.id} text={todo.text} />)} {/* ✅ stable */}
```

**Senior note.** Keys only need to be unique among siblings. An index is acceptable for static, never-reordered lists (like a fixed list of tabs).

---

### Q8. Is the Virtual DOM always fast? What is reconciliation?

**Answer.** On each render React builds a JSX tree, compares it with the previous tree, and patches the real DOM only where things differ. That comparison has a cost.

**Example:** changing one row's text in a 10,000-row table still creates and compares 10,000 elements. The fix is not `memo`, it is rendering fewer rows (virtualization/pagination) or moving the work to the server.

**Senior note.** "React is fast" is a starting point, not a guarantee. Profile before optimising.

---

## 2. State, rendering & effects

### Q9. How is state different from a variable or a ref?

**Answer.**

| | Recreated each render? | Triggers re-render? | Use for |
|---|---|---|---|
| `const x = ...` | yes | no | derived values |
| `useState` | no (React keeps it) | **yes** | data the user sees |
| `useRef` | no | **no** | DOM nodes, bookkeeping |

```tsx
const [count, setCount] = useState(0)   // visible → state
const inputRef = useRef<HTMLInputElement>(null) // DOM access → ref
const renders = useRef(0)               // debug counter → ref
renders.current += 1                    // does not re-render
```

---

### Q10. What does "state is a snapshot" mean? Give an example.

**Answer.** Each render captures a frozen version of state. Handlers created in that render close over that version.

```tsx
const [n, setN] = useState(0)

function handleClick() {
  setN(n + 1)     // uses the n from THIS render (0)
  setN(n + 1)     // still uses 0
  console.log(n)  // logs 0
}
// next render: n = 1
```

**Fix:**

```tsx
function handleClick() {
  setN(c => c + 1)
  setN(c => c + 1)
}
// next render: n = 2
```

**In this repo.** Every increment uses the functional form: `setCount(c => c + 1)` in `vite-shop/src/App.jsx` and the reducer in `CartContext.jsx`.

---

### Q11. What happens when you call a state setter?

**Answer.**

1. React queues the update.
2. Several updates in the same handler are **batched**.
3. React calls your component function again with the new state.
4. React diffs the new JSX against the previous one.
5. React patches the DOM only where needed.

You never get the new value on the next line. If you need to react to the change, use an effect — but first ask whether you really do; most "reactions" are derived values that can be computed during render.

---

### Q12. When does a component render? Walk me through it.

**Answer.** On mount, on its own state change, on a prop change, or when its parent re-renders.

```tsx
function Parent() {
  const [count, setCount] = useState(0)
  return <>
    <button onClick={() => setCount(c => c + 1)}>+</button>
    <Child value="fixed" />
  </>
}

function Child({ value }: { value: string }) {
  console.log('child rendered')
  return <p>{value}</p>
}
```

Click the button: `Parent` re-renders → `Child` re-renders **even though its prop did not change**, because React re-renders children by default. Wrapping `Child` in `memo` would skip it (see Q22).

**Senior note.** "Render" means React called your function, not that the DOM changed.

---

### Q13. What does "pure component" mean and why does StrictMode render twice?

**Answer.** Pure = same inputs → same output, no side effects during render.

**Impure example:**

```tsx
let renderCount = 0

function Bad() {
  renderCount += 1          // ❌ writes to the outside world
  return <p>{renderCount}</p>
}
```

In development StrictMode calls `Bad` twice, so the UI shows `2` for one logical render. That is the point: it exposes the impurity before production.

**Another classic:**

```tsx
function Bad({ items }: { items: string[] }) {
  items.sort() // ❌ mutates a prop — parent data changes during render
  return <ul>{items.map(i => <li key={i}>{i}</li>)}</ul>
}

function Good({ items }: { items: string[] }) {
  const sorted = [...items].sort() // ✅ copy, then mutate the copy
  return <ul>{sorted.map(i => <li key={i}>{i}</li>)}</ul>
}
```

**Side effects belong in event handlers or `useEffect`**, never in render.

---

### Q14. What are the Rules of Hooks and why do they exist?

**Answer.** Call hooks at the top level of a component or custom hook — never inside conditions, loops or nested functions.

```tsx
function Bad({ user }: { user: User | null }) {
  if (user) {
    const [x, setX] = useState(0) // ❌ conditional hook
  }
  return null
}
```

**Why it breaks:** React stores hook state by *call order*. On the first render (user exists) hook #0 is `x`. On the next render (user is null) there is no hook #0 — React either errors or attaches the wrong state to the wrong hook.

**Valid refactor:**

```tsx
function Good({ user }: { user: User | null }) {
  const [x, setX] = useState(0) // always called
  if (!user) return null
  return <p>{x}</p>
}
```

Loops are equally forbidden — which is why you cannot `useState` inside `items.map()`. Extract a child component instead.

---

### Q15. When do you choose `useReducer` over `useState`?

**Answer.** When state has multiple sub-values, many different actions, or complex transition logic you want in one testable pure function.

**Before (setters everywhere):**

```tsx
const [items, setItems] = useState([])
const [loading, setLoading] = useState(false)
const [error, setError] = useState(null)

async function load() {
  setLoading(true); setError(null)
  try { setItems(await api.get()) }
  catch (e) { setError(e) }
  finally { setLoading(false) }
}
```

**After (one reducer):**

```tsx
type State = { items: Product[]; loading: boolean; error: string | null }
type Action =
  | { type: 'load' }
  | { type: 'success'; items: Product[] }
  | { type: 'failure'; error: string }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'load':    return { ...state, loading: true, error: null }
    case 'success': return { items: action.items, loading: false, error: null }
    case 'failure': return { ...state, loading: false, error: action.error }
  }
}

const [state, dispatch] = useReducer(reducer, { items: [], loading: false, error: null })
```

The benefit is that all transitions live in one pure function you can unit-test without rendering anything.

**In this repo.** `CartContext.jsx` uses a reducer for add/increase/decrease/remove/clear.

---

### Q16. What is `useEffect` actually for? Show a dependency bug.

**Answer.** Synchronising with systems outside React: timers, subscriptions, event listeners, browser APIs. The dependency array lists every reactive value the effect reads.

**Bug — stale closure:**

```tsx
useEffect(() => {
  const id = setInterval(() => {
    console.log(count) // always logs 0
  }, 1000)
  return () => clearInterval(id)
}, []) // ❌ count was captured on mount
```

**Fix 1 — add the dependency:**

```tsx
useEffect(() => {
  const id = setInterval(() => console.log(count), 1000)
  return () => clearInterval(id)
}, [count]) // ✅ restarts the timer whenever count changes
```

**Fix 2 — functional update (better for this case):**

```tsx
useEffect(() => {
  const id = setInterval(() => setSeconds(s => s + 1), 1000)
  return () => clearInterval(id)
}, [])
```

**Missing cleanup:**

```tsx
useEffect(() => {
  window.addEventListener('resize', handler) // ❌ never removed
}, [])
```

The listener is added again on every mount and never removed → leaks and duplicate calls. Always return `() => window.removeEventListener('resize', handler)`.

**Senior note.** Do not fetch initial page data in an effect when a framework can fetch on the server. Do not use an effect to transform data for rendering — compute it during render.

---

### Q17. `useEffect` vs `useLayoutEffect`?

**Answer.**

| | When it runs | Blocks paint? | Use for |
|---|---|---|---|
| `useEffect` | after paint | no | most side effects |
| `useLayoutEffect` | after DOM mutation, before paint | yes | measuring layout, avoiding flicker |

```tsx
useLayoutEffect(() => {
  const h = ref.current!.getBoundingClientRect().height
  setHeight(h) // positioned correctly before the user sees it
}, [])
```

**Senior note.** `useLayoutEffect` can warn during SSR because there is no layout to measure on the server. Prefer CSS animations over measuring with JS when you can.

---

## 3. Architecture, context & performance

### Q18. When would you use a ref instead of state?

**Answer.** For DOM access and for mutable values that should not cause a render.

```tsx
function FocusDemo() {
  const inputRef = useRef<HTMLInputElement>(null)
  const previous = useRef<string>('')

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  return <input ref={inputRef} />
}
```

**Previous value pattern:**

```tsx
function usePrevious<T>(value: T) {
  const ref = useRef<T>(value)
  useEffect(() => { ref.current = value }, [value])
  return ref.current // value from the previous render
}
```

**Senior note.** Anything visible on screen must be state. If you put it in a ref, React does not know it changed and will not re-render.

---

### Q19. What is prop drilling and how does Context fix it? What is the cost?

**Answer.** Prop drilling is passing data through components that do not care about it:

```tsx
<App user={user}>
  <Layout user={user}>
    <Sidebar user={user}>
      <Avatar user={user} /> {/* only this one needs it */}
    </Sidebar>
  </Layout>
</App>
```

**Context version:**

```tsx
const UserContext = createContext<User | null>(null)

function App() {
  const [user] = useState(currentUser)
  return (
    <UserContext.Provider value={user}>
      <Layout><Sidebar><Avatar /></Sidebar></Layout>
    </UserContext.Provider>
  )
}

function Avatar() {
  const user = useContext(UserContext)
  return user ? <img src={user.avatar} /> : null
}
```

**The cost — new object identity:**

```tsx
// ❌ new object on every render → every consumer re-renders
<UserContext.Provider value={{ user, theme }}>
```

```tsx
// ✅ stable identity
const value = useMemo(() => ({ user, theme }), [user, theme])
<UserContext.Provider value={value}>
```

**Senior note.** Even with a memoized value, *all* consumers re-render when the value changes. Split high-frequency state (e.g. a live counter) away from low-frequency state (theme, user). Do not use Context as a global state bus.

**In this repo.** `CartProvider` in both shops is a Context + reducer; it is deliberately the only shared client state.

---

### Q20. When do you use local state, Context, or Redux?

**Answer.**

| Situation | Choice | Example in this repo |
|---|---|---|
| One component needs it | local `useState` | filter/search in `vite-shop/src/App.jsx` |
| Two siblings need it | lift to common parent | `CartProvider` wraps both `Header` and cart view |
| Many distant components, rarely changes | Context | theme/user pattern |
| Complex, frequent, needs devtools/audit | Redux Toolkit | original tutorial version used slices; shop uses Context to stay small |

**Senior note.** Using Redux for a boolean `isModalOpen` is over-engineering. Using local state for data needed on five routes is under-engineering. Match the tool to the scope.

---

### Q21. What is Redux Toolkit and why is mutation inside a slice safe?

**Answer.** `createSlice` generates actions + reducer; `configureStore` sets up middleware and DevTools. Inside a slice you write code that *looks* mutating, but Immer turns it into an immutable update.

```ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

const slice = createSlice({
  name: 'cart',
  initialState: { items: [] as CartLine[] },
  reducers: {
    add(state, action: PayloadAction<string>) {
      // looks like mutation, produces a NEW state object
      state.items.push({ productId: action.payload, quantity: 1 })
    },
    remove(state, action: PayloadAction<string>) {
      state.items = state.items.filter(i => i.productId !== action.payload)
    },
  },
})
```

Without Immer you would write `return { ...state, items: [...state.items, ...] }`. Same result, more noise.

**In this repo.** `redux-shop/src/store/cartSlice.js` is exactly this pattern: `add`, `increase`, `decrease`, `remove`, `clear`, plus a `hydrate` action. Compare it with the hand-written reducer inside `vite-shop/src/context/CartContext.jsx` — same transitions, but RTK generates the action creators for you.

**Senior note.** Reducers must still be pure: no fetch, no `Date.now()`, no side effects. The mutation is only syntactic sugar (Immer).

---

### Q22. What do `React.memo`, `useMemo`, `useCallback` do? When *not* to use them?

**Answer.**

```tsx
// 1. memo — skip re-render when props are shallow-equal
const ProductCard = memo(function ProductCard({ product }: Props) { ... })

// 2. useMemo — cache a computed VALUE
const total = useMemo(() =>
  items.reduce((sum, i) => sum + i.price * i.qty, 0), [items])

// 3. useCallback — cache a FUNCTION identity
const handleAdd = useCallback((id: string) => dispatch({ type: 'add', id }), [dispatch])
```

**When not to:**

- The computation is cheap (`a + b`) — caching costs more than computing.
- You have not measured a problem.
- Props are inline objects/functions that change identity every render anyway.

**Senior note.** These are escape hatches, not defaults. React 19's Compiler automates much of this, but it still requires pure components and correct hook usage.

---

### Q23. I wrapped a child in `memo` but it still re-renders. Why?

**Answer.** Shallow comparison compares references. Inline literals are new references every render.

```tsx
// ❌ memo does nothing here
<MemoChild options={{ color: 'red' }} onClick={() => add(id)} />

// ✅ stable references
const options = useMemo(() => ({ color: 'red' }), [])
const handleClick = useCallback(() => add(id), [add, id])
<MemoChild options={options} onClick={handleClick} />
```

Other reasons a memoized child still re-renders:
- its own state changed;
- a context it consumes changed;
- its parent passed a genuinely different prop.

**Senior note.** Often the better fix is to restructure: pass `color="red"` instead of an `options` object, or move the state into the child so the parent stops rendering it at all.

---

### Q24. What is lifting state up / state colocation?

**Answer.** Keep state as close as possible to where it is used; move it up only when a sibling needs it.

```tsx
function Parent() {
  const [shared, setShared] = useState('')
  return <>
    <InputA value={shared} onChange={setShared} />
    <InputB value={shared} onChange={setShared} />
    <Preview value={shared} />
  </>
}
```

Do **not** store values you can derive:

```tsx
// ❌ two sources of truth — total can go stale
const [items, setItems] = useState([])
const [total, setTotal] = useState(0)

// ✅ derive it
const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)
```

**In this repo.** `CartProvider` is the common parent for the header count and the cart view.

---

### Q25. What is a custom hook and when should you extract one?

**Answer.** A function starting with `use` that calls other hooks. Extract when logic is reused or when it makes a component easier to read.

```ts
function useToggle(initial = false) {
  const [on, setOn] = useState(initial)
  const toggle = useCallback(() => setOn(v => !v), [])
  return [on, toggle] as const
}

// usage
const [open, toggleOpen] = useToggle(false)
```

A more substantial one:

```ts
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) as T : initial
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue] as const
}
```

**Senior note.** Custom hooks still follow the Rules of Hooks — call them at the top level only.

---

## 4. Advanced React

### Q26. What is a Portal and where do you use one?

**Answer.** `createPortal` renders children into a different DOM node while keeping the React tree unchanged.

```tsx
function Modal({ children, onClose }: Props) {
  return createPortal(
    <div className="backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.getElementById('portal-root')!
  )
}
```

Use for modals, dropdowns, tooltips and toasts that must escape `overflow: hidden` or stacking contexts.

**Senior note.** Events bubble according to the **React tree**, not the DOM tree. Context and state work normally across a portal — that is the whole point.

---

### Q27. What is Suspense and what can it suspend for?

**Answer.** Suspense shows a fallback while part of the tree is not ready.

```tsx
const ProductDetail = lazy(() => import('./ProductDetail'))

<Suspense fallback={<p>Loading details…</p>}>
  <ProductDetail id={id} />
</Suspense>
```

This splits `ProductDetail` into a separate JS chunk downloaded on demand.

**Senior note.** In plain React, data fetched in `useEffect` does not suspend. Suspense for data requires a framework or data layer integrated with it (Next.js, Relay). Do not build your own suspense cache casually.

---

### Q28. What is hydration and what causes hydration errors?

**Answer.** Hydration is React attaching to server-rendered HTML instead of rebuilding it. The first client render must produce exactly the same markup as the server.

**The error you actually saw in this project:**

```diff
<RootLayout>
  <html
    lang="en"
-   data-darkreader-mode="dynamic"
-   data-darkreader-scheme="dark"
-   data-darkreader-proxy-injected="true"
  >
```

Dark Reader injected those attributes into `<html>` before React hydrated. React saw attributes on the client that were absent on the server and reported a mismatch.

**Other common causes:**

| Cause | Example |
|---|---|
| Browser-only branch | `if (typeof window !== 'undefined')` in render |
| Non-deterministic values | `Date.now()`, `Math.random()` |
| Locale formatting | `new Date().toLocaleString()` on server vs client |
| Invalid nesting | `<div>` inside `<p>`, `<a>` inside `<a>` |
| Extensions | Dark Reader, translators, password managers |

**The fix we applied:**

```tsx
<html lang="en" suppressHydrationWarning>
```

Per Next's docs this applies one level deep and React will not patch mismatched text — use it only for genuinely external modifications. The cleaner alternative for a personal machine is to disable the extension for `localhost`.

---

### Q29. Server Components vs Client Components?

**Answer.**

| | Server Component | Client Component (`'use client'`) |
|---|---|---|
| Where it runs | server only | server pre-render + browser hydration |
| Can be `async` | yes | no |
| State / effects / events | no | yes |
| Browser APIs | no | yes |
| JS shipped for itself | zero | yes |
| Data access | direct DB/API access | must call an API |

**Allowed and forbidden:**

```tsx
// ✅ Server importing Client
// app/page.jsx (server)
import AddToCartButton from '@/components/AddToCartButton' // has 'use client'

// ✅ Server content passed as children into a Client wrapper
<ClientShell><ServerRenderedList /></ClientShell>

// ❌ Client importing Server
'use client'
import { getProducts } from '@/lib/server-only-data' // not allowed
```

**In this repo.** `next-shop/components/ProductCard.jsx` is server; `AddToCartButton.jsx` and `CartProvider.jsx` are client.

---

### Q30. What are Server Actions?

**Answer.** Async functions marked `'use server'` callable directly from forms or client components. They run on the server, so validation and writes live with your server code.

```ts
// app/items/actions.js
'use server'
import { revalidatePath } from 'next/cache'

export async function addItem(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim()
  if (!name) return                 // never trust the client
  // await db.item.create({ name })
  revalidatePath('/items')
}
```

```tsx
// app/items/page.jsx (Server Component)
<form action={addItem}>
  <input name="name" />
  <button type="submit">Add</button>
</form>
```

**Senior note.** Still validate and authorise on the server. Use a Route Handler instead when external clients (mobile app, webhooks, third parties) need a real HTTP endpoint. The shop uses `POST /api/checkout`; the tutorial version used a Server Action.

---

### Q31. React 19 APIs you should know: `useActionState`, `useOptimistic`, `use`.

**Answer.**

```tsx
// useActionState — form result + pending state
const [error, formAction, pending] = useActionState(
  async (_prev: string | null, formData: FormData) => {
    const email = String(formData.get('email') ?? '')
    return email.includes('@') ? null : 'Invalid email'
  },
  null,
)

<form action={formAction}>
  <input name="email" />
  <button disabled={pending}>{pending ? 'Saving…' : 'Save'}</button>
  {error && <p>{error}</p>}
</form>
```

```tsx
// useOptimistic — show the result now, roll back if it fails
const [optimisticItems, addOptimistic] = useOptimistic(items, (current, newItem) => [
  ...current, newItem,
])

async function submit(item) {
  addOptimistic(item)       // instant UI
  try { await save(item) }  // server confirms
  catch { /* React discards the optimistic value */ }
}
```

`use()` reads a promise or context during render and suspends until it resolves.

**Senior note.** Optimistic UI is for operations that usually succeed and are safe to reverse. Always show a failure state.

---

### Q32. Will React Compiler replace `useMemo` / `useCallback`?

**Answer.** It automates most manual memoisation at build time, but it cannot fix impure components, bad hook usage or poor state architecture. You still need to understand *why* something re-renders.

**Senior note.** The Compiler is an optimisation, not a substitute for the mental models in Part 0.

---

## 5. Next.js

### Q33. App Router vs Pages Router?

**Answer.** App Router (`app/`) is the current model: nested layouts, Server Components by default, co-located loading/error files, route handlers, streaming. Pages Router (`pages/`) is the older client-first model with `getServerSideProps` / `getStaticProps`.

**Senior note.** New features land in App Router first. For a new project, choose App Router. This repo's `next-shop` uses it.

---

### Q34. What do `layout.jsx`, `page.jsx`, `loading.jsx` and `error.jsx` do?

**Answer.**

```
app/
├── layout.jsx                 shared shell for all routes (does NOT re-render on navigation)
├── page.jsx                   the / route
├── loading.jsx                Suspense fallback while the segment loads
├── error.jsx                  error boundary (must be 'use client', receives reset)
├── cart/
│   └── page.jsx               /cart
└── products/
    └── [id]/page.jsx          /products/:id
```

```tsx
// app/error.jsx
'use client'
export default function Error({ error, reset }: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <>
    <h2>Something went wrong</h2>
    <p>{error.message}</p>
    <button onClick={reset}>Try again</button>
  </>
}
```

**Senior note.** Layouts preserve state across child navigation — put providers and nav there, not in pages.

---

### Q35. How do dynamic routes work, and why is `params` a Promise?

**Answer.**

```tsx
// app/products/[id]/page.jsx
type Props = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return products.map(p => ({ id: p.id })) // pre-render these at build time
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const product = await getProduct(id)
  return { title: product?.name ?? 'Not found' }
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params
  const product = await getProduct(id)
  if (!product) notFound()
  return <h1>{product.name}</h1>
}
```

`params` and `searchParams` are Promises in current Next because the router can resolve them asynchronously while streaming. `await` them before use.

---

### Q36. How does data fetching change for a React developer moving to Next?

**Answer.**

**Vite (client):**

```tsx
function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(data => {
      setProducts(data); setLoading(false)
    })
  }, [])
  if (loading) return <Spinner />
  return <List items={products} />
}
```

**Next (server):**

```tsx
export default async function Products() {
  const products = await getProducts()
  return <List items={products} />
}
```

Same UI, no client state, no effect, no loading flash — HTML arrives with content already in it. Client fetching is still right for user-specific data after mount (e.g. live notifications).

---

### Q37. Route Handler vs Server Action?

**Answer.**

```ts
// Route Handler — real HTTP endpoint
// app/api/checkout/route.js
export async function POST(request: Request) {
  const body = await request.json()
  if (!body.name || !body.lines?.length) {
    return NextResponse.json({ error: 'Invalid order' }, { status: 400 })
  }
  return NextResponse.json({ orderId: generateId() }, { status: 201 })
}
```

```ts
// Server Action — UI mutation, no endpoint needed
'use server'
export async function toggleItem(id: string) {
  await db.items.toggle(id)
  revalidatePath('/items')
}
```

| Use | Tool |
|---|---|
| Form / button mutation in your own UI | Server Action |
| External clients, webhooks, mobile apps | Route Handler |
| Need explicit status codes / REST contract | Route Handler |

---

### Q38. How do you handle metadata and SEO?

**Answer.**

```ts
// app/layout.jsx — shared defaults
export const metadata: Metadata = {
  title: { default: 'Northstar Supply', template: '%s | Northstar Supply' },
  description: 'A tiny shop built to study Next.js.',
}

// app/products/[id]/page.jsx — dynamic
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const product = await getProduct(id)
  return { title: product?.name ?? 'Product not found' }
}
```

No manual `<title>` tag and no `document.title` effect.

---

### Q39. How do you debug a hydration mismatch?

**Answer.**

1. Read the **client/server diff** in the error — it names the exact element and attribute.
2. Check for the five causes in Q28.
3. If it is an extension/3rd-party mutation on one element, add `suppressHydrationWarning` there.
4. If it is your own code, make the first client render deterministic (move browser-only work into `useEffect` or a client-only component).
5. Re-test with extensions disabled to confirm the source.

**In this repo.** See Walkthrough 4 for the exact Dark Reader case.

---

## 6. TypeScript

> **Note:** all three projects in this repo are now plain **JavaScript + JSX**. This section is kept as interview reference — its code samples deliberately use TypeScript syntax, but the ideas (typed props, `unknown` at API boundaries, inferred store types) are worth knowing even in a JS codebase.

### Q40. What does TypeScript buy you in a React app?

**Answer.** It catches wrong prop names/types, wrong event signatures, missed null cases and bad ref types at compile time. In a large codebase the biggest win is refactoring safety: rename a prop and every usage lights up.

**In this repo.** `Product` and `CartLine` in both shops are the shared contracts for every component.

---

### Q41. How do you type props, events, hooks and refs?

**Answer.**

```tsx
import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'

type PanelProps = {
  title: string
  children?: ReactNode
  onSelect?: (id: string) => void
}

function Panel({ title, children, onSelect }: PanelProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [text, setText] = useState('')

  const onChange = (e: ChangeEvent<HTMLInputElement>) => setText(e.target.value)
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSelect?.(text)
  }

  return (
    <div ref={ref}>
      <h2>{title}</h2>
      {children}
      <form onSubmit={onSubmit}><input value={text} onChange={onChange} /></form>
    </div>
  )
}
```

**Derive types instead of repeating them:**

```ts
type ButtonProps = ComponentProps<'button'>
type ProductFromApi = Awaited<ReturnType<typeof getProduct>>
```

---

### Q42. `interface` vs `type`?

**Answer.** Both describe object shapes. `interface` supports declaration merging and reads nicely for public APIs; `type` supports unions, intersections and mapped/conditional types.

```ts
type Status = 'idle' | 'loading' | 'success' | 'error' // only `type` can do this
type Result = { ok: true; data: Product } | { ok: false; error: string }
```

**Senior note.** Be consistent within a codebase; that matters more than which one you pick.

---

### Q43. `any` vs `unknown`?

**Answer.** `any` turns off type checking. `unknown` is safe but must be narrowed before use.

```ts
const data: unknown = await response.json()

// ❌ cannot use data.products directly
// ✅ narrow deliberately
if (
  typeof data === 'object' && data !== null &&
  'products' in data && Array.isArray(data.products)
) {
  const products = data.products as Product[]
}
```

**Senior note.** At API boundaries, prefer runtime validation (Zod, Valibot) over blind casts. `unknown` forces you to think about untrusted data.

---

### Q44. How do you type a Redux store without duplicating state types?

**Answer.**

```ts
export const store = configureStore({ reducer: { counter: counterReducer } })

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const useAppSelector = useSelector.withTypes<RootState>()
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()

// slice
incrementBy: (state, action: PayloadAction<number>) => {
  state.value += action.payload // payload is number, not any
}
```

**In this repo.** `redux-shop/src/store/{index,hooks,selectors}.js` put all of this together: inferred `RootState`/`AppDispatch`, typed hooks, and memoized selectors for `items`, `count` and `subtotal`.

---

## 7. Senior-level judgement

### Q45. How do you decide where state should live?

**Answer.** Ask four questions:

1. **Who needs it?** One component → local. Siblings → lift. Distant components → Context/Redux.
2. **How often does it change?** Frequent changes in Context cause broad re-renders.
3. **Is it derived?** If it can be computed from existing state, do not store it.
4. **Does the server already have it?** In Next, prefer server data over a client copy.

**Example:** the cart count is derived from `items`; we do not store it separately. The filter in the Vite shop is local because only `App` uses it; in Next it lives in the URL because links need to be shareable.

---

### Q46. Walk me through debugging "this component re-renders too much".

**Answer.**

1. Confirm it: React DevTools Profiler or a `useRef` counter.
2. Identify the trigger: own state, parent render, or context change.
3. Inspect props: look for inline objects/arrays/functions changing identity.
4. Fix the cause first: move state down, split context, stabilise references, derive instead of store.
5. Only then consider `memo`/`useMemo`/`useCallback`.
6. Re-measure.

**Example diagnostic:**

```tsx
const renders = useRef(0)
renders.current += 1
console.log('CartView render', renders.current)
```

---

### Q47. How do you structure a feature in a production React app?

**Answer.** By feature, not by file type:

```
src/features/cart/
├── components/CartDrawer.jsx
├── hooks/useCartTotals.js
├── types.js
└── api/checkout.js
```

Shared, genuinely reusable UI goes in `src/components/`. Keep data access out of presentational components, and give each feature one entry point. Both shops are deliberately small versions of this structure.

---

### Q48. How do you keep a large app fast without premature optimisation?

**Answer.** Architecture first: colocate state, avoid huge context values, virtualise long lists, keep heavy code behind route boundaries, and fetch on the server where possible. Then profile, fix the measured hotspot, re-measure. Memoisation is the last step, not the first.

---

### Q49. How would you migrate a legacy client-only React app to Next.js?

**Answer.**

| Phase | Work |
|---|---|
| 1 | Add App Router alongside the existing app; route static/SEO-critical pages through it |
| 2 | Move data fetching from effects into Server Components, one route at a time |
| 3 | Add `'use client'` only at interactive leaves; keep shared components framework-agnostic |
| 4 | Replace client-side mutations with Server Actions or Route Handlers |
| 5 | Move metadata, loading and error handling into Next conventions |
| 6 | Remove the old entry point once all routes are migrated |

Test navigation seams carefully — that is where the two worlds meet.

---

### Q50. It works locally but breaks in production — what do you check first?

**Answer.**

- Environment variables and API base URLs.
- Code that only works because StrictMode double-invokes in dev (impurity hiding).
- Caching / revalidation differences.
- Build-time vs request-time rendering (a value computed at build is frozen).
- Browser-only code (`window`, `localStorage`) running during SSR.
- Asset paths and redirects.
- Hydration-affecting extensions/differences (Q28).

**Example:** `const startedAt = Date.now()` at module scope is evaluated at build time on the server and at page load in the browser — two different values, leading to hydration mismatch or stale data.

---

# Part 2 — Worked walkthroughs

## Walkthrough 1: from a click to a new UI

Let's trace `Add to cart` in `vite-shop`.

**Code:**

```tsx
// ProductCard.jsx
const { add } = useCart()
<button onClick={() => add(product.id)}>Add to cart</button>

// CartContext.jsx
add: (id) => dispatch({ type: 'add', id }),
```

**What actually happens:**

1. **Click** → React calls the handler with a synthetic event.
2. **dispatch** → reducer computes a new `lines` array (pure function).
3. **State change** → `CartProvider` re-renders.
4. **useMemo** recomputes `items`, `count` and `subtotal` from the new lines.
5. **Context value changes** → every consumer re-renders: `Header` (new count badge), `CartDrawer` (new line or quantity).
6. **useEffect** writes the new lines to `localStorage`.
7. React diffs the JSX and patches only the changed text nodes.

**Why this design is good:** the cart stores minimal data (ids + quantities), prices come from the catalog, and totals are derived. There is no way for the displayed total to disagree with the items.

---

## Walkthrough 2: why your cart total goes stale

**The bug (stored derived state):**

```tsx
const [items, setItems] = useState<CartItem[]>([])
const [total, setTotal] = useState(0)

function add(item) {
  setItems(prev => [...prev, item])
  // forgot to update total — or updated it with stale `items`
  setTotal(items.reduce((s, i) => s + i.price, 0))
}
```

After adding, the list has the item and the total does not. Two sources of truth.

**The fix (derive during render):**

```tsx
const [items, setItems] = useState<CartItem[]>([])
const total = items.reduce((s, i) => s + i.price * i.quantity, 0)
```

**When memoization is justified:** if the reduction is expensive, wrap it:

```tsx
const total = useMemo(() => items.reduce(...), [items])
```

Notice the dependency is `items` — not `total`, not a boolean flag.

---

## Walkthrough 3: moving a component to the server

Start with a client-only card in `vite-shop`:

```tsx
// vite-shop/src/components/ProductCard.jsx — everything is client
export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart() // hook → must be client
  return <article>...</article>
}
```

Now split it in `next-shop`:

```tsx
// next-shop/components/ProductCard.jsx — SERVER, no 'use client'
import Link from 'next/link'
import { AddToCartButton } from './AddToCartButton'

export function ProductCard({ product }: { product: Product }) {
  return (
    <article>
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <AddToCartButton id={product.id} /> {/* the only client part */}
    </article>
  )
}
```

```tsx
// next-shop/components/AddToCartButton.jsx — CLIENT island
'use client'
import { useCart } from './CartProvider'

export function AddToCartButton({ id }: { id: string }) {
  const { add } = useCart()
  return <button onClick={() => add(id)}>Add to cart</button>
}
```

**Rule of thumb:** push `'use client'` as far down the tree as possible. The smaller the client islands, the less JavaScript ships to the browser.

---

## Walkthrough 4: debugging a hydration mismatch

**The console error:**

```
A tree hydrated but some attributes of the server rendered HTML didn't match...
-   data-darkreader-mode="dynamic"
-   data-darkreader-scheme="dark"
<RootLayout> <html lang="en">
```

**Reading it:** the `-` lines are attributes present on the **server HTML** but missing in the client tree (or vice versa — the diff format shows where they diverge). They are on `<html>`, and the names all start with `data-darkreader-`. That points at a browser extension, not application code.

**Steps taken:**

1. Confirm the attributes are not in our JSX — `app/layout.jsx` only sets `lang="en"`.
2. Check Next's docs: browser extensions are a listed cause.
3. Confirm by disabling Dark Reader for `localhost` — the warning disappears.
4. Make the project robust for other users with extensions:

```tsx
// app/layout.jsx
<html lang="en" suppressHydrationWarning>
```

**What we did NOT do:** add `suppressHydrationWarning` to the whole body or wrap everything in a client component. Suppression is deliberately narrow — one element, one level deep. Broad suppression hides real bugs.

---

## Walkthrough 5: Context cart vs Redux cart

Both Vite apps have identical UI. Only the state layer differs. Open the three files side by side.

**Vite shop — Context + `useReducer`:**

```tsx
// context/CartContext.jsx
function reducer(state, action) { /* hand-written switch */ }
const CartContext = createContext<CartValue | null>(null)

const value = useMemo(() => ({
  items, count, subtotal,
  add: (id) => dispatch({ type: 'add', id }),
}), [state.lines])

// consumer
const { add } = useCart()
add(product.id)
```

**Redux shop — slice + typed hooks:**

```ts
// store/cartSlice.js
const cartSlice = createSlice({
  name: 'cart',
  initialState: { lines: [] },
  reducers: {
    add: (state, action: PayloadAction<string>) => {
      const line = state.lines.find(i => i.productId === action.payload)
      if (line) line.quantity += 1
      else state.lines.push({ productId: action.payload, quantity: 1 })
    },
  },
})

// consumer
const dispatch = useAppDispatch()
dispatch(add(product.id))
```

**The flow in Redux shop:**

```text
1. Button click → dispatch(add(id))
2. Store calls cartSlice.reducer → new immutable state (via Immer)
3. store.subscribe → saveLines() writes localStorage
4. useAppSelector(selectItems/selectCount/selectSubtotal) see new state
5. createSelector recomputes only the derived values whose inputs changed
6. Header, ProductCard, CartDrawer re-render with new values
```

**What to notice:**

| | Context version | Redux version |
|---|---|---|
| Action creators | hand-written objects | generated by `createSlice` |
| Derived data | `useMemo` inside provider | memoized selectors in a separate file |
| Reading state | one `useCart()` returns everything | several focused `useAppSelector()` calls |
| Persistence | effect inside the provider | `store.subscribe` outside React |
| DevTools | none | Redux DevTools for free |
| Files | 1 state file | 5 small state files |

**When I would pick which:** Context is excellent for a small, contained feature with one consumer group (this shop). Redux earns its keep when many independent components need slices of the same state, when you want time-travel debugging and an audit trail, or when the state logic grows beyond one reducer. Note that a component using `useAppSelector(selectCount)` re-renders only when that selected value changes — a Context consumer re-renders whenever the whole provider value changes.

---

# Part 3 — Cheat sheets

## When to use what

| Situation | Use | Avoid |
|---|---|---|
| Local UI value | `useState` | Redux |
| Several related values / many actions | `useReducer` | five separate setters |
| Access a DOM node | `useRef` | querying the document |
| Value that must not re-render | `useRef` | state |
| Side effect after render | `useEffect` | doing it in render |
| Measure layout before paint | `useLayoutEffect` | using it by default |
| Shared stable global value | Context | prop drilling |
| Complex shared state + devtools | Redux Toolkit | Context as a state bus |
| Expensive derived value | `useMemo` | memoising `a + b` |
| Skip a stable child's re-render | `memo` | blanket memoisation |
| Stable callback for memo child / deps | `useCallback` | wrapping everything |
| Modal / tooltip escaping CSS | Portal | hacking `z-index` |
| Code splitting | `lazy` + `Suspense` | loading everything upfront |
| Server data fetching | `async` Server Component | `useEffect` fetch |
| Form mutation in your UI | Server Action | hand-written API call |
| External HTTP API | Route Handler | Server Action |
| SEO / title | `metadata` | `document.title` effect |
| Loading / error UI in Next | `loading.jsx` / `error.jsx` | hand-written flags |

---

## Bug checklist

- `0 && <X/>` rendered a literal `0` → use `count > 0 &&`.
- State did not change on the next line → state is a snapshot; use the functional form.
- Infinite effect loop → a dependency changes identity every render (object/array/function).
- Stale value in an effect → missing dependency or missing cleanup.
- Memoized child still re-renders → new object/array/function prop, context change, or own state.
- Wrong row after sorting → `key={index}`; use a stable id.
- "Cannot read properties of null" → narrow before use; do not cast `unknown` blindly.
- Hydration error → deterministic first render; check extensions; narrow `suppressHydrationWarning`.
- `'use client'` error in Next → you used a hook/event handler in a Server Component.
- Total/subtotal disagrees with items → you stored derived state; compute it instead.

---

## Practice exercises

Do these in `vite-shop` first, then repeat the feature in `next-shop`, and finally compare the state layer with `redux-shop`.

1. **Add a "sort by price" control.** In Vite use `useState`; in Next use a `?sort=price` query param. Notice which one is shareable.
2. **Store the filter in `localStorage`.** Use a lazy `useState` initializer. What happens on the server in Next? (Answer: `localStorage` does not exist there — this belongs in a client component.)
3. **Break the cart deliberately.** Replace `key={item.productId}` with `key={index}` in the cart list, then add and remove items. Watch quantity state jump between rows.
4. **Create a stale closure.** Add `useEffect(() => { const id = setInterval(() => console.log(count), 1000); return () => clearInterval(id) }, [])` and watch it log `0` forever. Fix it two ways (Q16).
5. **Move a component to the server.** In `next-shop`, change `ProductCard` to fetch nothing and remove any hook from it, leaving only `AddToCartButton` as client. Run `npm run build` and check the First Load JS number drops.
6. **Force a hydration error.** Put `{Math.random()}` in a Next page and read the diff. Then move the random value into `useEffect` and watch the warning disappear.
7. **Compare Context with Redux.** Add the same `sort by price` filter to `redux-shop`, dispatching a `setSort` action. Notice that the filter is global UI state — a good use of Redux — while a single modal's open/closed flag is not.
8. **See Immer in action.** In `redux-shop/src/store/cartSlice.js`, add `console.log(state)` inside `add()`. You will see a draft object that looks mutable but produces an immutable next state.

---

# Final advice

Do not recite definitions in an interview. Explain **what you would do and why**, name the trade-off, and give a concrete example. Knowing *when not* to use a tool — Redux, memoization, effects, refs — is more impressive than knowing the API.

The fastest way to learn this repo is to change something, run it, and deliberately break it. Every bug you create here is one you will recognise in production.
