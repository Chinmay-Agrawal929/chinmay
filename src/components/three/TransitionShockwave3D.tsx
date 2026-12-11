"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PortfolioTheme } from "@/data/themes";

/**
 * Emits expanding 3D bioluminescent shockwave rings and radial spark bursts
 * whenever `triggerKey` changes (e.g., Act morphs or Neuron selection).
 */
export function TransitionShockwave3D({
  triggerKey,
  origin = [0, 0, 0],
  theme,
}: {
  triggerKey: string | number;
  origin?: [number, number, number];
  theme: PortfolioTheme;
}) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const sparksRef = useRef<THREE.Points>(null);
  const progressRef = useRef(1);
  const lastTriggerRef = useRef(triggerKey);

  const sparkGeo = useMemo(() => {
    const count = 90;
    const pos = new Float32Array(count * 3);
    const dirs = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 19.3 + 1.1) * 43758.5453;
      const s2 = Math.sin(i * 47.7 + 2.7) * 19283.7412;
      const u1 = s1 - Math.floor(s1);
      const u2 = s2 - Math.floor(s2);
      const theta = u1 * Math.PI * 2;
      const phi = Math.acos(2 * u2 - 1);
      const dx = Math.sin(phi) * Math.cos(theta);
      const dy = Math.cos(phi);
      const dz = Math.sin(phi) * Math.sin(theta);
      dirs[i * 3] = dx;
      dirs[i * 3 + 1] = dy;
      dirs[i * 3 + 2] = dz;
      pos[i * 3] = dx * 0.1;
      pos[i * 3 + 1] = dy * 0.1;
      pos[i * 3 + 2] = dz * 0.1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aDir", new THREE.BufferAttribute(dirs, 3));
    return g;
  }, []);

  useEffect(() => () => sparkGeo.dispose(), [sparkGeo]);

  useFrame((_, delta) => {
    if (triggerKey !== lastTriggerRef.current) {
      lastTriggerRef.current = triggerKey;
      progressRef.current = 0;
    }

    if (progressRef.current >= 1) {
      if (ring1Ref.current) ring1Ref.current.visible = false;
      if (ring2Ref.current) ring2Ref.current.visible = false;
      if (sparksRef.current) sparksRef.current.visible = false;
      return;
    }

    const dt = Math.min(delta, 0.05);
    progressRef.current = Math.min(1, progressRef.current + dt * 0.92);
    const p = progressRef.current;
    const ease = 1 - Math.pow(1 - p, 3);

    if (ring1Ref.current) {
      ring1Ref.current.visible = true;
      ring1Ref.current.position.set(...origin);
      ring1Ref.current.scale.setScalar(0.3 + ease * 4.8);
      (ring1Ref.current.material as THREE.MeshBasicMaterial).opacity =
        (1 - p) * 0.55;
    }

    if (ring2Ref.current) {
      const p2 = Math.max(0, p - 0.12) / 0.88;
      const ease2 = 1 - Math.pow(1 - p2, 3);
      ring2Ref.current.visible = p > 0.12;
      ring2Ref.current.position.set(...origin);
      ring2Ref.current.scale.setScalar(0.2 + ease2 * 3.6);
      (ring2Ref.current.material as THREE.MeshBasicMaterial).opacity =
        (1 - p2) * 0.42;
    }

    if (sparksRef.current) {
      sparksRef.current.visible = true;
      sparksRef.current.position.set(...origin);
      const posAttr = sparkGeo.getAttribute("position") as THREE.BufferAttribute;
      const dirAttr = sparkGeo.getAttribute("aDir") as THREE.BufferAttribute;
      const radius = 0.15 + ease * 3.8;
      for (let i = 0; i < posAttr.count; i++) {
        posAttr.setXYZ(
          i,
          dirAttr.getX(i) * radius,
          dirAttr.getY(i) * radius,
          dirAttr.getZ(i) * radius
        );
      }
      posAttr.needsUpdate = true;
      (sparksRef.current.material as THREE.PointsMaterial).opacity =
        (1 - p) * 0.85;
    }
  });

  return (
    <group>
      <mesh ref={ring1Ref} visible={false}>
        <ringGeometry args={[0.48, 0.505, 64]} />
        <meshBasicMaterial
          color={theme.primary}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={ring2Ref} visible={false} rotation={[0.45, 0.35, 0]}>
        <ringGeometry args={[0.46, 0.48, 64]} />
        <meshBasicMaterial
          color={theme.accent}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <points ref={sparksRef} geometry={sparkGeo} visible={false}>
        <pointsMaterial
          color={theme.accent}
          size={0.055}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
