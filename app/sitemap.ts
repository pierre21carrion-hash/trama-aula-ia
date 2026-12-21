import type { MetadataRoute } from "next";
import { course, lessons } from "@/lib/course";

const base = "https://trama-aula-ia.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/ruta`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/biblioteca`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/glosario`, changeFrequency: "monthly", priority: 0.5 },
    ...course.map((m) => ({
      url: `${base}/modulo/${m.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...lessons.map((t) => ({
      url: `${base}/leccion/${t.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
