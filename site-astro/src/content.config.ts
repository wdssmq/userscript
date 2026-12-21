import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

function parseGmDate(value: string | Date): Date {
  if (value instanceof Date)
    return value;
  const normalized = value.trim().replace(" ", "T");
  return new Date(/(?:z|[+-]\d{2}:?\d{2})$/i.test(normalized) ? normalized : `${normalized}Z`);
}

const gm_md = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/gm_md" }),
  // Type-check frontmatter using a schema
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // Transform string to Date object
    pubDate: z
      .string()
      .or(z.date())
      .transform(parseGmDate),
    updateDate: z
      .string()
      .or(z.date())
      .optional()
      .transform(str => (str ? parseGmDate(str) : undefined)),
    heroImage: z.string().optional(),
    gitUrl: z.string(),
    gitUrlRaw: z.string(),
    cdnUrl: z.string(),
    docUrl: z.string(),
    tags: z.array(z.string().or(z.number()).transform(val => val.toString())),
  }),
});

export const collections = { gm_md };
