import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
const metadata = {
  title: {
    default: "Northstar Supply \u2014 Mini Shop",
    template: "%s | Northstar Supply"
  },
  description: "A tiny Next.js shop built to study the App Router."
};
function RootLayout({ children }) {
  return <html lang="en" suppressHydrationWarning>
      <body>
        {
    /* A Client Component wrapper lets the whole app share the cart. */
  }
        <CartProvider>
          <Header />
          <main>{children}</main>
          <footer className="footer">
            <span>Northstar Supply — a study project.</span>
            <span>Next.js · TypeScript · App Router</span>
          </footer>
        </CartProvider>
      </body>
    </html>;
}
export {
  RootLayout as default,
  metadata
};
