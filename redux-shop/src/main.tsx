import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import App from './App'
import { store } from './store'
import './styles.css'

// The Provider makes the Redux store available to every component.
// Compare with vite-shop/main.tsx (no Provider) and next-shop/app/layout.tsx
// (client Providers wrapper in the root layout).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
