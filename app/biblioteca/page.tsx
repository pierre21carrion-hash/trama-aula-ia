import { Library } from "@/components/library";
import { PageTitle } from "@/components/catalog";
import { colors, index } from "@/lib/course";

export const metadata = { title: "Biblioteca" };

export default function LibraryPage() {
  return (
    <div className="wrap library">
      <PageTitle
        section="Material de consulta"
        title="Biblioteca"
        desc="Solo información, todo abierto. Consulta los módulos en cualquier orden o busca un concepto. Las actividades viven en la ruta."
      />
      <p>
        <a className="textLink" href="/glosario">Consultar el glosario</a>
        {" · "}
        <a className="textLink" href="/ruta">Ir a las actividades en la ruta</a>
      </p>
      <Library modules={index} colors={colors} />
    </div>
  );
}
