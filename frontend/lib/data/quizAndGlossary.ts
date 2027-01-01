export interface QuizQuestion {
  id: string;
  difficulty: "Beginner" | "Intermediate" | "Research";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    difficulty: "Beginner",
    question: "Approximately how long is one Martian solar day (1 sol)?",
    options: ["12 hours 15 minutes", "24 hours 39 minutes", "38 hours 10 minutes", "687 Earth hours"],
    correctIndex: 1,
    explanation: "One Martian sol lasts 24h 39m 35s — remarkably close to Earth's 24-hour circadian day.",
    source: "NASA GISS Mars24",
  },
  {
    id: "q2",
    difficulty: "Beginner",
    question: "Which gas makes up ~95.3% of Mars' atmosphere?",
    options: ["Nitrogen", "Oxygen", "Carbon Dioxide", "Methane"],
    correctIndex: 2,
    explanation: "Carbon dioxide (CO₂) accounts for 95.32% of the thin Martian atmosphere (~6.1 mbar mean surface pressure).",
    source: "NASA NSSDCA Fact Sheet",
  },
  {
    id: "q3",
    difficulty: "Beginner",
    question: "What is the name of India's historic Mars orbiter launched by ISRO in 2013?",
    options: ["Chandrayaan-2", "Mars Orbiter Mission (Mangalyaan)", "Aditya-L1", "Gaganyaan"],
    correctIndex: 1,
    explanation: "ISRO's Mars Orbiter Mission (Mangalyaan) entered Mars orbit on September 24, 2014 on its very first attempt.",
    source: "ISRO Official",
  },
  {
    id: "q4",
    difficulty: "Intermediate",
    question: "Which Perseverance experiment successfully generated 122 grams of oxygen directly from Martian CO₂?",
    options: ["SHERLOC", "MOXIE", "PIXL", "MEDA"],
    correctIndex: 1,
    explanation: "MOXIE used high-temperature solid-oxide electrolysis across 16 runs (2021–2023) to split CO₂ into O₂ and CO.",
    source: "NASA JPL MOXIE",
  },
  {
    id: "q5",
    difficulty: "Intermediate",
    question: "Which ISRO Mangalyaan payload analyzed Mars' exospheric neutral gas composition (detecting Argon-40)?",
    options: ["MCC", "MSM", "MENCA", "TIS"],
    correctIndex: 2,
    explanation: "MENCA (Mars Exospheric Neutral Composition Analyser) measured neutral gas species including suprathermal Argon-40.",
    source: "ISRO / ISSDC",
  },
  {
    id: "q6",
    difficulty: "Intermediate",
    question: "Which crater did NASA's Perseverance rover land in to study an ancient river delta?",
    options: ["Gale Crater", "Jezero Crater", "Hellas Planitia", "Victoria Crater"],
    correctIndex: 1,
    explanation: "Perseverance landed in Jezero Crater (~45 km wide) in February 2021 because its clay-bearing delta may preserve ancient biosignatures.",
    source: "NASA Mars 2020",
  },
  {
    id: "q7",
    difficulty: "Research",
    question: "What is the approximate nominal annual ionizing radiation dose measured on the Martian surface by Curiosity's RAD?",
    options: ["~2.4 mSv/yr", "~230–300 mSv/yr", "~15 Sv/yr", "0 mSv/yr"],
    correctIndex: 1,
    explanation: "Curiosity's RAD measured ~0.64 mSv/day during nominal solar conditions, roughly 100× Earth's typical background rate.",
    source: "Hassler et al. (2014) / NASA MSL RAD",
  },
  {
    id: "q8",
    difficulty: "Research",
    question: "Which statement accurately reflects the scientific status of life on Mars?",
    options: [
      "Fossilized microbes were confirmed inside Jezero Crater",
      "Active microbial colonies were photographed by Curiosity",
      "Ancient habitable environments & organic molecules are confirmed, but NO life has been confirmed",
      "Viking permanently proved Mars is completely sterile",
    ],
    correctIndex: 2,
    explanation: "Organic carbon can form abiotically. No extraterrestrial life has been confirmed on Mars to date.",
    source: "NASA Astrobiology Program",
  },
  {
    id: "q9",
    difficulty: "Research",
    question: "What core radius did NASA's InSight seismology mission estimate for Mars?",
    options: ["~620 km solid core", "~1,830 km liquid iron-nickel alloy core", "~3,100 km rocky core", "No metallic core exists"],
    correctIndex: 1,
    explanation: "Seismic waves recorded by InSight SEIS indicated a large molten metallic core with a radius around 1,830 km.",
    source: "NASA InSight Science",
  },
];

export interface GlossaryTerm {
  term: string;
  category: string;
  definition: string;
}

export const MARS_GLOSSARY: GlossaryTerm[] = [
  { term: "Sol", category: "Timekeeping", definition: "One Martian solar day, lasting 24 hours, 39 minutes, and 35 seconds." },
  { term: "MSD (Mars Sol Date)", category: "Timekeeping", definition: "Continuous Julian-like count of Martian sols used by NASA/JPL mission planners." },
  { term: "ISRU", category: "Colonization", definition: "In-Situ Resource Utilization — harvesting local Martian CO₂, ice, or regolith instead of launching supplies from Earth." },
  { term: "MOXIE", category: "Technology", definition: "Mars Oxygen In-Situ Resource Utilization Experiment aboard Perseverance that split atmospheric CO₂ into oxygen." },
  { term: "Perchlorate", category: "Chemistry", definition: "Reactive chlorine-oxygen salts (0.5–1% in Martian dust) toxic to human thyroid function and requiring mitigation." },
  { term: "Biosignature", category: "Astrobiology", definition: "Any substance, structure, or pattern providing scientific evidence of past or present life." },
  { term: "Hohmann Transfer", category: "Astrodynamics", definition: "Energy-efficient elliptical orbit trajectory connecting Earth and Mars during launch windows every ~26 months." },
  { term: "Regolith", category: "Geology", definition: "Loose, dusty, broken rock and oxidized basalt covering the solid bedrock of Mars." },
  { term: "ECLSS", category: "Life Support", definition: "Environmental Control and Life Support System — manages air, water recycling (~98% on ISS), and CO₂ scrubbing." },
  { term: "MOI", category: "Missions", definition: "Mars Orbit Insertion — critical braking burn capturing an approaching spacecraft into Martian orbit." },
  { term: "Sabatier Reaction", category: "Chemistry", definition: "Chemical process reacting CO₂ + H₂ to produce methane (CH₄) rocket fuel and water." },
  { term: "GCR / SPE", category: "Radiation", definition: "Galactic Cosmic Rays (steady high-energy ions) and Solar Particle Events (acute intense radiation bursts from solar flares)." },
  { term: "Phyllosilicates", category: "Mineralogy", definition: "Clay minerals formed by prolonged interaction between basaltic rock and neutral-pH liquid water." },
  { term: "Solar Conjunction", category: "Comms", definition: "Alignment occurring every ~26 months when the Sun blocks direct radio communication between Earth and Mars for ~2 weeks." },
];

export const LEARNING_FLASHCARDS = [
  { front: "Why is Mars red?", back: "Iron-rich basaltic dust oxidized into ferric oxides (hematite/rust) coating the planet's surface." },
  { front: "How tall is Olympus Mons?", back: "~21.9 km above the Martian datum — roughly 2.5× Mount Everest's height above sea level." },
  { front: "Can humans breathe Mars air?", back: "No. Mars air is 95.3% CO₂, only 0.13% O₂, and at 0.6% of Earth's atmospheric pressure." },
  { front: "Why did Mangalyaan make history?", back: "ISRO became the first Asian space agency to reach Mars orbit and the first worldwide to succeed on a maiden attempt (2014)." },
];
