export interface MarsHotspot {
  id: string;
  name: string;
  category: "Volcano" | "Canyon" | "Crater" | "Basin" | "Polar" | "Volcanic Province" | "River Valley";
  lat: number;
  lon: number;
  elevation: string;
  dimensions: string;
  color: string;
  summary: string;
  geologicalHistory: string;
  scientificImportance: string;
  discoveries: string[];
  missions: string[];
  imageUrl: string;
  imageCredit: string;
  nasaUrl: string;
  evidenceLevel: "Confirmed" | "Strong Evidence" | "Active Investigation";
}

export const MARS_HOTSPOTS: MarsHotspot[] = [
  {
    id: "olympus-mons",
    name: "Olympus Mons",
    category: "Volcano",
    lat: 18.65,
    lon: -133.8,
    elevation: "+21.9 km above datum",
    dimensions: "~600 km diameter · 85 km caldera",
    color: "#E67E45",
    summary: "The tallest volcano and highest planetary mountain known in the Solar System.",
    geologicalHistory:
      "A gigantic shield volcano formed over billions of years by repeated fluid basaltic lava eruptions over a stationary mantle hotspot. Lack of active plate tectonics on Mars allowed lava to pile vertically in one location.",
    scientificImportance:
      "Records the long-term thermal and magmatic history of Mars' mantle. Surrounding cliff scarps (up to 8 km high) reveal clues about flank landslides and ancient lithosphere strength.",
    discoveries: [
      "Nested summit calderas formed by repeated magma-chamber collapse.",
      "Young lava flow lobes estimated between 2 million and 200 million years old.",
      "Basal scarp features suggestive of volcanic-glacial interaction in Mars' distant past.",
    ],
    missions: ["Mariner 9", "Viking 1 & 2", "Mars Global Surveyor", "Mars Express", "MRO"],
    imageUrl: "https://images-assets.nasa.gov/image/PIA02982/PIA02982~medium.jpg",
    imageCredit: "NASA/JPL/MSSS (Mars Global Surveyor)",
    nasaUrl: "https://science.nasa.gov/resource/olympus-mons-volcano-mars/",
    evidenceLevel: "Confirmed",
  },
  {
    id: "valles-marineris",
    name: "Valles Marineris",
    category: "Canyon",
    lat: -13.9,
    lon: -59.2,
    elevation: "-7 km floor depth",
    dimensions: "~4,000 km long · up to 200 km wide",
    color: "#C75B39",
    summary: "A colossal tectonic canyon system stretching nearly one-fifth of Mars' circumference.",
    geologicalHistory:
      "Opened primarily by crustal stretching during the uplift of the nearby Tharsis volcanic bulge (~3.5+ billion years ago), later enlarged by massive landslides, collapse, wind erosion, and outflow flood channels.",
    scientificImportance:
      "Exposes kilometer-thick cross-sections of Mars' ancient crust, layered sulfate deposits, and subsurface stratigraphy otherwise buried beneath dust.",
    discoveries: [
      "Hydrated sulfate and phyllosilicate layers detected by MRO CRISM and Mars Express OMEGA.",
      "Recurring slope lineae (RSL) observed on steep warm slopes — actively debated dry vs. briny mechanism.",
      "Elevated water-equivalent hydrogen detected in Candor Chaos by ExoMars Trace Gas Orbiter FREND.",
    ],
    missions: ["Mariner 9", "Viking Orbiters", "MRO", "Mars Express", "ExoMars TGO"],
    imageUrl: "https://images-assets.nasa.gov/image/PIA00422/PIA00422~medium.jpg",
    imageCredit: "NASA/JPL (Viking Orbiter Mosaic)",
    nasaUrl: "https://photojournal.jpl.nasa.gov/catalog/PIA00422",
    evidenceLevel: "Confirmed",
  },
  {
    id: "jezero-crater",
    name: "Jezero Crater",
    category: "Crater",
    lat: 18.38,
    lon: 77.58,
    elevation: "-2.6 km below datum",
    dimensions: "~45 km diameter",
    color: "#38BDF8",
    summary: "Ancient river-delta lake basin currently explored by NASA's Perseverance rover.",
    geologicalHistory:
      "Formed by an impact ~3.9 billion years ago. Rivers breached the western rim and filled the crater with a deep lake, depositing fan-shaped delta sediments rich in clays and carbonates.",
    scientificImportance:
      "Delta mudstones and shoreline carbonates are prime targets for preserving potential ancient microbial biosignatures. Site of NASA's Mars Sample Return caching campaign.",
    discoveries: [
      "Igneous olivine-rich crater floor rocks altered by liquid water.",
      "Diverse organic molecules detected inside fine-grained delta rocks (not proof of life; abiotic origins remain possible).",
      "MOXIE successfully generated 122 grams of oxygen from Martian CO₂ across 16 runs (2021–2023).",
      "Ingenuity achieved 72 powered flights — the first powered flight on another planet.",
    ],
    missions: ["Mars 2020 Perseverance", "Ingenuity Helicopter", "MRO"],
    imageUrl: "https://images-assets.nasa.gov/image/PIA24264/PIA24264~medium.jpg",
    imageCredit: "NASA/JPL-Caltech/ASU/MSSS",
    nasaUrl: "https://science.nasa.gov/mission/mars-2020-perseverance/",
    evidenceLevel: "Active Investigation",
  },
  {
    id: "gale-crater",
    name: "Gale Crater",
    category: "Crater",
    lat: -5.4,
    lon: 137.8,
    elevation: "-4.5 km floor (Mt. Sharp +5.5 km)",
    dimensions: "~154 km diameter",
    color: "#8BDCF5",
    summary: "Layered sedimentary basin housing Mount Sharp (Aeolis Mons), explored by Curiosity since 2012.",
    geologicalHistory:
      "Impact basin ~3.6–3.8 billion years old that hosted persistent freshwater lakes and stream systems. Sediments later eroded into the towering 5.5 km central mound Mount Sharp.",
    scientificImportance:
      "Each rising stratum of Mount Sharp records a climate shift from wetter, habitable conditions to the cold, dry, sulfate-dominated Mars seen today.",
    discoveries: [
      "Confirmed an ancient habitable lake environment with key elements (C, H, N, O, P, S) and low salinity.",
      "Seasonal background methane variations detected by SAM (origin remains unresolved).",
      "Surface radiation environment continuously measured by the RAD instrument for human mission planning.",
    ],
    missions: ["MSL Curiosity", "MRO", "Mars Odyssey"],
    imageUrl: "https://images-assets.nasa.gov/image/PIA16764/PIA16764~medium.jpg",
    imageCredit: "NASA/JPL-Caltech/MSSS",
    nasaUrl: "https://science.nasa.gov/mission/msl-curiosity/",
    evidenceLevel: "Confirmed",
  },
  {
    id: "hellas-planitia",
    name: "Hellas Planitia",
    category: "Basin",
    lat: -42.4,
    lon: 70.5,
    elevation: "-7.15 km (lowest broad basin)",
    dimensions: "~2,300 km diameter",
    color: "#A78BFA",
    summary: "One of the largest visible impact basins in the Solar System, located in the southern highlands.",
    geologicalHistory:
      "Created ~3.9–4.1 billion years ago during the early solar system bombardment. Subsequent glaciation, dust storms, and ancient lake sediments filled much of the basin floor.",
    scientificImportance:
      "Surface air pressure on the floor (~11.55 mbar) is nearly double the global average — theoretically just above the triple point of pure water during rare warm episodes.",
    discoveries: [
      "Major initiation source region for planet-encircling Martian dust storms.",
      "Radar evidence (SHARAD) of debris-covered glaciers along eastern basin walls.",
      "Atmospheric pressure highs help scientists model early Martian hydrological cycles.",
    ],
    missions: ["Mars Global Surveyor", "Mars Reconnaissance Orbiter", "Mars Express"],
    imageUrl: "https://images-assets.nasa.gov/image/PIA04304/PIA04304~medium.jpg",
    imageCredit: "NASA/JPL/GSFC (MOLA Elevation)",
    nasaUrl: "https://photojournal.jpl.nasa.gov/catalog/PIA04304",
    evidenceLevel: "Confirmed",
  },
  {
    id: "polar-caps",
    name: "North Polar Ice Cap (Planum Boreum)",
    category: "Polar",
    lat: 85.0,
    lon: 0.0,
    elevation: "+3 km layered dome",
    dimensions: "~1,000 km diameter",
    color: "#E0F2FE",
    summary: "Permanent water-ice dome topped seasonally by a thin layer of frozen carbon dioxide (dry ice).",
    geologicalHistory:
      "Accumulated over millions of years via cyclic climate swings driven by Mars' shifting axial tilt (obliquity). Alternating ice and dust layers form spiral troughs carved by katabatic winds.",
    scientificImportance:
      "Acts as a planetary ice core recording Mars' recent climate history, and represents the largest directly mapped surface reservoir of H₂O on the planet.",
    discoveries: [
      "Radar sounding (MARSIS & SHARAD) mapped water ice layers over 2 km thick.",
      "Phoenix lander (nearby green region, 68°N) physically dug up shallow subsurface water ice in 2008.",
      "South polar basal radar reflections were initially hypothesized as subglacial liquid water; subsequent studies indicate clays or cold layered rock remain plausible alternatives.",
    ],
    missions: ["Phoenix Lander", "Mars Express (MARSIS)", "MRO (SHARAD)", "Mars Odyssey"],
    imageUrl: "https://images-assets.nasa.gov/image/PIA02393/PIA02393~medium.jpg",
    imageCredit: "NASA/JPL/MSSS",
    nasaUrl: "https://science.nasa.gov/resource/mars-north-polar-ice-cap/",
    evidenceLevel: "Strong Evidence",
  },
  {
    id: "tharsis-region",
    name: "Tharsis Volcanic Province",
    category: "Volcanic Province",
    lat: 1.5,
    lon: -101.0,
    elevation: "+7 to +10 km broad dome",
    dimensions: "~5,000 km wide plateau",
    color: "#F59E0B",
    summary: "Massive equatorial volcanic rise containing Arsia, Pavonis, and Ascraeus Montes.",
    geologicalHistory:
      "Repeated mantle plumes erupted immense volumes of basaltic magma over billions of years, bowing the Martian lithosphere upward and contributing outgassed water vapor and CO₂ to Mars' ancient atmosphere.",
    scientificImportance:
      "The tremendous mass of Tharsis may have shifted Mars' entire rotational axis (true polar wander) ~3–3.5 billion years ago and initiated the Valles Marineris rift.",
    discoveries: [
      "Lava tube skylight pits imaged by MRO HiRISE — potential future radiation-shielded human habitats.",
      "Recent morning water-ice frost observed near Tharsis volcano summits by ExoMars TGO (2024).",
      "Three giant aligned shield volcanoes (Tharsis Montes) rising 14–18 km above surrounding plains.",
    ],
    missions: ["Mars Odyssey", "Mars Express", "MRO", "ExoMars TGO"],
    imageUrl: "https://images-assets.nasa.gov/image/PIA02979/PIA02979~medium.jpg",
    imageCredit: "NASA/JPL/MSSS",
    nasaUrl: "https://photojournal.jpl.nasa.gov/catalog/PIA02979",
    evidenceLevel: "Confirmed",
  },
  {
    id: "ares-vallis",
    name: "Ares Vallis & Outflow Channels",
    category: "River Valley",
    lat: 10.3,
    lon: -25.8,
    elevation: "-3.5 km floodplain",
    dimensions: "~1,700 km channel network",
    color: "#34D399",
    summary: "Catastrophic ancient flood valley sculpted by vast bursts of liquid water discharging northward.",
    geologicalHistory:
      "Formed during the late Noachian / Hesperian transition when pressurized subsurface aquifers erupted through chaotic terrain, carving teardrop-shaped islands and boulder-strewn plains.",
    scientificImportance:
      "Provided the landing site for Mars Pathfinder and the Sojourner rover (1997), confirming rock diversity transported from the southern highlands by massive floods.",
    discoveries: [
      "Rounded pebbles and imbricated rocks aligned by ancient flood currents (Pathfinder).",
      "Geomorphic evidence of discharge rates rivaling or exceeding Earth's largest Ice Age floods.",
      "Diverse highland volcanic and sedimentary rocks swept into a single accessible plain.",
    ],
    missions: ["Mars Pathfinder / Sojourner", "Viking 1 (nearby Chryse)", "Mars Odyssey"],
    imageUrl: "https://images-assets.nasa.gov/image/PIA00709/PIA00709~medium.jpg",
    imageCredit: "NASA/JPL (Mars Pathfinder)",
    nasaUrl: "https://science.nasa.gov/mission/mars-pathfinder/",
    evidenceLevel: "Confirmed",
  },
];
