import Link from "next/link";
import { ArrowRight, Route } from "lucide-react";
import { Backup } from "@/components/backup";
import { Progress } from "@/components/catalog";
import { index } from "@/lib/course";
export const metadata = { title: "Mi progreso" };
export default function Page() {
  return (
    <div className="wrap narrow">
      <Progress mods={index} />
      <Link className="nextBox" href="/ruta?vista=progreso">
        <Route />
        <div>
          <small>Tu ruta</small>
          <strong>Mi avance en la ruta con Nudo</strong>
        </div>
        <ArrowRight />
      </Link>
      <Backup />
    </div>
  );
}
