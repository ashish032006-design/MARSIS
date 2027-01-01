import { NextRequest, NextResponse } from "next/server";
import {
  FALLBACK_REFERENCE_PORTALS,
  NEWS_SOURCE_REGISTRY,
  type NewsArticle,
} from "@/lib/data/newsFallback";

export const revalidate = 900; // 15 min cache

function stripHtml(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? stripHtml(m[1]) : "";
}

function extractImage(block: string): string | undefined {
  const enclosure = block.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
  if (enclosure && /^https?:\/\//i.test(enclosure[1])) return enclosure[1];
  const media = block.match(/<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["']/i);
  if (media && /^https?:\/\//i.test(media[1])) return media[1];
  const img = block.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (img && /^https?:\/\//i.test(img[1])) return img[1];
  return undefined;
}

function classifyArticle(title: string, summary: string, defaultCategory: string): string {
  const text = `${title} ${summary}`.toLowerCase();
  if (text.includes("isro") || text.includes("mangalyaan") || text.includes("chandrayaan")) return "ISRO News";
  if (text.includes("perseverance") || text.includes("curiosity") || text.includes("ingenuity") || text.includes("rover")) return "Mars Rover Updates";
  if (text.includes("mars") && (text.includes("discover") || text.includes("water") || text.includes("organic") || text.includes("crater"))) return "Mars Discoveries";
  if (text.includes("astronaut") || text.includes("artemis") || text.includes("human") || text.includes("crew")) return "Human Space Exploration";
  if (text.includes("paper") || text.includes("study") || text.includes("research")) return "Scientific Research Papers";
  if (text.includes("propulsion") || text.includes("telescope") || text.includes("rocket") || text.includes("spacecraft")) return "Space Technology";
  return defaultCategory;
}

function parseRss(xml: string, sourceName: string, defaultCategory: string): NewsArticle[] {
  const items: NewsArticle[] = [];
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (let i = 0; i < Math.min(itemMatches.length, 20); i++) {
    const block = itemMatches[i];
    const title = extractTag(block, "title");
    const link = extractTag(block, "link");
    const desc = extractTag(block, "description") || extractTag(block, "content:encoded");
    const pubDate = extractTag(block, "pubDate") || extractTag(block, "dc:date");
    if (!title || !link || !/^https?:\/\//i.test(link)) continue;
    const summary = desc.length > 260 ? desc.slice(0, 257).trim() + "..." : desc;
    const category = classifyArticle(title, summary, defaultCategory);
    items.push({
      id: `${sourceName.toLowerCase().replace(/\W+/g, "-")}-${i}-${Buffer.from(link).toString("base64").slice(0, 8)}`,
      title,
      source: sourceName,
      category,
      publishedAt: pubDate || new Date().toISOString(),
      summary: summary || "Click to read the original article on the official publisher website.",
      url: link,
      imageUrl: extractImage(block),
      isLive: true,
    });
  }
  return items;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || "All";
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const marsOnly = searchParams.get("marsOnly") === "true";

  const results: NewsArticle[] = [];
  const feedErrors: string[] = [];

  const rssSources = NEWS_SOURCE_REGISTRY.filter((s) => s.enabled && s.rssUrl);

  await Promise.allSettled(
    rssSources.map(async (src) => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5500);
        const res = await fetch(src.rssUrl!, {
          signal: controller.signal,
          headers: { "User-Agent": "MARS-ATLAS-3D-Research-Portal/1.0" },
          next: { revalidate: 900 },
        });
        clearTimeout(timer);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const xml = await res.text();
        const parsed = parseRss(xml, src.name, src.category);
        results.push(...parsed);
      } catch {
        feedErrors.push(src.name);
      }
    })
  );

  let mode: "live" | "mixed" | "fallback" = "live";
  let articles: NewsArticle[] = results;

  if (results.length === 0) {
    mode = "fallback";
    articles = FALLBACK_REFERENCE_PORTALS;
  } else {
    articles.sort((a, b) => {
      const da = new Date(a.publishedAt).getTime();
      const db = new Date(b.publishedAt).getTime();
      return (Number.isNaN(db) ? 0 : db) - (Number.isNaN(da) ? 0 : da);
    });
    if (feedErrors.length > 0) mode = "mixed";
  }

  if (marsOnly && mode !== "fallback") {
    const filtered = articles.filter((a) =>
      /mars|perseverance|curiosity|ingenuity|jezero|mangalyaan|red planet|martian|rover|maven|exomars/i.test(
        `${a.title} ${a.summary}`
      )
    );
    if (filtered.length > 0) articles = filtered;
  }

  if (category && category !== "All") {
    articles = articles.filter(
      (a) => a.category.toLowerCase() === category.toLowerCase() || a.source.toLowerCase().includes(category.toLowerCase())
    );
  }

  if (q) {
    articles = articles.filter((a) =>
      `${a.title} ${a.summary} ${a.source} ${a.category}`.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({
    mode,
    fetchedAt: new Date().toISOString(),
    totalLive: results.length,
    feedErrors,
    sources: NEWS_SOURCE_REGISTRY,
    articles,
  });
}
