import { course } from "@/lib/course";
import { Glossary } from "@/components/glossary";
export const metadata = { title: "Glosario" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ modulo?: string }>;
}) {
  const q = (await searchParams).modulo ?? "";
  return (
    <div className="wrap">
      <Glossary
        key={q}
        initial={/^\d$/.test(q) ? q : ""}
        groups={course.map(({ id, title, glossary }) => ({
          id,
          title,
          glossary,
        }))}
      />
    </div>
  );
}
