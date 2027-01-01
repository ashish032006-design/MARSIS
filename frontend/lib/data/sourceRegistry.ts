export interface VerifiedSource {
  id: string;
  agency: string;
  title: string;
  category: string;
  url: string;
  apiEndpoint?: string;
  adapterStatus: "Live Adapter" | "RSS Feed" | "Reference Portal" | "Local Indexed Repository";
  lastVerified: string;
  notes: string;
}

export const SOURCE_REGISTRY: VerifiedSource[] = [
  {
    id: "nasa-mars",
    agency: "NASA",
    title: "NASA Science — Mars Exploration",
    category: "Planetary Data & Mission Status",
    url: "https://science.nasa.gov/mars/",
    adapterStatus: "Reference Portal",
    lastVerified: "2026-12",
    notes: "Primary authoritative source for planetary facts, mission status, and rover updates.",
  },
  {
    id: "nasa-images",
    agency: "NASA",
    title: "NASA Image and Video Library API",
    category: "High-Resolution Media",
    url: "https://images.nasa.gov/",
    apiEndpoint: "https://images-api.nasa.gov/search",
    adapterStatus: "Live Adapter",
    lastVerified: "2026-12",
    notes: "Public keyless API powering the dynamic Mars Gallery with verified fallback cache.",
  },
  {
    id: "nasa-ntrs",
    agency: "NASA",
    title: "NASA Technical Reports Server (NTRS)",
    category: "Peer-Reviewed Technical Reports",
    url: "https://ntrs.nasa.gov/",
    apiEndpoint: "https://ntrs.nasa.gov/api/citations/search",
    adapterStatus: "Local Indexed Repository",
    lastVerified: "2026-12",
    notes: "36 real NASA NTRS Mars entries downloaded, extracted, chunked, and indexed locally in ChromaDB / manifest.json.",
  },
  {
    id: "nasa-jpl-rss",
    agency: "NASA JPL",
    title: "JPL News RSS Feed",
    category: "Live Space News",
    url: "https://www.jpl.nasa.gov/news/",
    apiEndpoint: "https://www.jpl.nasa.gov/feeds/news/",
    adapterStatus: "RSS Feed",
    lastVerified: "2026-12",
    notes: "Copyright-safe headlines, excerpts, and outbound links only.",
  },
  {
    id: "nasa-nssdc",
    agency: "NASA GSFC",
    title: "NSSDCA Mars Fact Sheet",
    category: "Physical & Orbital Constants",
    url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
    adapterStatus: "Reference Portal",
    lastVerified: "2026-12",
    notes: "Authoritative physical parameters used across Homepage, Compare Tool, and Mission Simulator.",
  },
  {
    id: "isro-mom",
    agency: "ISRO",
    title: "ISRO Mars Orbiter Mission (Mangalyaan)",
    category: "Indian Interplanetary Science",
    url: "https://www.isro.gov.in/ISRO_EN/MarsOrbiterMissionSpacecraft.html",
    adapterStatus: "Reference Portal",
    lastVerified: "2026-12",
    notes: "Primary reference for Mangalyaan spacecraft, launch vehicle PSLV-C25, and 5 instruments.",
  },
  {
    id: "isro-issdc",
    agency: "ISRO / ISSDC",
    title: "Indian Space Science Data Centre — Mars Archive",
    category: "Scientific Instrument Data",
    url: "https://www.issdc.gov.in/marsmission.html",
    adapterStatus: "Reference Portal",
    lastVerified: "2026-12",
    notes: "Official archive for MCC, MSM, TIS, LAP, and MENCA datasets.",
  },
  {
    id: "esa-mars",
    agency: "ESA",
    title: "European Space Agency — Mars Express & ExoMars",
    category: "International Exploration",
    url: "https://www.esa.int/Science_Exploration/Space_Science/Mars_Express",
    apiEndpoint: "https://www.esa.int/rssfeed/TopNews",
    adapterStatus: "RSS Feed",
    lastVerified: "2026-12",
    notes: "European orbiter findings, HRSC imagery, and live TopNews RSS adapter.",
  },
];
