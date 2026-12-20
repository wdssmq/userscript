import { getCollection } from "astro:content";

export async function GET() {
  const posts = await getCollection("gm_md");
  const items = posts.map((post) => ({
    id: post.id,
    title: post.data.title,
    link: post.data.docUrl,
    description: post.data.description,
    published: (post.data.updateDate ?? post.data.pubDate).toISOString(),
  }));
  return new Response(JSON.stringify({ items }), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
