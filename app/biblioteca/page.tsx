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
        desc="Todo el contenido está abierto. Consulta los módulos en cualquier orden o busca un concepto para ir directamente a su explicación."
      />
      <Library modules={index} colors={colors} />
    </div>
  );
}
