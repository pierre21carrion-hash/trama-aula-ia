import { PageTitle, Cards } from "@/components/catalog";
import { colors, index } from "@/lib/course";
export const metadata = { title: "Mapa del curso" };
export default function Map() {
  return (
    <div className="wrap">
      <PageTitle
        section="Ruta de aprendizaje"
        title="Mapa del curso"
        desc="Diez módulos en orden sugerido, desde tu primera pregunta sobre IA hasta un proyecto propio. Los tiempos corresponden a las actividades de los documentos."
      />
      <Cards mods={index} colors={colors} showReading />
    </div>
  );
}
