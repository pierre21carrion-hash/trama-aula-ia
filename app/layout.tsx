import type { Metadata } from "next";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";
import { Provider } from "@/components/store";
import { Brand, Header } from "@/components/chrome";
export const metadata: Metadata = {
  icons: { icon: "/nudo.webp" },
  metadataBase: new URL("https://trama-aula-ia.vercel.app"),
  title: {
    default: "Trama · Aula de inteligencia artificial",
    template: "%s · Trama",
  },
  description:
    "Ruta guiada y biblioteca libre para aprender inteligencia artificial en español, desde cero y haciendo.",
  openGraph: {
    title: "Trama · Aula de inteligencia artificial",
    description:
      "Aprende inteligencia artificial haciendo: ruta guiada con Nudo y biblioteca libre.",
    url: "/",
    siteName: "Trama",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/nudo.webp", alt: "Nudo, guía de Trama" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Trama · Aula de inteligencia artificial",
    description: "Ruta guiada y biblioteca libre para aprender IA desde cero.",
    images: ["/nudo.webp"],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Provider>
          <Header />
          <main id="principal" tabIndex={-1}>
            {children}
          </main>
          <footer>
            <Brand />
            <span>Aula de inteligencia artificial</span>
          </footer>
        </Provider>
      </body>
    </html>
  );
}
