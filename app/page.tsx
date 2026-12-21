import Link from "next/link";
import { ArrowRight, Route } from "lucide-react";
import { HomeHero, Facts, Cards } from "@/components/catalog";
import { index, colors } from "@/lib/course";
export default function Home() {
  return (
    <div className="wrap home">
      <HomeHero mods={index} />
      <Facts />
      <section className="routePreview">
        <div className="sectionTop">
          <div>
            <div className="eyebrow">
              <Route size={15} />
              Ruta de aprendizaje
            </div>
            <h2>Empieza por estos módulos</h2>
          </div>
          <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
          <Link className="textLink" href="/ruta">
            Empezar la ruta con Nudo <ArrowRight size={16} />
          </Link>
          <Link className="textLink" href="/biblioteca">
            Ver los 10 módulos en Biblioteca <ArrowRight size={16} />
          </Link>
          </div>
        </div>
        <Cards mods={index.slice(0, 3)} colors={colors} />
      </section>
    </div>
  );
}
