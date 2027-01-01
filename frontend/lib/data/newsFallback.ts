export interface NewsSourceConfig {
  id: string;
  name: string;
  category: string;
  rssUrl?: string;
  homeUrl: string;
  enabled: boolean;
}

export interface NewsArticle {
  id: string;
  title: string;
  source: string;
  category: string;
  publishedAt: string;
  summary: string;
  url: string;
  imageUrl?: string;
  isLive: boolean;
}

export const NEWS_SOURCE_REGISTRY: NewsSourceConfig[] = [
  {
    id: "jpl-news",
    name: "NASA JPL News",
    category: "JPL News",
    rssUrl: "https://www.jpl.nasa.gov/feeds/news/",
    homeUrl: "https://www.jpl.nasa.gov/news/",
    enabled: true,
  },
  {
    id: "nasa-science",
    name: "NASA Science",
    category: "NASA News",
    rssUrl: "https://science.nasa.gov/feed/",
    homeUrl: "https://science.nasa.gov/mars/",
    enabled: true,
  },
  {
    id: "esa-news",
    name: "ESA Top News",
    category: "ESA Space News",
    rssUrl: "https://www.esa.int/rssfeed/TopNews",
    homeUrl: "https://www.esa.int/",
    enabled: true,
  },
  {
    id: "space-com",
    name: "Space.com",
    category: "International Space Headlines",
    rssUrl: "https://www.space.com/feeds/all",
    homeUrl: "https://www.space.com/",
    enabled: true,
  },
  {
    id: "isro-official",
    name: "ISRO Official Updates",
    category: "ISRO News",
    homeUrl: "https://www.isro.gov.in/",
    enabled: true,
  },
];

export const NEWS_CATEGORIES = [
  "All",
  "NASA News",
  "ISRO News",
  "JPL News",
  "ESA Space News",
  "Mars Discoveries",
  "Mars Rover Updates",
  "Human Space Exploration",
  "Scientific Research Papers",
  "Space Technology",
  "International Space Headlines",
];

/**
 * Curated official reference links shown ONLY as clearly-labeled offline fallback
 * when live RSS feeds are unreachable (never presented as fabricated breaking news).
 */
export const FALLBACK_REFERENCE_PORTALS: NewsArticle[] = [
  {
    id: "ref-nasa-mars-report",
    title: "NASA Science — The Mars Report (Official Mission Portal)",
    source: "NASA Mars Exploration",
    category: "Mars Rover Updates",
    publishedAt: "Official Portal",
    summary:
      "Live RSS feed is currently unavailable in this environment. Open NASA's official Mars Report directly for verified video updates from Perseverance, Curiosity, and orbiters.",
    url: "https://science.nasa.gov/mars/the-mars-report/",
    isLive: false,
  },
  {
    id: "ref-jpl-newsroom",
    title: "NASA Jet Propulsion Laboratory — Newsroom & Press Releases",
    source: "NASA JPL",
    category: "JPL News",
    publishedAt: "Official Portal",
    summary:
      "Direct access to verified NASA/JPL engineering and planetary science press releases covering Mars 2020, MSL Curiosity, MRO, and deep-space missions.",
    url: "https://www.jpl.nasa.gov/news/",
    isLive: false,
  },
  {
    id: "ref-isro-portal",
    title: "ISRO — Mars Orbiter Mission & Interplanetary Programme Updates",
    source: "ISRO",
    category: "ISRO News",
    publishedAt: "Official Portal",
    summary:
      "Official Indian Space Research Organisation updates, MOM/Mangalyaan scientific archives, and announcements on future planetary exploration missions.",
    url: "https://www.isro.gov.in/ISRO_EN/MarsOrbiterMissionSpacecraft.html",
    isLive: false,
  },
  {
    id: "ref-esa-mars",
    title: "ESA — Mars Express & ExoMars Science Updates",
    source: "ESA",
    category: "ESA Space News",
    publishedAt: "Official Portal",
    summary:
      "European Space Agency newsroom featuring high-resolution HRSC Mars imagery, Trace Gas Orbiter atmospheric studies, and human exploration reports.",
    url: "https://www.esa.int/Science_Exploration/Space_Science/Mars_Express",
    isLive: false,
  },
  {
    id: "ref-ntrs",
    title: "NASA Technical Reports Server (NTRS) — Mars Research Papers",
    source: "NASA NTRS",
    category: "Scientific Research Papers",
    publishedAt: "Official Repository",
    summary:
      "Peer-reviewed and technical aerospace reports covering human Mars architecture, space radiation, ECLSS life support, and propulsion systems.",
    url: "https://ntrs.nasa.gov/search?q=human%20mission%20to%20mars",
    isLive: false,
  },
  {
    id: "ref-human-mars",
    title: "NASA — Humans to Mars Program Overview",
    source: "NASA",
    category: "Human Space Exploration",
    publishedAt: "Official Portal",
    summary:
      "Official Moon to Mars architecture objectives, propulsion developments, and human health research supporting future crewed Mars expeditions.",
    url: "https://www.nasa.gov/humans-in-space/humans-to-mars/",
    isLive: false,
  },
];
