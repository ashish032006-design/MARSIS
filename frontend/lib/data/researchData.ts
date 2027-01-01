export type EvidenceTag =
  | "Confirmed Discovery"
  | "Scientific Interpretation"
  | "Working Hypothesis"
  | "Open Question";

export interface ResearchSection {
  title: string;
  body: string;
  evidence: EvidenceTag;
  keyPoints: string[];
  source: string;
  sourceUrl: string;
}

export interface ResearchCategory {
  id: string;
  code: string;
  title: string;
  tagline: string;
  accent: string;
  sections: ResearchSection[];
}

export const RESEARCH_CATEGORIES: ResearchCategory[] = [
  {
    id: "planetary-science",
    code: "CAT-A",
    title: "Planetary Science",
    tagline: "Formation, internal structure, magnetic history, volcanism, and climate cycles.",
    accent: "#E67E45",
    sections: [
      {
        title: "Formation & Internal Structure",
        body: "Mars formed roughly 4.5 billion years ago from the solar nebula. NASA's InSight lander measured over 1,300 marsquakes, revealing a crust ~24–72 km thick, a silicate mantle, and a liquid iron-nickel core laced with lighter elements (~1,830 km radius).",
        evidence: "Confirmed Discovery",
        keyPoints: [
          "Core radius ~1,830 km — larger and less dense than pre-InSight estimates.",
          "Lacks active plate tectonics today, enabling giant stationary volcanoes like Olympus Mons.",
          "Crustal dichotomy: ancient cratered southern highlands vs. smoother, lower northern plains.",
        ],
        source: "NASA InSight Mission Science",
        sourceUrl: "https://science.nasa.gov/mission/insight/",
      },
      {
        title: "Magnetic Field & Early Dynamo Loss",
        body: "Mars has no global dipole magnetic field today, only strongly magnetized patches of ancient crust mapped by Mars Global Surveyor. The internal dynamo likely shut down ~3.7–4.1 billion years ago, exposing the atmosphere directly to solar wind stripping.",
        evidence: "Scientific Interpretation",
        keyPoints: [
          "No global magnetic shield against solar wind or charged cosmic particles.",
          "Crustal magnetic anomalies remain strongest in the ancient southern hemisphere.",
        ],
        source: "NASA MAVEN / Mars Global Surveyor",
        sourceUrl: "https://science.nasa.gov/mission/maven/",
      },
      {
        title: "Volcanism, Impact Craters & Weather",
        body: "Mars hosts the largest shield volcanoes in the Solar System (Tharsis Montes, Olympus Mons) alongside massive basins like Hellas Planitia. Seasonal CO₂ condensation drives dust devils and occasional planet-encircling dust storms.",
        evidence: "Confirmed Discovery",
        keyPoints: [
          "Axial tilt ~25.19° creates Earth-like seasons lasting roughly twice as long.",
          "Major global dust storms occur unpredictably during southern spring/summer perihelion.",
        ],
        source: "NASA Mars Exploration Program",
        sourceUrl: "https://science.nasa.gov/mars/",
      },
    ],
  },
  {
    id: "water-on-mars",
    code: "CAT-B",
    title: "Water on Mars",
    tagline: "Ancient river deltas, hydrated minerals, buried glaciers, and polar ice reservoirs.",
    accent: "#8BDCF5",
    sections: [
      {
        title: "Evidence of Ancient Liquid Water",
        body: "Orbital imagery and rover geology confirm Mars once possessed widespread liquid water ~3.5–4 billion years ago, carving branching valley networks, outflow flood channels, and deltaic lake basins such as Jezero and Gale Craters.",
        evidence: "Confirmed Discovery",
        keyPoints: [
          "Rounded river pebbles and cross-bedded delta sandstones observed in situ by Curiosity and Perseverance.",
          "Widespread phyllosilicate (clay) minerals require prolonged neutral-to-alkaline liquid water to form.",
        ],
        source: "NASA Mars Exploration — Water",
        sourceUrl: "https://science.nasa.gov/mars/",
      },
      {
        title: "Polar & Subsurface Water Ice",
        body: "Millions of cubic kilometers of water ice remain locked inside the north and south polar layered deposits and buried beneath mid-latitude regolith debris aprons (mapped by Mars Odyssey, MRO SHARAD, Mars Express, and unearthed by Phoenix in 2008).",
        evidence: "Confirmed Discovery",
        keyPoints: [
          "Phoenix physically excavated bright water-ice trenches at 68°N latitude in 2008.",
          "Fresh meteoroid impacts imaged by MRO routinely excavate buried pure ice at mid-latitudes.",
        ],
        source: "NASA SWIM / MRO SHARAD",
        sourceUrl: "https://science.nasa.gov/mission/mars-reconnaissance-orbiter/",
      },
      {
        title: "Debated Present-Day Liquid Water Claims",
        body: "Recurring Slope Lineae (RSL) and bright basal radar echoes beneath the south polar cap prompted hypotheses of briny liquid flows or subglacial lakes. Follow-up modeling suggests dry granular avalanches and cold clay/layered rock remain plausible non-liquid explanations.",
        evidence: "Open Question",
        keyPoints: [
          "No persistent surface liquid water body has been confirmed on Mars today.",
          "Salty brines remain theoretically metastable briefly under select temperature/humidity spikes.",
        ],
        source: "NASA JPL / Mars Express MARSIS Literature",
        sourceUrl: "https://www.esa.int/Science_Exploration/Space_Science/Mars_Express",
      },
    ],
  },
  {
    id: "search-for-life",
    code: "CAT-C",
    title: "Search for Life",
    tagline: "Strict evidence separation: organic chemistry ≠ confirmed extraterrestrial life.",
    accent: "#34D399",
    sections: [
      {
        title: "Important Scientific Status Statement",
        body: "No confirmed evidence of past or present extraterrestrial life has been discovered on Mars. Research focuses on ancient habitability, organic carbon preservation, and collecting rock cores for rigorous Earth-based laboratory verification.",
        evidence: "Confirmed Discovery",
        keyPoints: [
          "Confirmed: Ancient habitable lake environments (e.g., Gale Crater, Jezero Crater).",
          "Confirmed: Diverse abiotic/potentially biotic organic carbon molecules exist in ancient rocks.",
          "Unconfirmed: Whether microbial life ever emerged on Mars remains completely open.",
        ],
        source: "NASA Astrobiology Program",
        sourceUrl: "https://astrobiology.nasa.gov/",
      },
      {
        title: "Organic Molecules & Potential Biosignatures",
        body: "Both Curiosity (SAM) and Perseverance (SHERLOC) detected organic carbon compounds — the chemical building blocks of life. Crucially, organic molecules are also produced by meteorites, water-rock serpentinization, and hydrothermal chemistry with zero biology involved.",
        evidence: "Scientific Interpretation",
        keyPoints: [
          "Perseverance's 'Cheyava Falls' core sample exhibits leopard-spot redox chemistry consistent with both abiotic reactions and ancient microbial metabolism.",
          "Definitive biosignature evaluation typically requires Earth laboratory instruments (Mars Sample Return).",
        ],
        source: "NASA Perseverance Science Team",
        sourceUrl: "https://science.nasa.gov/mission/mars-2020-perseverance/",
      },
      {
        title: "The Martian Methane Mystery",
        body: "Curiosity's SAM instrument measures subtle seasonal background methane (CH₄) spikes at Gale Crater, whereas ESA's ExoMars Trace Gas Orbiter finds virtually zero methane at higher altitudes. Why those measurements diverge — and whether methane is geological or biological — remains unresolved.",
        evidence: "Open Question",
        keyPoints: [
          "ISRO's Mangalyaan (MSM) and ESA's TGO constrain upper-atmosphere methane abundances.",
          "Abiotic serpentinization or trapped ancient clathrate release remain leading hypotheses.",
        ],
        source: "NASA MSL / ESA ExoMars TGO",
        sourceUrl: "https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/Exploration/ExoMars",
      },
    ],
  },
  {
    id: "atmosphere-climate",
    code: "CAT-D",
    title: "Atmosphere & Climate",
    tagline: "CO₂ pressure cycles, ionizing radiation, dust dynamics, and atmospheric escape.",
    accent: "#60A5FA",
    sections: [
      {
        title: "Ultra-Thin CO₂ Atmosphere & Pressure Cycle",
        body: "Mars' mean surface pressure (~6.1 mbar) is less than 1% of Earth's sea-level pressure, dominated by 95.32% CO₂. Every winter, ~25% of the planet's atmospheric mass freezes onto the polar ice cap and sublimates back in spring.",
        evidence: "Confirmed Discovery",
        keyPoints: [
          "Too thin to retain significant greenhouse warmth today (-65 °C mean).",
          "Provides abundant carbon & oxygen feedstock for ISRU propellant and breathing gas.",
        ],
        source: "NASA Mars Fact Sheet (NSSDCA)",
        sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
      },
      {
        title: "Radiation Environment & Atmospheric Escape",
        body: "With minimal atmospheric shielding (~20 g/cm² vertical column vs. Earth's 1,033 g/cm²) and no global magnetosphere, surface radiation reaches ~0.64 mSv/day nominal — much higher during Solar Particle Events. MAVEN tracks ongoing atmospheric gas loss to space.",
        evidence: "Confirmed Discovery",
        keyPoints: [
          "MAVEN measured isotopic enrichment (heavy Argon/Hydrogen) proving massive past atmospheric loss.",
          "Deep regolith, ice, or lava-tube shielding dramatically mitigates human radiation exposure.",
        ],
        source: "NASA MAVEN / Curiosity RAD",
        sourceUrl: "https://science.nasa.gov/mission/maven/",
      },
    ],
  },
  {
    id: "geology-mineralogy",
    code: "CAT-E",
    title: "Geology & Mineralogy",
    tagline: "Basalt, iron oxides, clays, sulfates, and reactive perchlorate salts.",
    accent: "#F59E0B",
    sections: [
      {
        title: "Primary Minerals & The Red Color",
        body: "The Martian crust is overwhelmingly basaltic (rich in olivine, pyroxene, and plagioclase feldspar). Fine dust coated with oxidized iron minerals (especially hematite and nanophase ferric oxides) gives Mars its iconic rust-orange hue.",
        evidence: "Confirmed Discovery",
        keyPoints: [
          "Basalt dominates volcanic plains, dark sand dunes, and shield volcanoes.",
          "Crystalline 'blueberry' hematite spherules found by Opportunity formed in acidic groundwater.",
        ],
        source: "NASA JPL / Mars Exploration Rovers",
        sourceUrl: "https://science.nasa.gov/mars/",
      },
      {
        title: "Clays, Sulfates & Perchlorates",
        body: "Phyllosilicates (clays) trace Mars' earliest neutral-pH watery era (Noachian), while sulfates record a later drying/acidifying transition (Hesperian). Perchlorate salts (0.5–1% of regolith), first verified by Phoenix, lower freezing points of brines but pose toxicity hazards for human crews.",
        evidence: "Confirmed Discovery",
        keyPoints: [
          "Sulfates indicate evaporating ancient basins and episodic acid water.",
          "Perchlorates must be removed from dust habitats and agricultural growth media.",
        ],
        source: "NASA Phoenix / MRO CRISM / Curiosity CheMin",
        sourceUrl: "https://science.nasa.gov/mission/phoenix/",
      },
    ],
  },
];

export const INTERIOR_LAYERS = [
  { name: "Oxidized Dust & Regolith", depth: "0 – ~100 m", composition: "Basaltic dust, iron oxides, perchlorates", color: "#E67E45" },
  { name: "Crust (Layered Basalt)", depth: "0 – 24 to 72 km", composition: "Fractured basalt, ancient sedimentary strata", color: "#C75B39" },
  { name: "Silicate Mantle", depth: "~40 – 1,560 km", composition: "Iron-rich silicate minerals (mostly solid)", color: "#8F3A22" },
  { name: "Liquid Metallic Core", depth: "Radius ~1,830 km", composition: "Molten iron-nickel alloy with S, O, C, H", color: "#F59E0B" },
];

export const INTERNAL_COMPOSITION_CHART = [
  { layer: "Core Radius %", mars: 54, earth: 55 },
  { layer: "Crust Thickness (km avg)", mars: 45, earth: 25 },
  { layer: "Iron Oxide Surface %", mars: 18, earth: 6 },
  { layer: "Bulk Density (×10)", mars: 39.3, earth: 55.1 },
];
