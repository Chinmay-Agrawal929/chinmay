"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PortfolioTheme } from "@/data/themes";

/**
 * High-detail articulated 3D mechanical & architectural neural reactor model.
 * Actively performs physical CAD-style mechanical work when the user scrolls:
 * - 6 multi-jointed armored arms (shoulder, forearm, plasma emitter tip) unfold outward
 * - 6 hydraulic cylinders extend/retract in sync with scroll deployment
 * - 12 internal turbine blades spin faster with scroll velocity
 * - 3 concentric gimbaled gear rings (24 precision teeth) rotate at geared ratios
 * - 8 helical data monoliths rise and orbit around the core
 * - Holographic chamber pedestal base with volumetric upward light beams
 */
export function NeuralReactorModel3D({
  theme,
  scrollProgressRef,
  scrollVelocityRef,
  position = [0, 0, 0],
  scale = 1,
  opacity = 1,
  showPedestal = false,
}: {
  theme: PortfolioTheme;
  scrollProgressRef: React.MutableRefObject<number>;
  scrollVelocityRef: React.MutableRefObject<number>;
  position?: [number, number, number];
  scale?: number;
  opacity?: number;
  showPedestal?: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const innerShellRef = useRef<THREE.Mesh>(null);
  const turbineRef = useRef<THREE.Group>(null);
  const gimbal1Ref = useRef<THREE.Group>(null);
  const gimbal2Ref = useRef<THREE.Group>(null);
  const gimbal3Ref = useRef<THREE.Group>(null);
  const helixGroupRef = useRef<THREE.Group>(null);
  const armRefs = useRef<Array<THREE.Group | null>>([]);
  const forearmRefs = useRef<Array<THREE.Group | null>>([]);
  const pistonRefs = useRef<Array<THREE.Mesh | null>>([]);
  const monolithRefs = useRef<Array<THREE.Group | null>>([]);
  const pedestalRingRef = useRef<THREE.Mesh>(null);

  const smoothScrollRef = useRef(0);
  const smoothVelRef = useRef(0);

  const armAngles = useMemo(
    () => Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2),
    []
  );
  const turbineAngles = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    []
  );
  const gearTickAngles = useMemo(
    () => Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2),
    []
  );
  const monolithIndices = useMemo(
    () => Array.from({ length: 8 }, (_, i) => i),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (rootRef.current) {
      rootRef.current.visible = opacity > 0.02;
      if (opacity <= 0.02) return;
    }

    smoothScrollRef.current = THREE.MathUtils.lerp(
      smoothScrollRef.current,
      THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1),
      1 - Math.exp(-dt * 7.5)
    );
    smoothVelRef.current = THREE.MathUtils.lerp(
      smoothVelRef.current,
      scrollVelocityRef.current,
      1 - Math.exp(-dt * 6.0)
    );
    scrollVelocityRef.current *= Math.exp(-dt * 4.5);

    const sp = smoothScrollRef.current;
    const vel = smoothVelRef.current;
    const absVel = Math.min(4.0, Math.abs(vel));

    // Inner faceted energy core rises and accelerates with scroll work
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * (0.65 + absVel * 2.6 + sp * 1.4);
      coreRef.current.rotation.x += dt * (0.3 + absVel * 1.3);
      const pulse = 0.95 + sp * 0.38 + Math.sin(t * 3.0) * 0.05 + absVel * 0.08;
      coreRef.current.scale.setScalar(pulse);
    }

    if (innerShellRef.current) {
      innerShellRef.current.rotation.y -= dt * (0.45 + absVel * 1.8);
      innerShellRef.current.rotation.z += dt * 0.35;
      innerShellRef.current.scale.setScalar(1.0 + sp * 0.28);
    }

    // Internal 12-blade turbine rotor spins faster as reactor opens
    if (turbineRef.current) {
      turbineRef.current.rotation.z -= dt * (0.8 + sp * 2.6 + absVel * 4.2);
    }

    // 3 Gimbaled mechanical gear rings
    if (gimbal1Ref.current) {
      gimbal1Ref.current.rotation.z = t * 0.18 + sp * Math.PI * 2.4;
      gimbal1Ref.current.rotation.x = Math.PI * 0.36 + sp * 0.72;
    }
    if (gimbal2Ref.current) {
      gimbal2Ref.current.rotation.y = -t * 0.24 - sp * Math.PI * 3.2;
      gimbal2Ref.current.rotation.z = -0.35 + sp * 0.95;
    }
    if (gimbal3Ref.current) {
      gimbal3Ref.current.rotation.x = t * 0.14 + sp * Math.PI * 1.8;
      gimbal3Ref.current.rotation.y = sp * Math.PI * 1.35;
    }

    // 6 Multi-jointed armored arms hinge open & forearms articulate radially
    armRefs.current.forEach((arm, idx) => {
      if (!arm) return;
      const angle = armAngles[idx];
      const radialDist = 0.62 + sp * 0.66;
      arm.position.set(
        Math.cos(angle) * radialDist,
        Math.sin(angle) * radialDist,
        0
      );
      arm.rotation.set(0, 0, angle);
      const upper = arm.children[0];
      if (upper) {
        upper.rotation.y = -0.18 - sp * 1.15;
      }
    });

    forearmRefs.current.forEach((forearm, idx) => {
      if (!forearm) return;
      forearm.rotation.y = 0.22 - sp * 0.92 + Math.sin(t * 1.8 + idx) * 0.04;
    });

    // 6 Hydraulic pistons extend to actuate the arms
    pistonRefs.current.forEach((piston, idx) => {
      if (!piston) return;
      const angle = armAngles[idx];
      const ext = 0.34 + sp * 0.48;
      piston.position.set(Math.cos(angle) * ext, Math.sin(angle) * ext, 0);
      piston.rotation.set(0, 0, angle + Math.PI / 2);
      piston.scale.set(1, 0.72 + sp * 0.98, 1);
    });

    // 8 Architectural Data Monoliths spiral outward & elevate
    if (helixGroupRef.current) {
      helixGroupRef.current.rotation.y = t * 0.18 + sp * Math.PI * 2.1;
    }
    monolithRefs.current.forEach((mon, idx) => {
      if (!mon) return;
      const baseAngle = (idx / 8) * Math.PI * 2;
      const radius = 1.48 + sp * 0.72;
      const height = ((idx - 3.5) / 3.5) * (0.45 + sp * 0.85);
      mon.position.set(
        Math.cos(baseAngle) * radius,
        height + Math.sin(t * 1.5 + idx) * 0.06,
        Math.sin(baseAngle) * radius
      );
      mon.rotation.set(sp * 0.75, -baseAngle + t * 0.35, sp * 0.35);
    });

    if (pedestalRingRef.current) {
      pedestalRingRef.current.rotation.z = t * 0.12 - sp * Math.PI;
    }
  });

  return (
    <group ref={rootRef} position={position} scale={scale}>
      {/* Inner Faceted Crystalline Energy Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.25, 1]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive={theme.primary}
          emissiveIntensity={(2.4 + 0.6) * opacity}
          roughness={0.08}
          metalness={0.4}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Outer Translucent Containment Crystal */}
      <mesh ref={innerShellRef}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshPhysicalMaterial
          color={theme.accent}
          emissive={theme.primary}
          emissiveIntensity={0.52 * opacity}
          roughness={0.06}
          metalness={0.2}
          transmission={0.55}
          thickness={0.45}
          transparent
          opacity={0.44 * opacity}
        />
      </mesh>

      {/* 12-Blade Internal Turbine Rotor */}
      <group ref={turbineRef}>
        {turbineAngles.map((a, i) => (
          <mesh
            key={`blade-${i}`}
            position={[Math.cos(a) * 0.52, Math.sin(a) * 0.52, -0.06]}
            rotation={[0.45, 0, a]}
          >
            <boxGeometry args={[0.22, 0.045, 0.018]} />
            <meshStandardMaterial
              color="#1e293b"
              metalness={0.94}
              roughness={0.16}
              emissive={i % 3 === 0 ? theme.primary : "#000000"}
              emissiveIntensity={0.6 * opacity}
              transparent
              opacity={opacity}
            />
          </mesh>
        ))}
      </group>

      {/* 6 Articulated Two-Joint Armored Mechanical Arms */}
      {armAngles.map((ang, idx) => (
        <group
          key={`arm-${idx}`}
          ref={(el) => {
            armRefs.current[idx] = el;
          }}
          rotation={[0, 0, ang]}
        >
          <group>
            {/* Upper Arm Housing */}
            <mesh position={[0.14, 0, 0]}>
              <boxGeometry args={[0.32, 0.13, 0.065]} />
              <meshStandardMaterial
                color="#121722"
                metalness={0.93}
                roughness={0.18}
                transparent
                opacity={opacity}
              />
            </mesh>
            {/* Hinge Pivot Pin */}
            <mesh position={[0.30, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.042, 0.042, 0.09, 12]} />
              <meshStandardMaterial
                color={theme.accent}
                metalness={0.9}
                roughness={0.15}
                emissive={theme.primary}
                emissiveIntensity={0.7 * opacity}
                transparent
                opacity={opacity}
              />
            </mesh>
            {/* Articulated Forearm + Plasma Emitter Tip */}
            <group
              ref={(el) => {
                forearmRefs.current[idx] = el;
              }}
              position={[0.31, 0, 0]}
            >
              <mesh position={[0.15, 0, 0]}>
                <boxGeometry args={[0.28, 0.075, 0.045]} />
                <meshStandardMaterial
                  color="#1a2234"
                  metalness={0.92}
                  roughness={0.2}
                  transparent
                  opacity={opacity}
                />
              </mesh>
              <mesh position={[0.30, 0, 0]}>
                <boxGeometry args={[0.045, 0.085, 0.055]} />
                <meshBasicMaterial
                  color={idx % 2 === 0 ? theme.primary : theme.accent}
                  transparent
                  opacity={0.92 * opacity}
                />
              </mesh>
            </group>
          </group>
        </group>
      ))}

      {/* 6 Hydraulic Cylinders */}
      {armAngles.map((_, idx) => (
        <mesh
          key={`piston-${idx}`}
          ref={(el) => {
            pistonRefs.current[idx] = el;
          }}
        >
          <cylinderGeometry args={[0.02, 0.028, 0.44, 10]} />
          <meshStandardMaterial
            color="#94A3B8"
            metalness={0.94}
            roughness={0.16}
            emissive={theme.primary}
            emissiveIntensity={0.42 * opacity}
            transparent
            opacity={opacity}
          />
        </mesh>
      ))}

      {/* Gimbal Ring 1 with 24 Precision Gear Teeth */}
      <group ref={gimbal1Ref}>
        <mesh>
          <torusGeometry args={[1.05, 0.026, 14, 96]} />
          <meshStandardMaterial
            color="#182030"
            metalness={0.94}
            roughness={0.18}
            emissive={theme.primary}
            emissiveIntensity={0.32 * opacity}
            transparent
            opacity={opacity}
          />
        </mesh>
        {gearTickAngles.map((a, i) => (
          <mesh
            key={`tick-${i}`}
            position={[Math.cos(a) * 1.10, Math.sin(a) * 1.10, 0]}
            rotation={[0, 0, a]}
          >
            <boxGeometry args={[0.065, 0.02, 0.038]} />
            <meshStandardMaterial
              color={i % 4 === 0 ? theme.accent : "#334155"}
              emissive={i % 4 === 0 ? theme.primary : "#000000"}
              emissiveIntensity={1.3 * opacity}
              metalness={0.88}
              roughness={0.2}
              transparent
              opacity={opacity}
            />
          </mesh>
        ))}
      </group>

      {/* Gimbal Ring 2 */}
      <group ref={gimbal2Ref}>
        <mesh>
          <torusGeometry args={[1.28, 0.017, 12, 96]} />
          <meshStandardMaterial
            color={theme.accent}
            metalness={0.88}
            roughness={0.14}
            emissive={theme.primary}
            emissiveIntensity={0.65 * opacity}
            transparent
            opacity={0.82 * opacity}
          />
        </mesh>
      </group>

      {/* Gimbal Ring 3 */}
      <group ref={gimbal3Ref}>
        <mesh>
          <torusGeometry args={[1.52, 0.011, 10, 96]} />
          <meshBasicMaterial
            color={theme.primary}
            transparent
            opacity={0.48 * opacity}
          />
        </mesh>
      </group>

      {/* 8 Architectural Data Monoliths with Glowing Cores */}
      <group ref={helixGroupRef}>
        {monolithIndices.map((idx) => (
          <group
            key={`mon-${idx}`}
            ref={(el) => {
              monolithRefs.current[idx] = el;
            }}
          >
            <mesh>
              <boxGeometry args={[0.085, 0.32, 0.045]} />
              <meshStandardMaterial
                color="#0f172a"
                metalness={0.92}
                roughness={0.18}
                transparent
                opacity={0.92 * opacity}
              />
            </mesh>
            <mesh>
              <boxGeometry args={[0.02, 0.24, 0.055]} />
              <meshBasicMaterial
                color={idx % 2 === 0 ? theme.primary : theme.accent}
                transparent
                opacity={0.85 * opacity}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Holographic Chamber Pedestal & Volumetric Light Cone (for Opening 3D Prelude) */}
      {showPedestal && (
        <group position={[0, -1.78, 0]}>
          {/* Dark Titanium Base Platform */}
          <mesh>
            <cylinderGeometry args={[1.65, 2.05, 0.14, 48]} />
            <meshStandardMaterial
              color="#0b0f18"
              metalness={0.92}
              roughness={0.22}
              transparent
              opacity={opacity}
            />
          </mesh>
          {/* Glowing Precision Chamber Ring */}
          <mesh ref={pedestalRingRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
            <ringGeometry args={[1.42, 1.46, 64]} />
            <meshBasicMaterial
              color={theme.primary}
              transparent
              opacity={0.75 * opacity}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
            <ringGeometry args={[2.15, 2.17, 64]} />
            <meshBasicMaterial
              color={theme.accent}
              transparent
              opacity={0.35 * opacity}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Soft Volumetric Upward Containment Light Beam */}
          <mesh position={[0, 1.55, 0]}>
            <cylinderGeometry args={[1.25, 0.65, 3.0, 32, 1, true]} />
            <meshBasicMaterial
              color={theme.primary}
              transparent
              opacity={0.07 * opacity}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
