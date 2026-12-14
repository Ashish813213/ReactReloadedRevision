import type { Metadata } from 'next'
import './globals.css'
import { CartProvider } from '@/components/CartProvider'
import { Header } from '@/components/Header'

// SEO is metadata, not a manual <title> tag or a useEffect.
export const metadata: Metadata = {
  title: {
    default: 'Northstar Supply — Mini Shop',
    template: '%s | Northstar Supply',
  },
  description: 'A tiny Next.js shop built to study the App Router.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Browser extensions (e.g. Dark Reader) inject attributes into <html> before
  // React hydrates. suppressHydrationWarning tells React to ignore them.
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* A Client Component wrapper lets the whole app share the cart. */}
        <CartProvider>
          <Header />
          <main>{children}</main>
          <footer className="footer">
            <span>Northstar Supply — a study project.</span>
            <span>Next.js · TypeScript · App Router</span>
          </footer>
        </CartProvider>
      </body>
    </html>
  )
}
