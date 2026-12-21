import type { CollectionEntry } from "astro:content";

type GmPost = CollectionEntry<"gm_md">;

export const config = {
  site: {
    title: "wdssmq/userscript",
    description: "各种「GM_脚本」",
  },
  func: {
    sortPosts: (a: GmPost, b: GmPost) =>
      (b.data.updateDate ?? b.data.pubDate).getTime()
      - (a.data.updateDate ?? a.data.pubDate).getTime(),
  },
};
