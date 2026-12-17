import { Backup } from "@/components/backup";
import { Progress } from "@/components/catalog";
import { index } from "@/lib/course";
export const metadata = { title: "Mi progreso" };
export default function Page() {
  return (
    <div className="wrap narrow">
      <Progress mods={index} />
      <Backup />
    </div>
  );
}
