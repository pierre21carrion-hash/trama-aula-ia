import type { Metadata } from "next";
import RutaApp from "@/components/ruta/RutaApp";
import "./ruta.css";

export const metadata: Metadata = {
  title: "Ruta de aprendizaje",
  description:
    "Aprende inteligencia artificial haciendo: sesiones cortas, casos de tu área, Nudo como guía y una herramienta que construyes paso a paso.",
};

export default function RutaPage() {
  return <RutaApp />;
}
