import type { Metadata } from "next";
import RutaApp from "@/components/ruta/RutaApp";
import "./ruta.css";

export const metadata: Metadata = {
  title: "Ruta de aprendizaje",
  description:
    "Aprende inteligencia artificial haciendo: sesiones cortas, casos de tu área, Nudo como guía y una herramienta que construyes paso a paso.",
  alternates: { canonical: "/ruta" },
  openGraph: {
    title: "Ruta de aprendizaje · Trama",
    description:
      "Etapa 1 completa: sesiones cortas con Nudo, error sin castigo y una herramienta que construyes paso a paso.",
    url: "/ruta",
    siteName: "Trama",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/nudo.webp", alt: "Nudo, guía de la ruta de Trama" }],
  },
};

export default function RutaPage() {
  return <RutaApp />;
}
