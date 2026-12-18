import { lessons } from "@/lib/course";
import { Project } from "@/components/project";
export const metadata = { title: "Mi proyecto final" };
export default function Page() {
  const lesson = lessons.find((item) => item.id === "9.1")!;
  return (
    <div className="wrap">
      <Project minutes={lesson.minutes} objective={lesson.objective} />
    </div>
  );
}
