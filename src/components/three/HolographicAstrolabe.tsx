"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PortfolioTheme } from "@/data/themes";

/**
 * Precision 3D counter-rotating gyroscopic astrolabe rings framing the cosmic core
 * or 3D brain without obstructing the portrait.
 */
export function HolographicAstrolabe({
  theme,
  opacity = 0.2,
  scale = 1,
}: {
  theme: PortfolioTheme;
  opacity?: number;
  scale?: number;
}) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.12;
      ring1Ref.current.rotation.x += dt * 0.04;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.16;
      ring2Ref.current.rotation.y += dt * 0.07;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x -= dt * 0.09;
      ring3Ref.current.rotation.y -= dt * 0.11;
    }
  });

  if (opacity <= 0.01) return null;

  return (
    <group scale={scale}>
      <mesh ref={ring1Ref} rotation={[Math.PI * 0.35, 0.2, 0]}>
        <torusGeometry args={[2.15, 0.005, 8, 128]} />
        <meshBasicMaterial
          color={theme.primary}
          transparent
          opacity={opacity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-Math.PI * 0.28, 0.45, 0.3]}>
        <torusGeometry args={[2.55, 0.004, 8, 128]} />
        <meshBasicMaterial
          color={theme.accent}
          transparent
          opacity={opacity * 0.72}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={ring3Ref} rotation={[Math.PI * 0.5, -0.35, 0]}>
        <torusGeometry args={[3.05, 0.003, 8, 128]} />
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={opacity * 0.38}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
