export interface KnowledgeEntry {
  id: string;
  question: string;
  keywords: string[];
  evidenceLevel: "Confirmed Science" | "Scientific Interpretation" | "Open Question" | "Engineering Estimate";
  answer: string;
  citations: { title: string; source: string; year: string; url: string }[];
}

export const CURATED_KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: "kb-water",
    question: "Is there water on Mars?",
    keywords: ["water", "ice", "liquid", "ocean", "lake", "river", "subsurface", "polar", "h2o"],
    evidenceLevel: "Confirmed Science",
    answer:
      "Confirmed: Mars possesses abundant WATER ICE at its north and south polar caps and buried beneath mid-latitude regolith (mapped by Mars Odyssey, MRO SHARAD, Mars Express, and directly unearthed by NASA's Phoenix lander in 2008). Geological evidence (Jezero delta, Gale lakes, outflow valleys) also proves liquid water flowed extensively ~3.5–4 billion years ago.\n\nOpen Question: No persistent surface liquid water body exists today. Claims of subglacial south-polar liquid lakes and dark slope streaks (RSL) remain actively debated with dry/clay alternatives proposed.",
    citations: [
      { title: "Mars Exploration — Water Evidence", source: "NASA Science", year: "2024", url: "https://science.nasa.gov/mars/" },
      { title: "Mars Reconnaissance Orbiter SHARAD", source: "NASA JPL", year: "2023", url: "https://science.nasa.gov/mission/mars-reconnaissance-orbiter/" },
    ],
  },
  {
    id: "kb-breathe",
    question: "Can humans breathe on Mars?",
    keywords: ["breathe", "breath", "oxygen", "air", "atmosphere", "co2", "pressure", "suit", "suffocate"],
    evidenceLevel: "Confirmed Science",
    answer:
      "No. Mars' atmosphere is 95.32% carbon dioxide (CO₂), 2.7% nitrogen, 1.6% argon, and only 0.13% oxygen (compared to 20.95% on Earth). Moreover, mean surface pressure is only ~6.1 mbar (0.6% of Earth's sea-level pressure) — far below the Armstrong limit (~63 mbar). Unprotected humans would lose consciousness rapidly and require pressurized habitats and spacesuits at all times.",
    citations: [
      { title: "Mars Fact Sheet", source: "NASA NSSDCA", year: "2024", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html" },
    ],
  },
  {
    id: "kb-oxygen",
    question: "How can oxygen be produced on Mars?",
    keywords: ["moxie", "produce", "oxygen", "make", "isru", "electrolysis", "co2", "sabatier", "propellant"],
    evidenceLevel: "Confirmed Science",
    answer:
      "Oxygen can be extracted directly from Mars' abundant CO₂ atmosphere using high-temperature solid-oxide electrolysis. NASA's MOXIE instrument aboard Perseverance successfully demonstrated this on Mars (2021–2023), producing 122 grams of high-purity O₂ across 16 runs. Future human missions plan to scale this technology ~200× (requiring ~25–30 kW continuous power) or combine it with water-ice electrolysis.",
    citations: [
      { title: "MOXIE Technology Demonstration Final Results", source: "NASA JPL / Perseverance", year: "2023", url: "https://science.nasa.gov/mission/mars-2020-perseverance/moxie/" },
    ],
  },
  {
    id: "kb-mangalyaan",
    question: "What did ISRO's Mangalyaan (Mars Orbiter Mission) discover?",
    keywords: ["isro", "mangalyaan", "mom", "india", "menca", "mcc", "msm", "tis", "lap", "argon"],
    evidenceLevel: "Confirmed Science",
    answer:
      "ISRO's Mars Orbiter Mission (Mangalyaan, launched Nov 5, 2013; arrived Sep 24, 2014) achieved Mars Orbit Insertion on its maiden attempt and operated ~8 years (ending 2022). Its five payloads delivered major contributions: (1) MENCA detected suprathermal Argon-40 in Mars' exosphere; (2) MCC captured 1,000+ color full-disc, canyon, dust-storm, and Phobos/Deimos images; (3) LAP measured Lyman-alpha escape signatures; (4) TIS mapped surface thermal emissivity; and (5) MSM constrained atmospheric methane measurements.",
    citations: [
      { title: "Mars Orbiter Mission Spacecraft & Results", source: "ISRO", year: "2022", url: "https://www.isro.gov.in/ISRO_EN/MarsOrbiterMissionSpacecraft.html" },
      { title: "ISSDC Mars Mission Science Data", source: "ISRO / ISSDC", year: "2022", url: "https://www.issdc.gov.in/marsmission.html" },
    ],
  },
  {
    id: "kb-perseverance",
    question: "What has Perseverance discovered on Mars?",
    keywords: ["perseverance", "jezero", "delta", "sample", "ingenuity", "cheyava", "organic", "biosignature"],
    evidenceLevel: "Confirmed Science",
    answer:
      "Inside Jezero Crater (~45 km ancient lake basin), Perseverance confirmed olivine-rich igneous crater floor rocks altered by water, mapped ancient high-energy river delta sediments, detected diverse organic carbon molecules inside delta mudstones, cached sealed core samples for potential Mars Sample Return, hosted MOXIE's oxygen demonstration, and supported 72 powered flights by the Ingenuity helicopter.\n\nImportant: Organic molecules and intriguing veined rocks ('Cheyava Falls') are NOT confirmed proof of life; abiotic chemical pathways remain possible until samples are examined in Earth laboratories.",
    citations: [
      { title: "Mars 2020 Perseverance Mission Science", source: "NASA Science", year: "2025", url: "https://science.nasa.gov/mission/mars-2020-perseverance/" },
    ],
  },
  {
    id: "kb-radiation",
    question: "How dangerous is Mars radiation?",
    keywords: ["radiation", "cosmic", "gcr", "spe", "msv", "shielding", "cancer", "rad", "curiosity", "solar flare"],
    evidenceLevel: "Confirmed Science",
    answer:
      "Mars lacks a global magnetic field and has <1% of Earth's atmospheric mass, leaving the surface exposed to Galactic Cosmic Rays (GCR) and Solar Particle Events (SPE). Curiosity's RAD instrument measured a nominal surface dose of ~0.64 mSv/day (~230–300 mSv/year — roughly 100× Earth's typical background dose). Acute solar storms can spike much higher.\n\nMitigation relies on buried regolith shielding (1–3 m), water-walled emergency storm shelters, lava-tube habitats, and shorter transit times.",
    citations: [
      { title: "Mars Surface Radiation Environment (RAD)", source: "NASA MSL / Hassler et al. (Science)", year: "2014", url: "https://science.nasa.gov/mission/msl-curiosity/science-instruments/#RAD" },
    ],
  },
  {
    id: "kb-plants",
    question: "Can plants grow on Mars?",
    keywords: ["plant", "grow", "food", "farm", "agriculture", "hydroponic", "aeroponic", "soil", "perchlorate", "greenhouse"],
    evidenceLevel: "Scientific Interpretation",
    answer:
      "Not directly outdoors on the surface — Mars' near-vacuum, freezing cold (-65 °C mean), UV radiation, ~43% sunlight intensity, lack of organic nitrogen, and toxic perchlorate salts (0.5–1%) prevent open-air farming. However, inside pressurized, temperature-controlled greenhouses using LED lighting and hydroponics/aeroponics (extending NASA ISS Veggie & APH experiments), leafy greens, dwarf wheat, herbs, and legumes are viable candidates.",
    citations: [
      { title: "Growing Plants in Space — Veggie & APH", source: "NASA Science", year: "2024", url: "https://www.nasa.gov/content/growing-plants-in-space" },
    ],
  },
  {
    id: "kb-colony",
    question: "What would a human Mars colony require?",
    keywords: ["colony", "colonize", "live", "habitat", "base", "city", "survival", "human", "require"],
    evidenceLevel: "Engineering Estimate",
    answer:
      "A sustainable human Mars base requires seven interlocking systems: (1) Radiation-shielded pressurized habitats (regolith berms/lava tubes); (2) Reliable 24/7 power (compact fission reactors + solar/battery backup to survive dust storms); (3) Closed-loop water recycling (>95–98% like ISS ECLSS) + subsurface ice mining; (4) ISRU O₂ and Sabatier propellant production (scaling MOXIE); (5) Hydroponic/aeroponic controlled agriculture + packed reserves; (6) Autonomous medical & psychological health systems for 6–22 min comms delay; and (7) Dust/perchlorate decontamination airlocks.",
    citations: [
      { title: "Human Exploration of Mars Design Reference Architecture 5.0", source: "NASA NTRS", year: "2009", url: "https://ntrs.nasa.gov/citations/20090012109" },
      { title: "Hazards of Human Spaceflight", source: "NASA Human Research Program", year: "2024", url: "https://www.nasa.gov/humans-in-space/hazards-of-human-spaceflight/" },
    ],
  },
];
