export interface PlanetaryStat {
  id: string;
  label: string;
  value: string;
  numericValue?: string;
  unit?: string;
  detail: string;
  source: string;
  sourceUrl: string;
  lastVerified: string;
}

export const MARS_KEY_STATS: PlanetaryStat[] = [
  {
    id: "distance",
    label: "Distance from Earth",
    value: "54.6M – 401M km",
    detail: "Average distance ~225 million km (12.5 light-minutes one way)",
    source: "NASA Mars Fact Sheet (NSSDCA)",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
    lastVerified: "2026-12",
  },
  {
    id: "diameter",
    label: "Equatorial Diameter",
    value: "6,792 km",
    detail: "About 53% of Earth's equatorial diameter (12,756 km)",
    source: "NASA Science — Mars Facts",
    sourceUrl: "https://science.nasa.gov/mars/facts/",
    lastVerified: "2026-12",
  },
  {
    id: "gravity",
    label: "Surface Gravity",
    value: "3.72 m/s²",
    detail: "38% of Earth gravity (0.379 g)",
    source: "NASA Mars Fact Sheet (NSSDCA)",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
    lastVerified: "2026-12",
  },
  {
    id: "temperature",
    label: "Mean Temperature",
    value: "-65 °C",
    detail: "Ranges roughly from -153 °C at poles to +20 °C at equator noon",
    source: "NASA Science — Mars Facts",
    sourceUrl: "https://science.nasa.gov/mars/facts/",
    lastVerified: "2026-12",
  },
  {
    id: "atmosphere",
    label: "Atmospheric CO₂",
    value: "95.32%",
    detail: "Nitrogen 2.7%, Argon 1.6%, Oxygen 0.13%, CO 0.08% (surface pressure ~6.1 mbar)",
    source: "NASA NSSDCA / MSL SAM",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
    lastVerified: "2026-12",
  },
  {
    id: "sol",
    label: "Martian Day (1 Sol)",
    value: "24h 37m 22s",
    detail: "24.6229 hours sidereal; 24h 39m 35s solar day (1 sol)",
    source: "NASA GISS Mars24",
    sourceUrl: "https://www.giss.nasa.gov/tools/mars24/help/algorithm.html",
    lastVerified: "2026-12",
  },
  {
    id: "moons",
    label: "Natural Satellites",
    value: "2 Moons",
    detail: "Phobos (22.5 km mean diameter) and Deimos (12.4 km)",
    source: "NASA Science — Mars Moons",
    sourceUrl: "https://science.nasa.gov/mars/moons/",
    lastVerified: "2026-12",
  },
];

export const ATMOSPHERE_COMPOSITION = [
  { gas: "Carbon Dioxide (CO₂)", percent: 95.32, earthPercent: 0.04, color: "#E67E45" },
  { gas: "Nitrogen (N₂)", percent: 2.7, earthPercent: 78.08, color: "#8BDCF5" },
  { gas: "Argon (Ar)", percent: 1.6, earthPercent: 0.93, color: "#64748B" },
  { gas: "Oxygen (O₂)", percent: 0.13, earthPercent: 20.95, color: "#34D399" },
  { gas: "Carbon Monoxide (CO)", percent: 0.08, earthPercent: 0.0001, color: "#F59E0B" },
  { gas: "Trace (H₂O, NO, etc.)", percent: 0.17, earthPercent: 0.00, color: "#A78BFA" },
];

export interface ComparisonMetric {
  id: string;
  metric: string;
  earth: string;
  mars: string;
  earthScore: number; // normalized 0-100 for charts
  marsScore: number;
  category: "Physical" | "Orbital" | "Environment" | "Habitability";
  notes: string;
  source: string;
  sourceUrl: string;
}

export const EARTH_VS_MARS: ComparisonMetric[] = [
  {
    id: "diameter",
    metric: "Equatorial Diameter",
    earth: "12,756 km",
    mars: "6,792 km",
    earthScore: 100,
    marsScore: 53.2,
    category: "Physical",
    notes: "Mars has about 28% of Earth's total surface area — roughly equal to Earth's dry land area.",
    source: "NASA NSSDCA",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
  },
  {
    id: "mass",
    metric: "Planetary Mass",
    earth: "5.972 × 10²⁴ kg",
    mars: "6.417 × 10²³ kg",
    earthScore: 100,
    marsScore: 10.7,
    category: "Physical",
    notes: "Earth is nearly 9.3 times more massive than Mars.",
    source: "NASA NSSDCA",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
  },
  {
    id: "gravity",
    metric: "Surface Gravity",
    earth: "9.807 m/s² (1.00 g)",
    mars: "3.721 m/s² (0.38 g)",
    earthScore: 100,
    marsScore: 37.9,
    category: "Physical",
    notes: "Long-term human physiological adaptation to 0.38 g remains scientifically unmeasured.",
    source: "NASA NSSDCA",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
  },
  {
    id: "pressure",
    metric: "Surface Atmospheric Pressure",
    earth: "1,013.25 mbar",
    mars: "~6.1 mbar (0.6% Earth)",
    earthScore: 100,
    marsScore: 0.6,
    category: "Environment",
    notes: "Below the Armstrong limit (~63 mbar); liquid water boils rapidly or freezes on the surface.",
    source: "NASA NSSDCA",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
  },
  {
    id: "atmosphere",
    metric: "Breathable Oxygen (O₂)",
    earth: "20.95%",
    mars: "0.13%",
    earthScore: 100,
    marsScore: 0.6,
    category: "Habitability",
    notes: "CO₂ dominates Mars at 95.32%, requiring pressurized habitats and ISRU oxygen generation (e.g., MOXIE).",
    source: "NASA MSL / NSSDCA",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
  },
  {
    id: "temperature",
    metric: "Mean Surface Temperature",
    earth: "+15 °C",
    mars: "-65 °C",
    earthScore: 85,
    marsScore: 22,
    category: "Environment",
    notes: "Extreme diurnal swings (>70 °C) occur due to Mars' thin, dry atmosphere.",
    source: "NASA Science",
    sourceUrl: "https://science.nasa.gov/mars/facts/",
  },
  {
    id: "day",
    metric: "Solar Day Length",
    earth: "24h 00m",
    mars: "24h 39m 35s (1 sol)",
    earthScore: 97.3,
    marsScore: 100,
    category: "Orbital",
    notes: "Nearly identical circadian length makes Mars uniquely compatible with human sleep cycles.",
    source: "NASA GISS Mars24",
    sourceUrl: "https://www.giss.nasa.gov/tools/mars24/help/algorithm.html",
  },
  {
    id: "year",
    metric: "Orbital Period (Year)",
    earth: "365.25 Earth days",
    mars: "686.98 Earth days (668.6 sols)",
    earthScore: 53.2,
    marsScore: 100,
    category: "Orbital",
    notes: "Mars' higher orbital eccentricity (0.093 vs 0.017) creates unequal season lengths.",
    source: "NASA NSSDCA",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
  },
  {
    id: "radiation",
    metric: "Surface Radiation Exposure",
    earth: "~0.6–2.4 mSv/yr (avg)",
    mars: "~230–300 mSv/yr (RAD est.)",
    earthScore: 8,
    marsScore: 100,
    category: "Habitability",
    notes: "Curiosity RAD measured ~0.64 mSv/day on the surface during solar minimum/moderate activity; solar particle events spike higher.",
    source: "Hassler et al. (2014) Science / NASA MSL RAD",
    sourceUrl: "https://science.nasa.gov/mission/msl-curiosity/science-instruments/#RAD",
  },
  {
    id: "water",
    metric: "Accessible Liquid Surface Water",
    earth: "~71% ocean coverage",
    mars: "0% persistent liquid (ice present)",
    earthScore: 100,
    marsScore: 12,
    category: "Habitability",
    notes: "Abundant polar and buried mid-latitude water ice confirmed; transient briny flows remain under study.",
    source: "NASA Mars Exploration",
    sourceUrl: "https://science.nasa.gov/mars/",
  },
  {
    id: "magnetic",
    metric: "Global Magnetic Field",
    earth: "Strong dipole (~25–65 μT)",
    mars: "None (crustal remnants only)",
    earthScore: 100,
    marsScore: 5,
    category: "Environment",
    notes: "Loss of the ancient dynamo (~4 billion years ago) accelerated solar-wind atmospheric stripping.",
    source: "NASA MAVEN",
    sourceUrl: "https://science.nasa.gov/mission/maven/",
  },
  {
    id: "moons",
    metric: "Natural Satellites",
    earth: "1 (Moon)",
    mars: "2 (Phobos & Deimos)",
    earthScore: 50,
    marsScore: 100,
    category: "Orbital",
    notes: "Both Martian moons are small, irregularly shaped, and likely captured asteroids or impact debris.",
    source: "NASA Science — Moons",
    sourceUrl: "https://science.nasa.gov/mars/moons/",
  },
];

export const DISCREPANCIES_NOTE = [
  {
    topic: "Mean Surface Temperature",
    variation: "-60 °C to -65 °C depending on averaging model",
    explanation:
      "NASA Science currently cites -65 °C (-85 °F), while older NSSDCA fact sheets report -63 °C (210 K). Variations reflect differences in diurnal, seasonal, and latitudinal weighting.",
    sources: [
      { label: "NASA Science", url: "https://science.nasa.gov/mars/facts/" },
      { label: "NASA NSSDCA", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html" },
    ],
  },
  {
    topic: "Atmospheric Pressure at Datum",
    variation: "6.1 mbar to 6.36 mbar (seasonal CO₂ cycle ±25%)",
    explanation:
      "Up to ~25% of Mars' CO₂ atmosphere condenses onto the winter polar cap and sublimates each summer, shifting global mean surface pressure significantly across the Martian year.",
    sources: [
      { label: "NASA NSSDCA", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html" },
      { label: "Viking / MSL Pressures", url: "https://science.nasa.gov/mission/msl-curiosity/" },
    ],
  },
];
