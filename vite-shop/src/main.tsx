import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

// This is the whole entry point: React takes over #root in the browser.
// Compare with next-shop/app/layout.tsx, where Next.js owns the entry point
// and hydration happens automatically.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
