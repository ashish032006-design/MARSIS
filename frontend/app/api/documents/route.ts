import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export interface ManifestDoc {
  nasa_id: string;
  title: string;
  authors: string;
  publication_year: string;
  category: string;
  sti_type?: string;
  center?: string;
  report_numbers?: string;
  source_url: string;
  pdf_url?: string;
  page_count?: number;
  chunk_count?: number;
  download_status?: string;
  processing_status?: string;
  abstract?: string;
  file_size_bytes?: number;
}

function loadManifest(): ManifestDoc[] {
  const candidates = [
    path.resolve(process.cwd(), "..", "data", "metadata", "manifest.json"),
    path.resolve(process.cwd(), "data", "metadata", "manifest.json"),
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, "utf-8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // continue trying next candidate
    }
  }
  return [];
}

const SUPPLEMENTAL_DOCS: ManifestDoc[] = [
  {
    nasa_id: "ISRO-MOM-ARCH",
    title: "Mars Orbiter Mission (Mangalyaan) — Scientific Overview & Payload Archive",
    authors: "ISRO / Indian Space Science Data Centre (ISSDC)",
    publication_year: "2014–2022",
    category: "ISRO Mars Research",
    center: "ISRO Space Applications Centre / PRL",
    source_url: "https://www.issdc.gov.in/marsmission.html",
    pdf_url: "https://www.isro.gov.in/ISRO_EN/MarsOrbiterMissionSpacecraft.html",
    page_count: 0,
    processing_status: "verified_link",
    abstract:
      "Official archive portal providing documentation and peer-reviewed payload data descriptions for Mangalyaan's MCC, MSM, TIS, LAP, and MENCA instruments.",
  },
  {
    nasa_id: "NASA-DRA-5.0",
    title: "Human Exploration of Mars Design Reference Architecture 5.0",
    authors: "Bret G. Drake (Ed.), NASA Mars Architecture Steering Group",
    publication_year: "2009",
    category: "Human Mission to Mars",
    center: "Johnson Space Center",
    source_url: "https://ntrs.nasa.gov/citations/20090012109",
    pdf_url: "https://ntrs.nasa.gov/api/citations/20090012109/downloads/20090012109.pdf",
    page_count: 100,
    processing_status: "verified_link",
    abstract:
      "Foundational NASA reference architecture examining propulsion (nuclear thermal vs. chemical), surface power, ISRU oxygen production, and crewed Mars mission timelines.",
  },
  {
    nasa_id: "NASA-MOXIE-2023",
    title: "MOXIE — Generating Oxygen on Mars (Perseverance Technology Demo Summary)",
    authors: "Michael Hecht et al., MIT / NASA JPL",
    publication_year: "2023",
    category: "Life Support Systems",
    center: "Jet Propulsion Laboratory",
    source_url: "https://science.nasa.gov/mission/mars-2020-perseverance/moxie/",
    processing_status: "verified_link",
    abstract:
      "Summary of 16 solid-oxide electrolysis runs on Mars producing 122 grams of high-purity oxygen directly from the carbon dioxide atmosphere.",
  },
  {
    nasa_id: "ESA-EXOMARS-TGO",
    title: "ExoMars Trace Gas Orbiter — Atmospheric Methane & Subsurface Hydrogen Studies",
    authors: "ESA / Roscosmos Science Working Team",
    publication_year: "2022",
    category: "Mars Atmosphere",
    center: "European Space Agency",
    source_url: "https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/Exploration/ExoMars",
    processing_status: "verified_link",
    abstract:
      "Overview of upper-atmosphere trace gas upper limits (NOMAD/ACS) and FREND neutron detector mapping of buried hydrogen inside Valles Marineris.",
  },
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const category = searchParams.get("category") || "All";
  const agency = searchParams.get("agency") || "All";

  const localDocs = loadManifest();
  const seen = new Set(localDocs.map((d) => d.nasa_id));
  const combined: ManifestDoc[] = [
    ...localDocs,
    ...SUPPLEMENTAL_DOCS.filter((s) => !seen.has(s.nasa_id)),
  ];

  const categories = ["All", ...Array.from(new Set(combined.map((d) => d.category).filter(Boolean)))];

  let filtered = combined;
  if (category !== "All") {
    filtered = filtered.filter((d) => d.category === category);
  }
  if (agency !== "All") {
    filtered = filtered.filter((d) => {
      const label = `${d.nasa_id} ${d.center || ""} ${d.authors || ""}`.toLowerCase();
      if (agency === "ISRO") return label.includes("isro");
      if (agency === "ESA") return label.includes("esa") || label.includes("european");
      return !label.includes("isro") && !label.includes("european space agency");
    });
  }
  if (q) {
    filtered = filtered.filter((d) =>
      `${d.title} ${d.authors} ${d.abstract || ""} ${d.category} ${d.nasa_id} ${d.center || ""}`
        .toLowerCase()
        .includes(q)
    );
  }

  return NextResponse.json({
    totalLocalIndexed: localDocs.length,
    totalReturned: filtered.length,
    categories,
    documents: filtered,
  });
}
