import { Gate } from "@/components/exam";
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
  title: {
    default: "Trama · Aula de inteligencia artificial",
    template: "%s · Trama",
  },
  description:
    "Curso práctico de inteligencia artificial en español. Aprende desde cero y construye tu proyecto.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Provider>
          <Header />
          <main id="principal" tabIndex={-1}>
            <Gate>{children}</Gate>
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
