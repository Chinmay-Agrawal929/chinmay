"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PortfolioTheme } from "@/data/themes";
import { filamentFragmentShader, filamentVertexShader } from "@/shaders/constellationShader";

interface BrainConnectomeProps {
  journeyRef: React.MutableRefObject<{
    introReveal: number;
    morph: number;
    universeMix: number;
  }>;
  theme: PortfolioTheme;
}

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function BrainConnectome({ journeyRef, theme }: BrainConnectomeProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const targetPrimary = useMemo(() => new THREE.Color(theme.primary), [theme.primary]);
  const targetAccent = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);

  const geometry = useMemo(() => {
    const rand = seeded(770929);
    const hubs: THREE.Vector3[] = [];
    const yaw = -0.42;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);

    for (let i = 0; i < 28; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const theta = rand() * Math.PI * 2;
      const cosPhi = rand() * 1.6 - 0.8;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const r = 0.55 + rand() * 0.45;
      const bx = side * (0.14 + Math.abs(sinPhi * Math.cos(theta)) * 0.82 * r);
      const by = cosPhi * 0.72 * r + 0.08;
      const bz = sinPhi * Math.sin(theta) * 1.05 * r;

      const rx = (bx * cosY - bz * sinY) * 1.18;
      const rz = (bx * sinY + bz * cosY) * 1.18;
      hubs.push(new THREE.Vector3(rx, by * 1.18, rz));
    }

    const segmentsPerCurve = 22;
    const pairs: Array<[THREE.Vector3, THREE.Vector3]> = [];

    for (let i = 0; i < hubs.length; i++) {
      for (let j = i + 1; j < hubs.length; j++) {
        const dist = hubs[i].distanceTo(hubs[j]);
        if (dist < 1.05 && pairs.length < 52) {
          pairs.push([hubs[i], hubs[j]]);
        }
      }
    }

    const totalVerts = pairs.length * segmentsPerCurve * 2;
    const positions = new Float32Array(totalVerts * 3);
    const progress = new Float32Array(totalVerts);
    const highlight = new Float32Array(totalVerts);

    let v = 0;
    pairs.forEach(([a, b], idx) => {
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.multiplyScalar(1.16);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const hl = idx % 3 === 0 ? 1.0 : 0.55;

      for (let s = 0; s < segmentsPerCurve; s++) {
        const t0 = s / segmentsPerCurve;
        const t1 = (s + 1) / segmentsPerCurve;
        const p0 = curve.getPoint(t0);
        const p1 = curve.getPoint(t1);

        positions[v * 3] = p0.x;
        positions[v * 3 + 1] = p0.y;
        positions[v * 3 + 2] = p0.z;
        progress[v] = t0;
        highlight[v] = hl;
        v++;

        positions[v * 3] = p1.x;
        positions[v * 3 + 1] = p1.y;
        positions[v * 3 + 2] = p1.z;
        progress[v] = t1;
        highlight[v] = hl;
        v++;
      }
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aProgress", new THREE.BufferAttribute(progress, 1));
    geo.setAttribute("aHighlight", new THREE.BufferAttribute(highlight, 1));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPrimaryColor: { value: new THREE.Color("#428BFF") },
      uAccentColor: { value: new THREE.Color("#A8D8FF") },
    }),
    []
  );

  useFrame((state, delta) => {
    const mat = matRef.current;
    if (!mat) return;
    const dt = Math.min(delta, 0.05);
    mat.uniforms.uTime.value = state.clock.elapsedTime * 1.25;
    const { morph, universeMix } = journeyRef.current;
    const brainStrength = THREE.MathUtils.smoothstep(morph, 0.55, 0.98) * (1 - universeMix);
    mat.uniforms.uOpacity.value = brainStrength * 0.88;
    mat.uniforms.uPrimaryColor.value.lerp(targetPrimary, 1 - Math.exp(-dt * 6));
    mat.uniforms.uAccentColor.value.lerp(targetAccent, 1 - Math.exp(-dt * 6));
  });

  return (
    <lineSegments geometry={geometry}>
      <shaderMaterial
        ref={matRef}
        vertexShader={filamentVertexShader}
        fragmentShader={filamentFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </lineSegments>
  );
}
