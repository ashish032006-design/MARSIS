"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { COLONY_STRUCTURES, type ColonyStructure } from "@/lib/data/colonizationData";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";

function MartianTerrain() {
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(54, 54, 64, 64);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.sqrt(x * x + z * z);
      // Keep base plaza flat, raise distant crater ridges
      const flatten = Math.max(0, Math.min(1, (dist - 10) / 14));
      const h =
        (Math.sin(x * 0.25) * Math.cos(z * 0.25) * 1.4 +
          Math.sin(x * 0.6 + z * 0.4) * 0.45 +
          Math.pow(dist / 22, 2) * 2.2) *
        flatten;
      pos.setY(i, h);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geom} receiveShadow>
      <meshStandardMaterial color="#8f4229" roughness={0.96} metalness={0.02} />
    </mesh>
  );
}

function StructureMesh({
  s,
  selected,
  onSelect,
}: {
  s: ColonyStructure;
  selected: boolean;
  onSelect: (s: ColonyStructure) => void;
}) {
  const dishRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (s.id === "comms-dish" && dishRef.current) {
      dishRef.current.rotation.y = Math.sin(t * 0.3) * 0.45;
    }
    if (beaconRef.current) {
      const scale = selected ? 1.15 + Math.sin(t * 4) * 0.1 : 1;
      beaconRef.current.scale.setScalar(scale);
    }
  });

  const renderShape = () => {
    switch (s.id) {
      case "main-hab":
        return (
          <group>
            <mesh position={[0, 0.2, 0]} castShadow>
              <cylinderGeometry args={[2.1, 2.35, 0.45, 32]} />
              <meshStandardMaterial color="#6e3522" roughness={0.95} />
            </mesh>
            <mesh position={[0, 0.4, 0]} castShadow>
              <sphereGeometry args={[1.65, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.35} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.72, 1.48]} castShadow>
              <boxGeometry args={[0.9, 0.65, 0.65]} />
              <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
            </mesh>
            {/* Glowing viewport ring */}
            <mesh position={[0, 1.0, 0]}>
              <torusGeometry args={[1.45, 0.04, 12, 36]} />
              <meshBasicMaterial color="#8BDCF5" />
            </mesh>
          </group>
        );
      case "greenhouse":
        return (
          <group>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[1.35, 1.45, 0.4, 24]} />
              <meshStandardMaterial color="#475569" roughness={0.7} metalness={0.3} />
            </mesh>
            <mesh position={[0, 0.4, 0]}>
              <sphereGeometry args={[1.25, 24, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#34D399" transparent opacity={0.48} roughness={0.15} metalness={0.2} />
            </mesh>
            {/* Inner crop rows */}
            <mesh position={[0, 0.55, 0]}>
              <cylinderGeometry args={[0.85, 0.85, 0.3, 12]} />
              <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.65} />
            </mesh>
          </group>
        );
      case "moxie-plant":
        return (
          <group>
            <mesh position={[0, 0.15, 0]}>
              <boxGeometry args={[2.2, 0.3, 1.8]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
            {[-0.6, 0, 0.6].map((ox, i) => (
              <mesh key={i} position={[ox, 0.9, 0]}>
                <cylinderGeometry args={[0.26, 0.26, 1.35, 16]} />
                <meshStandardMaterial color={i === 1 ? "#E67E45" : "#cbd5e1"} metalness={0.55} roughness={0.3} />
              </mesh>
            ))}
          </group>
        );
      case "ice-extractor":
        return (
          <group>
            <mesh position={[0, 0.18, 0]}>
              <cylinderGeometry args={[1.1, 1.2, 0.32, 16]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
              <cylinderGeometry args={[0.09, 0.28, 2.2, 6]} />
              <meshStandardMaterial color="#8BDCF5" metalness={0.6} roughness={0.25} />
            </mesh>
            <mesh position={[0.7, 0.65, 0.3]}>
              <sphereGeometry args={[0.42, 16, 16]} />
              <meshStandardMaterial color="#38BDF8" metalness={0.4} roughness={0.2} />
            </mesh>
          </group>
        );
      case "solar-farm":
        return (
          <group>
            {[-1.2, 0, 1.2].map((ox) =>
              [-0.7, 0.7].map((oz) => (
                <group key={`${ox}-${oz}`} position={[ox, 0.45, oz]}>
                  <mesh rotation={[-0.45, 0, 0]}>
                    <boxGeometry args={[0.98, 0.05, 0.95]} />
                    <meshStandardMaterial color="#0f294a" emissive="#1d4ed8" emissiveIntensity={0.35} metalness={0.85} roughness={0.2} />
                  </mesh>
                  <mesh position={[0, -0.24, 0]}>
                    <cylinderGeometry args={[0.04, 0.04, 0.48, 8]} />
                    <meshStandardMaterial color="#94a3b8" />
                  </mesh>
                </group>
              ))
            )}
          </group>
        );
      case "fission-reactor":
        return (
          <group>
            <mesh position={[0, 0.55, 0]}>
              <cylinderGeometry args={[0.42, 0.52, 1.1, 16]} />
              <meshStandardMaterial color="#F59E0B" emissive="#b45309" emissiveIntensity={0.45} metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0, 1.55, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[1.35, 0.25, 24]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.2, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.85, 12]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
          </group>
        );
      case "comms-dish":
        return (
          <group>
            <mesh position={[0, 0.85, 0]}>
              <cylinderGeometry args={[0.12, 0.26, 1.7, 12]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.6} />
            </mesh>
            <group ref={dishRef} position={[0, 1.85, 0]}>
              <mesh rotation={[0.7, 0, 0]}>
                <coneGeometry args={[1.0, 0.42, 24, 1, true]} />
                <meshStandardMaterial color="#e2e8f0" side={THREE.DoubleSide} metalness={0.55} roughness={0.3} />
              </mesh>
            </group>
          </group>
        );
      case "landing-pad":
        return (
          <group>
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[2.1, 2.35, 0.16, 24]} />
              <meshStandardMaterial color="#334155" roughness={0.92} />
            </mesh>
            <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.3, 1.5, 32]} />
              <meshBasicMaterial color="#E67E45" />
            </mesh>
          </group>
        );
      case "rover":
        return (
          <group>
            <mesh position={[0, 0.45, 0]}>
              <boxGeometry args={[1.3, 0.55, 0.85]} />
              <meshStandardMaterial color="#f1f5f9" metalness={0.4} roughness={0.4} />
            </mesh>
            <mesh position={[0.55, 0.52, 0]}>
              <boxGeometry args={[0.35, 0.35, 0.7]} />
              <meshStandardMaterial color="#0ea5e9" metalness={0.8} roughness={0.15} />
            </mesh>
            {[-0.45, 0.45].map((wx) =>
              [-0.48, 0.48].map((wz) => (
                <mesh key={`${wx}-${wz}`} position={[wx, 0.2, wz]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.2, 0.2, 0.16, 12]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.9} />
                </mesh>
              ))
            )}
          </group>
        );
      default:
        return (
          <group>
            <mesh position={[0, 0.38, 0]}>
              <boxGeometry args={[1.8, 0.75, 1.3]} />
              <meshStandardMaterial color="#5c2c1c" roughness={0.95} />
            </mesh>
            <mesh position={[0, 0.77, 0]}>
              <boxGeometry args={[1.2, 0.12, 0.8]} />
              <meshStandardMaterial color="#60A5FA" emissive="#2563eb" emissiveIntensity={0.4} />
            </mesh>
          </group>
        );
    }
  };

  return (
    <group
      position={s.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(s);
      }}
    >
      {renderShape()}
      {/* Selection ring */}
      <mesh ref={beaconRef} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[selected ? 2.15 : 1.7, selected ? 2.3 : 1.78, 32]} />
        <meshBasicMaterial
          color={selected ? "#8BDCF5" : s.color}
          transparent
          opacity={selected ? 0.9 : 0.25}
        />
      </mesh>
      {selected && (
        <Html position={[0, 2.55, 0]} center style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-full border border-[#8BDCF5] bg-[#05070D]/90 px-3 py-1 text-[11px] font-semibold text-white shadow-xl backdrop-blur-md">
            {s.name}
          </div>
        </Html>
      )}
    </group>
  );
}

export function MarsColonyScene({
  selectedId,
  onSelect,
}: {
  selectedId: string | null;
  onSelect: (s: ColonyStructure) => void;
}) {
  return (
    <ErrorBoundary>
      <div className="h-full w-full">
        <Canvas
          shadows
          camera={{ position: [12, 8.5, 13], fov: 44 }}
          dpr={[1, 2]}
          gl={{ antialias: true }}
        >
          <color attach="background" args={["#1a0d0a"]} />
          <fog attach="fog" args={["#3c1c12", 18, 52]} />
          <ambientLight intensity={0.48} color="#f5b895" />
          <directionalLight position={[14, 16, 8]} intensity={2.2} color="#ffe3c4" castShadow />
          <directionalLight position={[-10, 4, -8]} intensity={0.4} color="#8BDCF5" />
          <Stars radius={65} depth={30} count={1000} factor={2} fade speed={0.2} />

          <MartianTerrain />

          {/* Connecting pressurized tunnel corridor */}
          <mesh position={[-2.1, 0.35, 1.1]} rotation={[0, -0.46, Math.PI / 2]}>
            <cylinderGeometry args={[0.28, 0.28, 3.6, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[2.1, 0.35, 1.3]} rotation={[0, 0.56, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 3.5, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.4} />
          </mesh>

          {COLONY_STRUCTURES.map((s) => (
            <StructureMesh
              key={s.id}
              s={s}
              selected={selectedId === s.id}
              onSelect={onSelect}
            />
          ))}

          <OrbitControls
            enableDamping
            maxPolarAngle={Math.PI / 2.12}
            minDistance={6}
            maxDistance={28}
          />
        </Canvas>
      </div>
    </ErrorBoundary>
  );
}
