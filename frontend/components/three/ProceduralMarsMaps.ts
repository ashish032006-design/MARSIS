import * as THREE from "three";

export type MarsViewMode =
  | "natural"
  | "topographic"
  | "geological"
  | "elevation"
  | "scientific";

// Deterministic pseudo-random helper for consistent planetary features
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}

function fbm(x: number, y: number, octaves = 5): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

function angularDist(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = lat1 - lat2;
  let dLon = lon1 - lon2;
  while (dLon > 180) dLon -= 360;
  while (dLon < -180) dLon += 360;
  const cosLat = Math.cos(((lat1 + lat2) * 0.5 * Math.PI) / 180);
  return Math.sqrt(dLat * dLat + dLon * cosLat * (dLon * cosLat));
}

function clamp(v: number, lo = 0, hi = 1): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Compute anatomically positioned Mars elevation in range [-1, 1]
function sampleElevation(lat: number, lon: number): number {
  // Base hemispheric dichotomy: northern lowlands, southern highlands
  let h = lat > 12 ? -0.28 : lat < -10 ? 0.2 : lerp(0.2, -0.28, (lat + 10) / 22);

  // Seamless-ish longitudinal noise using sin/cos wrap
  const radLon = (lon * Math.PI) / 180;
  const nx = Math.cos(radLon) * 2.4 + 4.0;
  const ny = Math.sin(radLon) * 2.4 + (lat / 90) * 3.2 + 4.0;
  h += (fbm(nx * 1.4, ny * 1.4, 5) - 0.5) * 0.42;
  h += (fbm(nx * 4.5 + 12, ny * 4.5 + 7, 3) - 0.5) * 0.14;

  // Tharsis volcanic bulge
  const dTharsis = angularDist(lat, lon, 1, -105);
  h += Math.exp(-(dTharsis * dTharsis) / 900) * 0.45;

  // Olympus Mons (18.65, -133.8)
  const dOly = angularDist(lat, lon, 18.65, -133.8);
  h += Math.exp(-(dOly * dOly) / 22) * 0.92;
  if (dOly < 1.3) h -= 0.12; // summit caldera

  // Tharsis Montes chain
  const montes: [number, number][] = [
    [11.9, -104.1], // Ascraeus
    [1.5, -112.9], // Pavonis
    [-8.3, -120.1], // Arsia
  ];
  for (const [mlat, mlon] of montes) {
    const dm = angularDist(lat, lon, mlat, mlon);
    h += Math.exp(-(dm * dm) / 12) * 0.58;
  }

  // Elysium Mons
  const dEly = angularDist(lat, lon, 25.0, 147.2);
  h += Math.exp(-(dEly * dEly) / 16) * 0.48;

  // Valles Marineris canyon rift (-13.9, -59.2 stretching from -95 to -30)
  if (lon > -96 && lon < -28 && lat > -21 && lat < -4) {
    const canyonCenter = -12.5 + Math.sin((lon + 60) * 0.09) * 1.8;
    const dLatC = Math.abs(lat - canyonCenter);
    const lonFade = Math.sin(clamp((lon + 96) / 68) * Math.PI);
    const width = 2.6 + lonFade * 1.8;
    if (dLatC < width) {
      const trench = (1 - dLatC / width) * lonFade;
      h -= trench * 0.72;
    }
  }

  // Hellas Planitia (-42.4, 70.5)
  const dHellas = angularDist(lat, lon, -42.4, 70.5);
  h -= Math.exp(-(dHellas * dHellas) / 310) * 0.78;
  // Rim ring around Hellas
  h += Math.exp(-Math.pow(dHellas - 19, 2) / 18) * 0.16;

  // Argyre Planitia (-49.7, -43.9)
  const dArgyre = angularDist(lat, lon, -49.7, -43.9);
  h -= Math.exp(-(dArgyre * dArgyre) / 95) * 0.5;

  // Isidis Planitia
  const dIsidis = angularDist(lat, lon, 12.9, 87.0);
  h -= Math.exp(-(dIsidis * dIsidis) / 80) * 0.3;

  // Procedural impact craters (denser in southern highlands)
  const craters: [number, number, number][] = [
    [-5.4, 137.8, 3.2], // Gale
    [18.38, 77.58, 1.8], // Jezero
    [-25, 16, 4.5],
    [-33, -152, 5.2],
    [-19, 172, 3.8],
    [-55, -110, 4.8],
    [-40, 22, 3.5],
    [-12, 118, 2.9],
    [-28, 110, 3.6],
    [-35, -18, 4.1],
    [12, 35, 3.0],
    [-18, -14, 3.3],
    [22, -45, 2.5],
    [-58, 138, 4.2],
    [-45, -80, 3.7],
  ];
  for (const [clat, clon, rad] of craters) {
    const dc = angularDist(lat, lon, clat, clon);
    if (dc < rad * 1.45) {
      const t = dc / rad;
      if (t < 0.85) h -= (1 - (t / 0.85) ** 2) * 0.22;
      else h += Math.exp(-Math.pow(t - 1.0, 2) / 0.04) * 0.1;
    }
  }

  return clamp((h + 1) * 0.5) * 2 - 1;
}

// Compute dark basaltic albedo regions matching real Mars maps
function sampleDarkness(lat: number, lon: number): number {
  let dark = 0;
  const patches: [number, number, number, number][] = [
    [8.4, 69.5, 16, 0.72], // Syrtis Major
    [47.0, -25.0, 26, 0.58], // Acidalia Planitia
    [-26.0, -32.0, 28, 0.52], // Margaritifer / Erythraeum
    [-26.0, -90.0, 14, 0.56], // Solis Lacus
    [-22.0, 108.0, 24, 0.45], // Mare Tyrrhenum
    [-30.0, 155.0, 24, 0.42], // Mare Cimmerium
    [15.0, -15.0, 18, 0.35], // Oxia / Mawrth
    [-14.0, -59.0, 18, 0.5], // Valles floor dark basalt
    [-55.0, 20.0, 30, 0.38],
  ];
  for (const [plat, plon, rad, str] of patches) {
    const d = angularDist(lat, lon, plat, plon);
    dark = Math.max(dark, Math.exp(-(d * d) / (rad * rad)) * str);
  }
  const radLon = (lon * Math.PI) / 180;
  const noiseMod = fbm(Math.cos(radLon) * 5 + 9, Math.sin(radLon) * 5 + lat / 18 + 3, 4);
  return clamp(dark * (0.65 + noiseMod * 0.7));
}

function molaColor(elev: number): [number, number, number] {
  // Authentic NASA MOLA rainbow palette: deep indigo -> blue -> cyan -> green -> yellow -> orange -> red -> white
  const t = clamp((elev + 1) * 0.5);
  const stops: [number, [number, number, number]][] = [
    [0.0, [28, 12, 86]],
    [0.2, [34, 72, 180]],
    [0.38, [30, 178, 196]],
    [0.54, [82, 204, 92]],
    [0.68, [238, 224, 72]],
    [0.82, [232, 108, 42]],
    [0.93, [196, 42, 42]],
    [1.0, [252, 248, 244]],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    if (t >= t0 && t <= t1) {
      const f = (t - t0) / (t1 - t0);
      return [
        Math.round(lerp(c0[0], c1[0], f)),
        Math.round(lerp(c0[1], c1[1], f)),
        Math.round(lerp(c0[2], c1[2], f)),
      ];
    }
  }
  return [252, 248, 244];
}

export interface GeneratedMarsTextures {
  maps: Record<MarsViewMode, THREE.CanvasTexture>;
  bumpMap: THREE.CanvasTexture;
}

let cachedTextures: GeneratedMarsTextures | null = null;

export function getMarsTextures(): GeneratedMarsTextures {
  if (cachedTextures) return cachedTextures;

  const width = 1024;
  const height = 512;

  const makeCanvas = () => {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    return c;
  };

  const cNat = makeCanvas();
  const cTopo = makeCanvas();
  const cGeo = makeCanvas();
  const cElev = makeCanvas();
  const cSci = makeCanvas();
  const cBump = makeCanvas();

  const ctxNat = cNat.getContext("2d")!;
  const ctxTopo = cTopo.getContext("2d")!;
  const ctxGeo = cGeo.getContext("2d")!;
  const ctxElev = cElev.getContext("2d")!;
  const ctxSci = cSci.getContext("2d")!;
  const ctxBump = cBump.getContext("2d")!;

  const imgNat = ctxNat.createImageData(width, height);
  const imgTopo = ctxTopo.createImageData(width, height);
  const imgGeo = ctxGeo.createImageData(width, height);
  const imgElev = ctxElev.createImageData(width, height);
  const imgSci = ctxSci.createImageData(width, height);
  const imgBump = ctxBump.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const lat = 90 - (y / height) * 180;
    for (let x = 0; x < width; x++) {
      const lon = (x / width) * 360 - 180;
      const idx = (y * width + x) * 4;

      const elev = sampleElevation(lat, lon);
      const dark = sampleDarkness(lat, lon);
      const radLon = (lon * Math.PI) / 180;
      const grain = fbm(Math.cos(radLon) * 14 + 3, Math.sin(radLon) * 14 + lat / 6 + 5, 3);

      // Polar ice caps with subtle spiral troughs
      const spiral = Math.sin(radLon * 6 + Math.abs(lat) * 0.45) * 1.4;
      const northCap = lat > 80.5 + spiral * 0.8 + (grain - 0.5) * 3.5;
      const southCap = lat < -82.5 - spiral * 0.7 + (grain - 0.5) * 3.2;
      const isIce = northCap || southCap;

      // 1. NATURAL COLOR
      let r = lerp(212, 118, dark) + (grain - 0.5) * 30 + elev * 20;
      let g = lerp(124, 62, dark) + (grain - 0.5) * 20 + elev * 14;
      let b = lerp(78, 42, dark) + (grain - 0.5) * 14 + elev * 8;
      // Hellas pale bright dust floor
      const dHellas = angularDist(lat, lon, -42.4, 70.5);
      if (dHellas < 16) {
        const f = (1 - dHellas / 16) * 0.35;
        r = lerp(r, 226, f);
        g = lerp(g, 152, f);
        b = lerp(b, 108, f);
      }
      if (isIce) {
        const iceTint = 228 + (grain - 0.5) * 26;
        r = iceTint + 10;
        g = iceTint + 4;
        b = iceTint;
      }
      imgNat.data[idx] = clamp(r / 255) * 255;
      imgNat.data[idx + 1] = clamp(g / 255) * 255;
      imgNat.data[idx + 2] = clamp(b / 255) * 255;
      imgNat.data[idx + 3] = 255;

      // 2. TOPOGRAPHIC (MOLA palette)
      const [tr, tg, tb] = molaColor(elev);
      imgTopo.data[idx] = tr;
      imgTopo.data[idx + 1] = tg;
      imgTopo.data[idx + 2] = tb;
      imgTopo.data[idx + 3] = 255;

      // 3. GEOLOGICAL PROVINCES (Illustrative classification)
      let gr = 170, gg = 112, gb = 76;
      if (isIce) {
        gr = 195; gg = 235; gb = 250; // Polar layered ice
      } else if (angularDist(lat, lon, 1, -108) < 34 || angularDist(lat, lon, 18.65, -133.8) < 12) {
        gr = 220; gg = 72; gb = 52; // Volcanic shield province
      } else if (elev < -0.35) {
        gr = 74; gg = 136; gb = 176; // Ancient basin / lowland sediments
      } else if (dark > 0.35) {
        gr = 124; gg = 84; gb = 148; // Exposed mafic basalt
      } else if (lat < -8 && elev > 0.05) {
        gr = 208; gg = 148; gb = 76; // Noachian cratered highlands
      } else {
        gr = 152; gg = 166; gb = 118; // Amazonian/Hesperian transitional plains
      }
      const shade = 0.8 + grain * 0.35;
      imgGeo.data[idx] = clamp((gr * shade) / 255) * 255;
      imgGeo.data[idx + 1] = clamp((gg * shade) / 255) * 255;
      imgGeo.data[idx + 2] = clamp((gb * shade) / 255) * 255;
      imgGeo.data[idx + 3] = 255;

      // 4. ELEVATION THERMAL GRAYSCALE + CONTOUR LINES
      const eNorm = clamp((elev + 1) * 0.5);
      const contour = Math.abs((eNorm * 14) % 1 - 0.5) < 0.035 ? 1.18 : 1.0;
      imgElev.data[idx] = clamp(eNorm * 1.15 * contour) * 255;
      imgElev.data[idx + 1] = clamp((eNorm * 0.72 + 0.05) * contour) * 255;
      imgElev.data[idx + 2] = clamp((0.28 + (1 - eNorm) * 0.55) * contour) * 255;
      imgElev.data[idx + 3] = 255;

      // 5. SCIENTIFIC EXPLORATION MODE (Subtle dark navy + lat/lon grid + hydrated ice tint)
      const isLatGrid = Math.abs(lat % 30) < 0.65;
      const isLonGrid = Math.abs(((lon + 180) % 30) - 15) < 0.55;
      const iceSignal = isIce || (Math.abs(lat) > 45 && elev < 0.1) ? 0.55 : 0;
      let sr = 18 + eNorm * 52 + (dark * 18);
      let sg = 32 + eNorm * 72 + iceSignal * 90;
      let sb = 58 + eNorm * 95 + iceSignal * 130;
      if (isLatGrid || isLonGrid) {
        sr = 88; sg = 188; sb = 228;
      }
      imgSci.data[idx] = clamp(sr / 255) * 255;
      imgSci.data[idx + 1] = clamp(sg / 255) * 255;
      imgSci.data[idx + 2] = clamp(sb / 255) * 255;
      imgSci.data[idx + 3] = 255;

      // 6. BUMP MAP
      const bv = Math.round(eNorm * 255);
      imgBump.data[idx] = bv;
      imgBump.data[idx + 1] = bv;
      imgBump.data[idx + 2] = bv;
      imgBump.data[idx + 3] = 255;
    }
  }

  ctxNat.putImageData(imgNat, 0, 0);
  ctxTopo.putImageData(imgTopo, 0, 0);
  ctxGeo.putImageData(imgGeo, 0, 0);
  ctxElev.putImageData(imgElev, 0, 0);
  ctxSci.putImageData(imgSci, 0, 0);
  ctxBump.putImageData(imgBump, 0, 0);

  const finalize = (c: HTMLCanvasElement, isColor = true) => {
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  cachedTextures = {
    maps: {
      natural: finalize(cNat, true),
      topographic: finalize(cTopo, true),
      geological: finalize(cGeo, true),
      elevation: finalize(cElev, true),
      scientific: finalize(cSci, true),
    },
    bumpMap: finalize(cBump, false),
  };

  return cachedTextures;
}
