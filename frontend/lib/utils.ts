import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Compute authentic Mars Sol Date (MSD) and Coordinated Mars Time (MTC)
 * Formula per NASA GISS Mars24 algorithm (Allison & McEwen, 2000).
 */
export function computeMarsTime(date: Date = new Date()) {
  const millis = date.getTime();
  const jdUt = 2440587.5 + millis / 8.64e7;
  // Approximate TT - UT offset (69.184 s as of 2017+; accurate to <1s for educational display)
  const jdTt = jdUt + 69.184 / 86400;
  const deltaJ2000 = jdTt - 2451545.0;
  const msd = (deltaJ2000 - 4.5) / 1.0274912517 + 44796.0 - 0.0009626;
  const mtcHoursFloat = ((24 * msd) % 24 + 24) % 24;
  const h = Math.floor(mtcHoursFloat);
  const mFloat = (mtcHoursFloat - h) * 60;
  const m = Math.floor(mFloat);
  const s = Math.floor((mFloat - m) * 60);

  // Perseverance Jezero Crater (77.45°E) Local Mean Solar Time (LMST)
  const jezeroOffsetHours = (77.45 / 360) * 24;
  const jezeroFloat = (mtcHoursFloat + jezeroOffsetHours) % 24;
  const jh = Math.floor(jezeroFloat);
  const jm = Math.floor((jezeroFloat - jh) * 60);

  // Curiosity Gale Crater (137.44°E) Local Mean Solar Time
  const galeOffsetHours = (137.44 / 360) * 24;
  const galeFloat = (mtcHoursFloat + galeOffsetHours) % 24;
  const gh = Math.floor(galeFloat);
  const gm = Math.floor((galeFloat - gh) * 60);

  // Approximate Perseverance Sol count (landing Feb 18, 2021 20:55 UTC, MSD ~52304.2)
  const perseveranceSol = Math.max(0, Math.floor(msd - 52304.0));
  // Approximate Curiosity Sol count (landing Aug 6, 2012 05:17 UTC, MSD ~49268.9)
  const curiositySol = Math.max(0, Math.floor(msd - 49268.9));

  const pad = (n: number) => String(n).padStart(2, "0");

  return {
    msd: msd.toFixed(5),
    mtc: `${pad(h)}:${pad(m)}:${pad(s)}`,
    jezeroLmst: `${pad(jh)}:${pad(jm)}`,
    galeLmst: `${pad(gh)}:${pad(gm)}`,
    perseveranceSol,
    curiositySol,
    earthUtc: date.toISOString().replace("T", " ").slice(0, 19) + " UTC",
    marsSolSeconds: 88775.244,
    earthDaySeconds: 86400,
    ratio: 1.02749125,
  };
}

/**
 * Convert planetary latitude/longitude (degrees) to 3D Cartesian coordinates on a sphere.
 * Matches Three.js SphereGeometry equirectangular UV mapping.
 */
export function latLonToVector3(
  latDeg: number,
  lonDeg: number,
  radius: number
): [number, number, number] {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}

export function formatShortDate(dateStr?: string): string {
  if (!dateStr) return "Unknown date";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
