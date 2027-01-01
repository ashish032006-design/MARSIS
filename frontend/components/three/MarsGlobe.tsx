"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { getMarsTextures, type MarsViewMode } from "./ProceduralMarsMaps";
import { MARS_HOTSPOTS, type MarsHotspot } from "@/lib/data/marsHotspots";
import { latLonToVector3 } from "@/lib/utils";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uRimColor;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float rim = 1.0 - max(0.0, dot(vNormal, viewDir));
    float intensity = pow(rim, 3.2) * 0.95;
    vec3 col = mix(uColor, uRimColor, pow(rim, 2.0));
    gl_FragColor = vec4(col, intensity);
  }
`;

function MarsAtmosphere({ mode }: { mode: MarsViewMode }) {
  const uniforms = useMemo(
    () => ({
      uColor: {
        value: new THREE.Color(
          mode === "scientific" || mode === "topographic" ? "#38BDF8" : "#E67E45"
        ),
      },
      uRimColor: {
        value: new THREE.Color(mode === "scientific" ? "#8BDCF5" : "#F8B489"),
      },
    }),
    []
  );

  useEffect(() => {
    uniforms.uColor.value.set(
      mode === "scientific" || mode === "topographic" ? "#38BDF8" : "#E67E45"
    );
    uniforms.uRimColor.value.set(mode === "scientific" ? "#8BDCF5" : "#F8B489");
  }, [mode, uniforms]);

  return (
    <mesh scale={1.065}>
      <sphereGeometry args={[2.1, 64, 64]} />
      <shaderMaterial
        vertexShader={ATMOSPHERE_VERTEX}
        fragmentShader={ATMOSPHERE_FRAGMENT}
        uniforms={uniforms}
        blending={THREE.AdditiveBlending}
        side={THREE.BackSide}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

function PhobosMoon() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * 0.16;
    ref.current.position.set(Math.cos(t) * 3.85, Math.sin(t * 0.6) * 0.45, Math.sin(t) * 3.85);
    ref.current.rotation.y = -t;
  });

  return (
    <group ref={ref}>
      <mesh>
        <dodecahedronGeometry args={[0.085, 1]} />
        <meshStandardMaterial color="#8f877f" roughness={0.95} metalness={0.05} />
      </mesh>
    </group>
  );
}

interface MarsSceneProps {
  mode: MarsViewMode;
  showHotspots: boolean;
  selectedHotspotId?: string | null;
  onSelectHotspot?: (h: MarsHotspot) => void;
  autoRotate: boolean;
  showOrbit?: boolean;
  showLabels?: boolean;
}

function MarsScene({
  mode,
  showHotspots,
  selectedHotspotId,
  onSelectHotspot,
  autoRotate,
  showOrbit = true,
  showLabels = false,
}: MarsSceneProps) {
  const marsRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const targetCamPos = useRef<THREE.Vector3 | null>(null);

  const textures = useMemo(() => getMarsTextures(), []);
  const radius = 2.1;

  useEffect(() => {
    if (!selectedHotspotId) {
      targetCamPos.current = null;
      return;
    }
    const spot = MARS_HOTSPOTS.find((h) => h.id === selectedHotspotId);
    if (!spot) return;
    const [x, y, z] = latLonToVector3(spot.lat, spot.lon, 5.15);
    targetCamPos.current = new THREE.Vector3(x, y, z);
  }, [selectedHotspotId]);

  useFrame((_, delta) => {
    if (marsRef.current && autoRotate && !selectedHotspotId) {
      marsRef.current.rotation.y += delta * 0.085;
    }
    if (targetCamPos.current) {
      camera.position.lerp(targetCamPos.current, 0.06);
      if (camera.position.distanceTo(targetCamPos.current) < 0.05) {
        targetCamPos.current = null;
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.28} color="#9bb8d9" />
      <directionalLight position={[7, 3.5, 5]} intensity={2.45} color="#fff2e2" />
      <directionalLight position={[-6, -2, -5]} intensity={0.4} color="#4d7ca8" />

      <Stars radius={90} depth={60} count={3600} factor={3.2} saturation={0.15} fade speed={0.4} />

      <group ref={marsRef}>
        {/* Main Mars Sphere */}
        <mesh>
          <sphereGeometry args={[radius, 96, 64]} />
          <meshStandardMaterial
            map={textures.maps[mode]}
            bumpMap={textures.bumpMap}
            bumpScale={mode === "topographic" ? 0.095 : 0.055}
            roughness={mode === "scientific" ? 0.55 : 0.9}
            metalness={mode === "scientific" ? 0.15 : 0.02}
          />
        </mesh>

        {/* Atmospheric Rim Glow */}
        <MarsAtmosphere mode={mode} />

        {/* Subtle equatorial scientific grid ring */}
        {showOrbit && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.52, 2.535, 128]} />
            <meshBasicMaterial
              color={mode === "scientific" ? "#8BDCF5" : "#E67E45"}
              transparent
              opacity={mode === "scientific" ? 0.3 : 0.13}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Clickable Geographical Hotspots */}
        {showHotspots &&
          MARS_HOTSPOTS.map((spot) => {
            const [x, y, z] = latLonToVector3(spot.lat, spot.lon, radius + 0.045);
            const active = selectedHotspotId === spot.id;
            return (
              <group key={spot.id} position={[x, y, z]}>
                <mesh
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectHotspot?.(spot);
                  }}
                >
                  <sphereGeometry args={[active ? 0.075 : 0.052, 16, 16]} />
                  <meshBasicMaterial color={active ? "#FFFFFF" : spot.color} />
                </mesh>
                <mesh scale={active ? 1.85 : 1.35}>
                  <sphereGeometry args={[0.07, 16, 16]} />
                  <meshBasicMaterial color={spot.color} transparent opacity={active ? 0.45 : 0.25} />
                </mesh>
                {(showLabels || active) && (
                  <Html distanceFactor={10} center style={{ pointerEvents: "none" }}>
                    <div
                      className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md shadow-lg ${
                        active
                          ? "border-[#8BDCF5] bg-[#0B1220]/95 text-white scale-110"
                          : "border-white/25 bg-[#05070D]/80 text-slate-100"
                      }`}
                    >
                      {spot.name}
                    </div>
                  </Html>
                )}
              </group>
            );
          })}
      </group>

      {showOrbit && <PhobosMoon />}

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={3.0}
        maxDistance={9.5}
        rotateSpeed={0.65}
        zoomSpeed={0.8}
        onStart={() => {
          targetCamPos.current = null;
        }}
      />
    </>
  );
}

function checkWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export interface MarsGlobeProps {
  mode?: MarsViewMode;
  showHotspots?: boolean;
  selectedHotspotId?: string | null;
  onSelectHotspot?: (h: MarsHotspot) => void;
  autoRotate?: boolean;
  showOrbit?: boolean;
  showLabels?: boolean;
  className?: string;
}

export function MarsGlobe({
  mode = "natural",
  showHotspots = false,
  selectedHotspotId = null,
  onSelectHotspot,
  autoRotate = true,
  showOrbit = true,
  showLabels = false,
  className = "h-full w-full",
}: MarsGlobeProps) {
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(checkWebGL());
  }, []);

  if (!webglOk) {
    return (
      <div className={`${className} relative flex items-center justify-center overflow-hidden bg-[#05070D]`}>
        <div
          className="h-64 w-64 rounded-full shadow-[inset_-40px_-20px_70px_#05070D,0_0_80px_rgba(230,126,69,0.45)] sm:h-80 sm:w-80"
          style={{
            background:
              "radial-gradient(circle at 35% 32%, #f4b58d, #c75b39 48%, #521d0f 85%)",
          }}
        />
        <div className="absolute bottom-4 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[11px] text-slate-300 backdrop-blur-md">
          WebGL fallback mode active
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary
      fallback={
        <div className={`${className} flex items-center justify-center bg-[#05070D]`}>
          <div className="h-64 w-64 rounded-full bg-gradient-to-br from-[#F4B58D] via-[#C75B39] to-[#4A1A0D] shadow-2xl shadow-[#E67E45]/40" />
        </div>
      }
    >
      <div className={className}>
        <Canvas
          camera={{ position: [0, 0.4, 5.7], fov: 42 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <MarsScene
            mode={mode}
            showHotspots={showHotspots}
            selectedHotspotId={selectedHotspotId}
            onSelectHotspot={onSelectHotspot}
            autoRotate={autoRotate}
            showOrbit={showOrbit}
            showLabels={showLabels}
          />
        </Canvas>
      </div>
    </ErrorBoundary>
  );
}
