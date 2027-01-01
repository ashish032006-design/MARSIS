export type TRLLevel = "Demonstrated" | "Experimental / Partial" | "Theoretical / Proposed";

export interface ColonizationModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  trl: TRLLevel;
  summary: string;
  challenges: string[];
  solutions: string[];
  keyMetric: string;
  keyMetricLabel: string;
  source: string;
  sourceUrl: string;
}

export const COLONIZATION_MODULES: ColonizationModule[] = [
  {
    id: "survival",
    number: 1,
    title: "Human Survival Challenges",
    subtitle: "Environmental extremes that make unprotected survival impossible.",
    trl: "Experimental / Partial",
    summary:
      "Mars presents simultaneous lethal hazards: near-vacuum pressure (~6.1 mbar), unbreathable CO₂ air, extreme cold (-65 °C mean), pervasive toxic perchlorates in dust, global dust storms, and ~230–300 mSv/yr ionizing radiation.",
    challenges: [
      "Low atmospheric pressure below the Armstrong limit causes instant ebullism without pressure suits.",
      "Fine abrasive dust contains 0.5–1% perchlorates capable of disrupting thyroid function.",
      "6-to-22 minute one-way communication latency requires autonomous medical & life-support decisions.",
      "Prolonged isolation inside small habitats creates acute psychological and interpersonal strain.",
    ],
    solutions: [
      "Layered pressurized habitats with redundant airlocks and suitport dust mitigation.",
      "Multi-modal radiation storm shelters and real-time dosimetry.",
      "Autonomous onboard triage, AI decision support, and telemedicine protocols.",
    ],
    keyMetric: "~6.1 mbar",
    keyMetricLabel: "Mean surface pressure (0.6% Earth)",
    source: "NASA Human Research Program / NSSDCA",
    sourceUrl: "https://www.nasa.gov/humans-in-space/hazards-of-human-spaceflight/",
  },
  {
    id: "habitats",
    number: 2,
    title: "Mars Habitats & Radiation Shielding",
    subtitle: "Engineering durable pressurized ecosystems against vacuum and cosmic rays.",
    trl: "Theoretical / Proposed",
    summary:
      "Future Martian bases combine pre-deployed rigid/inflatable core modules with thick local radiation shielding — using compacted Martian regolith, buried water-ice shells, or natural volcanic lava tubes.",
    challenges: [
      "High launch mass penalty for thick metallic shielding sent from Earth.",
      "Micrometeoroids, dust abrasion, and extreme thermal cycling (-100 °C to +20 °C daily).",
      "Structural fatigue at pressure joints and airlock seals.",
    ],
    solutions: [
      "Subsurface lava-tube habitats providing tens of meters of natural basalt shielding.",
      "Inflatable Kevlar/Vectran domes overprinted with sintered Martian regolith (3D printing concepts).",
      "Dedicated emergency water-walled storm shelters against Solar Particle Events (SPE).",
    ],
    keyMetric: "1–3 m",
    keyMetricLabel: "Target regolith shielding thickness (est.)",
    source: "NASA Centennial Challenges / NTRS DRA 5.0",
    sourceUrl: "https://ntrs.nasa.gov/citations/20090012109",
  },
  {
    id: "oxygen",
    number: 3,
    title: "Oxygen Production (ISRU)",
    subtitle: "Converting Mars' 95.3% CO₂ atmosphere into breathable air and rocket oxidizer.",
    trl: "Demonstrated",
    summary:
      "NASA's MOXIE experiment aboard Perseverance demonstrated solid-oxide electrolysis directly on the Martian surface, producing 122 grams of high-purity O₂ — validating the physics for human-scale plants.",
    challenges: [
      "Scaling MOXIE from ~6–12 g/hr to ~2–3 kg/hr needed for rocket ascent propellant (LOX).",
      "Dust clogging intake compressors and maintaining 800 °C ceramic electrolysis stacks reliably.",
      "Significant continuous electrical power demand (~25–30 kW for full propellant scale).",
    ],
    solutions: [
      "Next-generation solid-oxide electrolysis stacks with automated particulate filtration.",
      "Sabatier reactors combining atmospheric CO₂ + extracted H₂ to synthesize methane fuel (CH₄) + O₂.",
    ],
    keyMetric: "122 g O₂",
    keyMetricLabel: "Produced by MOXIE on Mars (2021–2023)",
    source: "NASA JPL — MOXIE Final Results",
    sourceUrl: "https://science.nasa.gov/mission/mars-2020-perseverance/moxie/",
  },
  {
    id: "water",
    number: 4,
    title: "Water Extraction & Recycling",
    subtitle: "Harvesting buried glaciers and closing the life-support water loop.",
    trl: "Experimental / Partial",
    summary:
      "NASA's ISS Environmental Control & Life Support System (ECLSS) already recycles ~98% of crew water. On Mars, closed-loop recycling will be paired with drilling and melting buried mid-latitude ice sheets.",
    challenges: [
      "Locating clean, shallow (<1–5 m) subsurface ice at sunlit equatorial/mid-latitudes.",
      "Energy-intensive sublimation/melting and removal of dissolved perchlorate salts.",
      "Managing brine corrosion and long-term cryogenic/liquid storage.",
    ],
    solutions: [
      "Rodriguez Well ('Rodwell') subsurface ice-melting probes tested in Antarctica.",
      "Reverse osmosis + catalytic perchlorate reduction + multi-stage UV sterilization.",
      "ISS-heritage closed-loop urine/humidity recovery targeting >95–98% recycle efficiency.",
    ],
    keyMetric: "~98%",
    keyMetricLabel: "ISS water recovery achieved (2023)",
    source: "NASA ECLSS / Mars Subsurface Ice Mapping (SWIM)",
    sourceUrl: "https://www.nasa.gov/missions/station/iss-research/nasa-achieves-water-recovery-milestone-on-international-space-station/",
  },
  {
    id: "food",
    number: 5,
    title: "Food Production & Agriculture",
    subtitle: "Controlled-environment hydroponics and aeroponics under artificial LEDs.",
    trl: "Experimental / Partial",
    summary:
      "Because Martian sunlight is ~43% of Earth's intensity and raw regolith lacks organic nutrients and contains toxic perchlorates, early colonies will rely on shelf-packed food plus indoor LED hydroponic/aeroponic farms.",
    challenges: [
      "Perchlorates must be washed or remediated before any regolith-based farming.",
      "High electrical energy required for growth lighting and climate control.",
      "Microbial contamination control and long-term nutritional vitamin degradation.",
    ],
    solutions: [
      "Closed-loop aeroponics reducing water use up to 90% vs. conventional farming.",
      "NASA Veggie / APH heritage LED recipes optimizing leafy greens, dwarf wheat, and legumes.",
      "Microalgae/cyanobacteria bioreactors supplementing protein and CO₂ scrubbing.",
    ],
    keyMetric: "~43%",
    keyMetricLabel: "Solar irradiance relative to Earth",
    source: "NASA Veggie & Crop Production Research",
    sourceUrl: "https://www.nasa.gov/content/growing-plants-in-space",
  },
  {
    id: "energy",
    number: 6,
    title: "Energy Systems (Solar & Fission)",
    subtitle: "Reliable baseload power through dust storms and 12-hour Martian nights.",
    trl: "Experimental / Partial",
    summary:
      "Global dust storms can cut solar power by >90% for weeks (ending Opportunity and InSight). NASA studies therefore favor compact nuclear fission surface reactors (like Kilopower/FSP) complemented by solar arrays and batteries.",
    challenges: [
      "Dust settling reduces solar panel output relentlessly without active cleaning.",
      "12+ hour cold nights require massive battery mass for solar-only bases.",
      "Nuclear systems require heat rejection radiators in thin air and strict launch safety.",
    ],
    solutions: [
      "10–40 kWe compact fission reactors (Kilopower ground-tested successfully in 2018).",
      "Deployable dust-shedding solar arrays with electrodynamic dust shields.",
      "Regenerative fuel cells & lithium-ion arrays for load balancing and mobile rovers.",
    ],
    keyMetric: "40 kWe",
    keyMetricLabel: "NASA Fission Surface Power target class",
    source: "NASA Kilopower / FSP Program",
    sourceUrl: "https://www.nasa.gov/directorates/stmd/tech-demo-missions-program/kilopower/",
  },
  {
    id: "health",
    number: 7,
    title: "Human Health & Physiology",
    subtitle: "Counteracting 0.38 g gravity, cosmic radiation, and 2–3 year isolation.",
    trl: "Experimental / Partial",
    summary:
      "ISS astronauts experience bone mineral density loss, muscle atrophy, fluid shifts affecting vision (SANS), and elevated radiation risk in 0 g. Whether 0.38 g on Mars prevents these effects over multi-year stays is currently unknown.",
    challenges: [
      "Unknown dose-response of 0.38 g partial gravity on musculoskeletal & cardiovascular health.",
      "Galactic Cosmic Ray (GCR) heavy ions increase lifetime cancer and CNS risks.",
      "No emergency evacuation option during unfavorable Earth-Mars orbital alignment.",
    ],
    solutions: [
      "Daily resistive exercise hardware, nutrition, and potential short-radius centrifuges.",
      "Pharmacological countermeasures and active/passive radiation shielding.",
      "Autonomous medical imaging, surgical stabilization kits, and 3D-printed tools.",
    ],
    keyMetric: "~230–300 mSv",
    keyMetricLabel: "Estimated nominal annual Mars surface dose",
    source: "NASA Human Research Program / Hassler et al.",
    sourceUrl: "https://www.nasa.gov/humans-in-space/human-research-program/",
  },
];

export interface ColonyStructure {
  id: string;
  name: string;
  category: "Habitat" | "Life Support" | "Power" | "Comms" | "Mobility" | "Science";
  trl: TRLLevel;
  position: [number, number, number];
  color: string;
  purpose: string;
  howItWorks: string;
  resources: string[];
  challenges: string[];
  reference: string;
}

export const COLONY_STRUCTURES: ColonyStructure[] = [
  {
    id: "main-hab",
    name: "Central Pressurized Habitat Dome",
    category: "Habitat",
    trl: "Theoretical / Proposed",
    position: [0, 0, 0],
    color: "#E2E8F0",
    purpose: "Primary crew living quarters, command deck, medical bay, and dining common area.",
    howItWorks: "Multi-layer pressurized shell with external sintered regolith berm providing thermal insulation and radiation attenuation.",
    resources: ["~70–101 kPa O₂/N₂ mix", "15–25 kW steady HVAC/ECLSS load", "Closed-loop water system"],
    challenges: ["Seal integrity under -100°C thermal swings", "Dust-lock decontamination"],
    reference: "NASA NTRS DRA 5.0 Surface Architecture",
  },
  {
    id: "greenhouse",
    name: "Hydroponic Bio-Greenhouse",
    category: "Life Support",
    trl: "Experimental / Partial",
    position: [-4.2, 0, 2.2],
    color: "#34D399",
    purpose: "Produces leafy greens, dwarf wheat, legumes, and supplemental oxygen while aiding crew morale.",
    howItWorks: "Stacked vertical LED aeroponic racks inside a heavily insulated dome utilizing recovered CO₂ and greywater nutrients.",
    resources: ["High LED electrical load", "Nutrient solutions", "Filtered water"],
    challenges: ["Thermal loss through transparent glazing", "Microbial biofilm control"],
    reference: "NASA Veggie / Controlled Environment Agriculture",
  },
  {
    id: "moxie-plant",
    name: "ISRU Oxygen & Sabatier Plant",
    category: "Life Support",
    trl: "Demonstrated",
    position: [4.2, 0, 2.6],
    color: "#E67E45",
    purpose: "Extracts CO₂ from the Martian atmosphere to manufacture breathable O₂ and liquid methane/LOX ascent propellant.",
    howItWorks: "Scaled-up solid-oxide electrolysis (MOXIE heritage) paired with Sabatier hydrogenation reactors and cryogenic liquefaction.",
    resources: ["Atmospheric CO₂", "Water/Hydrogen feedstock", "25–40 kW continuous power"],
    challenges: ["800°C thermal cycling", "Intake dust mitigation"],
    reference: "NASA JPL MOXIE (Perseverance, 2021–2023)",
  },
  {
    id: "ice-extractor",
    name: "Subsurface Ice Extractor (Rodwell)",
    category: "Life Support",
    trl: "Experimental / Partial",
    position: [-4.8, 0, -3.5],
    color: "#8BDCF5",
    purpose: "Drills into buried water-ice glaciers and melts clean water for drinking, agriculture, and electrolysis.",
    howItWorks: "Heated borehole melts an underground cavern ('Rodriguez Well') and pumps liquid water to heated filtration tanks.",
    resources: ["Thermal heat source", "Subsurface ice deposit", "Perchlorate scrubbers"],
    challenges: ["Perchlorate removal", "Borehole refreezing in permafrost"],
    reference: "NASA SWIM Ice Mapping & Antarctic Rodwell trials",
  },
  {
    id: "solar-farm",
    name: "Photovoltaic Solar Array Field",
    category: "Power",
    trl: "Demonstrated",
    position: [5.5, 0, -3.2],
    color: "#38BDF8",
    purpose: "Daytime auxiliary electricity for lighting, battery charging, and daytime ISRU loads.",
    howItWorks: "Sun-tracking high-efficiency multi-junction arrays with experimental electrodynamic dust-shedding coatings.",
    resources: ["Low maintenance", "Battery bank pairing"],
    challenges: ["Global dust storms cut irradiance >90%", "Dust film accumulation"],
    reference: "NASA Solar Array & Electrodynamic Dust Shield tests",
  },
  {
    id: "fission-reactor",
    name: "Fission Surface Power Unit",
    category: "Power",
    trl: "Experimental / Partial",
    position: [8.0, 0, -0.5],
    color: "#F59E0B",
    purpose: "Uninterrupted 24/7 baseload electricity through Martian nights and multi-week dust storms.",
    howItWorks: "Compact enriched-uranium core with Stirling power conversion and umbrella-shaped heat rejection radiators, stationed away from crew behind terrain berm.",
    resources: ["Zero atmospheric oxygen required", "Multi-year core life"],
    challenges: ["Mass transport", "Planetary protection & safety shielding"],
    reference: "NASA Kilopower / KRUSTY Test (2018)",
  },
  {
    id: "comms-dish",
    name: "Deep Space Optical & X-Band Array",
    category: "Comms",
    trl: "Demonstrated",
    position: [0.5, 0, -5.2],
    color: "#A78BFA",
    purpose: "High-rate Earth uplink/downlink, orbital relay coordination, and local Mars surface Wi-Fi/LTE mast.",
    howItWorks: "High-gain steerable dish plus optical laser terminal (similar to NASA DSOC demo) relaying through Mars orbiters.",
    resources: ["~1–2 kW peak", "Line-of-sight to orbiters"],
    challenges: ["Solar conjunction blackout every ~26 months", "6–22 min one-way lag"],
    reference: "NASA Deep Space Optical Communications (DSOC)",
  },
  {
    id: "landing-pad",
    name: "Sintered Regolith Landing Pad",
    category: "Mobility",
    trl: "Theoretical / Proposed",
    position: [-7.5, 0, 5.2],
    color: "#94A3B8",
    purpose: "Hardened launch/landing zone preventing rocket plume ejecta from blasting habitats and solar panels.",
    howItWorks: "Autonomous robotic pavers microwave- or laser-sinter loose dust into durable basaltic blast pads surrounded by protective berms.",
    resources: ["Local regolith", "Autonomous paver bots"],
    challenges: ["Extreme thermal exhaust shocks", "Distance from habs (>500m recommended)"],
    reference: "NASA Swamp Works / Pad Construction Studies",
  },
  {
    id: "rover",
    name: "Pressurized Exploration Rover",
    category: "Mobility",
    trl: "Experimental / Partial",
    position: [2.2, 0, 5.0],
    color: "#C75B39",
    purpose: "Extended multi-day field geology traverses away from the base without spacesuit fatigue.",
    howItWorks: "Battery-electric chassis with suitports allowing astronauts to step straight into dust-excluded exterior spacesuits.",
    resources: ["Rechargeable Li-ion / fuel cell pack", "Portable oxygen reserves"],
    challenges: ["Wheel wear on sharp basalt", "Sand/regolith entrapment"],
    reference: "NASA Space Exploration Vehicle (SEV) prototype",
  },
  {
    id: "underground-lab",
    name: "Subsurface Research Bunker",
    category: "Science",
    trl: "Theoretical / Proposed",
    position: [-1.8, 0, -2.8],
    color: "#60A5FA",
    purpose: "Shielded core-sample astrobiology lab and emergency solar-storm shelter.",
    howItWorks: "Excavated trench module covered by ≥2.5 m of compacted regolith keeping interior radiation far below surface levels.",
    resources: ["Cleanroom gloveboxes", "Low-vibration seismology & microscopy bay"],
    challenges: ["Heavy excavation equipment mass", "Planetary forward-contamination isolation"],
    reference: "NASA Subsurface Habitation & Planetary Protection",
  },
];
