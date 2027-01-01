import { NextRequest, NextResponse } from "next/server";
import { FALLBACK_GALLERY_ITEMS, type GalleryImageItem } from "@/lib/data/galleryFallback";

export const revalidate = 3600;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = (searchParams.get("q") || "Mars planet surface rover").trim();
  const category = searchParams.get("category") || "All";
  const page = Math.max(1, Number(searchParams.get("page") || 1));

  const categoryQueryMap: Record<string, string> = {
    Perseverance: "Mars Perseverance rover Jezero",
    Curiosity: "Mars Curiosity rover Gale",
    "Surface & Craters": "Mars crater surface geology",
    "Mountains & Canyons": "Mars Olympus Mons Valles Marineris",
    "Dust Storms & Sunsets": "Mars dust storm sunset sky",
    Orbital: "Mars Reconnaissance Orbiter MRO surface",
    Spacecraft: "Mars Ingenuity helicopter spacecraft",
    "ISRO / Mangalyaan": "Mars Orbiter Mission Mangalyaan",
    ESA: "Mars Express ESA",
  };

  const finalQuery =
    category !== "All" && query === "Mars planet surface rover"
      ? categoryQueryMap[category] || `Mars ${category}`
      : query;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
      finalQuery
    )}&media_type=image&page=${page}&page_size=24`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "MARS-ATLAS-3D-Research-Portal/1.0" },
      next: { revalidate: 3600 },
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`NASA API HTTP ${res.status}`);
    const data = await res.json();
    const rawItems = data?.collection?.items || [];

    const items: GalleryImageItem[] = rawItems
      .map((entry: any) => {
        const meta = entry?.data?.[0];
        const link = entry?.links?.find((l: any) => l.render === "image" && l.href);
        if (!meta?.nasa_id || !link?.href) return null;
        return {
          id: meta.nasa_id,
          title: meta.title || "NASA Mars Image",
          description: (meta.description || "").slice(0, 320),
          imageUrl: link.href,
          agency: "NASA" as const,
          category: category === "All" ? "NASA Archive" : category,
          credit: meta.center ? `NASA / ${meta.center}` : meta.secondary_creator || "NASA Image Library",
          dateCreated: (meta.date_created || "").slice(0, 10),
          sourceUrl: `https://images.nasa.gov/details/${encodeURIComponent(meta.nasa_id)}`,
        };
      })
      .filter(Boolean);

    if (items.length === 0) {
      throw new Error("Empty NASA response");
    }

    return NextResponse.json({
      mode: "live",
      query: finalQuery,
      page,
      totalHits: data?.collection?.metadata?.total_hits || items.length,
      items,
    });
  } catch {
    let fallback = FALLBACK_GALLERY_ITEMS;
    if (category !== "All") {
      const catMatch = fallback.filter((i) =>
        i.category.toLowerCase().includes(category.toLowerCase()) ||
        i.agency.toLowerCase().includes(category.toLowerCase())
      );
      if (catMatch.length > 0) fallback = catMatch;
    }
    if (query && query !== "Mars planet surface rover") {
      const ql = query.toLowerCase();
      const qMatch = fallback.filter((i) =>
        `${i.title} ${i.description} ${i.category}`.toLowerCase().includes(ql)
      );
      if (qMatch.length > 0) fallback = qMatch;
    }
    return NextResponse.json({
      mode: "fallback",
      query: finalQuery,
      page: 1,
      totalHits: fallback.length,
      items: fallback,
    });
  }
}
