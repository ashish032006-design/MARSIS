export interface GalleryImageItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  agency: "NASA" | "ISRO" | "ESA";
  category: string;
  credit: string;
  dateCreated: string;
  sourceUrl: string;
}

export const GALLERY_CATEGORIES = [
  "All",
  "Perseverance",
  "Curiosity",
  "Surface & Craters",
  "Mountains & Canyons",
  "Dust Storms & Sunsets",
  "Orbital",
  "Spacecraft",
  "ISRO / Mangalyaan",
  "ESA",
];

/**
 * Verified public-domain NASA/JPL image assets used when offline or as initial gallery items.
 */
export const FALLBACK_GALLERY_ITEMS: GalleryImageItem[] = [
  {
    id: "PIA24428",
    title: "Perseverance's First High-Resolution Color Panorama",
    description: "Captured by Mastcam-Z inside Jezero Crater, revealing ancient wind-carved rocks and the distant crater rim.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA24428/PIA24428~medium.jpg",
    agency: "NASA",
    category: "Perseverance",
    credit: "NASA/JPL-Caltech/ASU/MSSS",
    dateCreated: "2021-02-24",
    sourceUrl: "https://images.nasa.gov/details/PIA24428",
  },
  {
    id: "PIA19808",
    title: "Curiosity Low-Angle Selfie at Buckskin",
    description: "Mars Science Laboratory Curiosity rover photographed itself with MAHLI while drilling sedimentary rocks in Gale Crater.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA19808/PIA19808~medium.jpg",
    agency: "NASA",
    category: "Curiosity",
    credit: "NASA/JPL-Caltech/MSSS",
    dateCreated: "2015-08-05",
    sourceUrl: "https://images.nasa.gov/details/PIA19808",
  },
  {
    id: "PIA00422",
    title: "Valles Marineris Global Hemisphere Mosaic",
    description: "Viking Orbiter mosaic showing the massive 4,000 km Valles Marineris canyon system slashing across Mars' equator.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA00422/PIA00422~medium.jpg",
    agency: "NASA",
    category: "Mountains & Canyons",
    credit: "NASA/JPL",
    dateCreated: "1998-02-22",
    sourceUrl: "https://images.nasa.gov/details/PIA00422",
  },
  {
    id: "PIA02982",
    title: "Olympus Mons — Largest Volcano in the Solar System",
    description: "Orbital view of Olympus Mons rising nearly 22 km above surrounding plains with nested summit calderas.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA02982/PIA02982~medium.jpg",
    agency: "NASA",
    category: "Mountains & Canyons",
    credit: "NASA/JPL/MSSS",
    dateCreated: "2001-01-24",
    sourceUrl: "https://images.nasa.gov/details/PIA02982",
  },
  {
    id: "PIA19400",
    title: "Blue Sunset Over Gale Crater",
    description: "Fine Martian dust scatters red light away and lets cool blue light penetrate near the horizon during sunset, captured by Curiosity.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA19400/PIA19400~medium.jpg",
    agency: "NASA",
    category: "Dust Storms & Sunsets",
    credit: "NASA/JPL-Caltech/MSSS/Texas A&M",
    dateCreated: "2015-05-08",
    sourceUrl: "https://images.nasa.gov/details/PIA19400",
  },
  {
    id: "PIA24647",
    title: "Ingenuity Mars Helicopter Above Jezero Floor",
    description: "Powered rotorcraft flight captured during Ingenuity's historic campaign demonstrating aerial exploration on Mars.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA24647/PIA24647~medium.jpg",
    agency: "NASA",
    category: "Spacecraft",
    credit: "NASA/JPL-Caltech/ASU/MSSS",
    dateCreated: "2021-04-28",
    sourceUrl: "https://images.nasa.gov/details/PIA24647",
  },
  {
    id: "PIA04304",
    title: "Global Mars Topographic Elevation (MOLA)",
    description: "Color-coded elevation map created by the Mars Orbiter Laser Altimeter showing the northern lowlands and Hellas basin.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA04304/PIA04304~medium.jpg",
    agency: "NASA",
    category: "Orbital",
    credit: "NASA/JPL/GSFC",
    dateCreated: "2003-04-29",
    sourceUrl: "https://images.nasa.gov/details/PIA04304",
  },
  {
    id: "PIA02393",
    title: "North Polar Layered Deposits & Ice Cap",
    description: "Water ice and dust layers carved into spiral troughs across Mars' north pole by persistent katabatic winds.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA02393/PIA02393~medium.jpg",
    agency: "NASA",
    category: "Orbital",
    credit: "NASA/JPL/MSSS",
    dateCreated: "2000-03-09",
    sourceUrl: "https://images.nasa.gov/details/PIA02393",
  },
  {
    id: "PIA24264",
    title: "Jezero Crater Ancient River Delta",
    description: "False-color orbital view highlighting clay and carbonate minerals deposited inside Jezero's ancient lake delta.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA24264/PIA24264~medium.jpg",
    agency: "NASA",
    category: "Surface & Craters",
    credit: "NASA/JPL-Caltech/ASU/MSSS",
    dateCreated: "2021-02-01",
    sourceUrl: "https://images.nasa.gov/details/PIA24264",
  },
  {
    id: "PIA16764",
    title: "Mount Sharp Sedimentary Layers (Gale Crater)",
    description: "High-altitude orbital view showcasing the central mound explored layer by layer by NASA's Curiosity rover.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA16764/PIA16764~medium.jpg",
    agency: "NASA",
    category: "Surface & Craters",
    credit: "NASA/JPL-Caltech/MSSS",
    dateCreated: "2013-02-19",
    sourceUrl: "https://images.nasa.gov/details/PIA16764",
  },
  {
    id: "PIA02979",
    title: "Tharsis Volcanic Plateau",
    description: "Equatorial volcanic province anchored by Arsia, Pavonis, and Ascraeus Montes rising over 14 km high.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA02979/PIA02979~medium.jpg",
    agency: "NASA",
    category: "Mountains & Canyons",
    credit: "NASA/JPL/MSSS",
    dateCreated: "2001-01-24",
    sourceUrl: "https://images.nasa.gov/details/PIA02979",
  },
  {
    id: "PIA00709",
    title: "Ares Vallis Floodplain (Mars Pathfinder)",
    description: "Rock-strewn ancient flood plain photographed during NASA's 1997 Mars Pathfinder mission.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA00709/PIA00709~medium.jpg",
    agency: "NASA",
    category: "Surface & Craters",
    credit: "NASA/JPL",
    dateCreated: "1997-07-07",
    sourceUrl: "https://images.nasa.gov/details/PIA00709",
  },
];
