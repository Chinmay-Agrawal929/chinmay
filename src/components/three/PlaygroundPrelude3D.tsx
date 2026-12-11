"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PortfolioTheme } from "@/data/themes";

const liquidChromeVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uScrollVel;
  uniform vec2 uPointer;
  uniform float uMorphMode; // 0 = liquid blob, 1 = faceted crystal/spike, 2 = vortex shatter

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;
  varying float vFresnel;

  // Compact 3D trigonometric multi-octave organic noise
  float organicNoise(vec3 p, float t) {
    float n1 = sin(p.x * 2.4 + t * 1.1) * cos(p.y * 2.2 - t * 0.9) * sin(p.z * 2.5 + t * 0.8);
    float n2 = sin(p.x * 4.8 - t * 1.6 + p.z * 3.1) * cos(p.y * 4.5 + t * 1.3);
    float n3 = cos(p.z * 7.2 + t * 2.1) * sin(p.x * 6.5 - p.y * 5.8);
    return n1 * 0.55 + n2 * 0.30 + n3 * 0.15;
  }

  vec3 displacedPosition(vec3 basePos, vec3 norm) {
    float t = uTime;
    float velBoost = min(1.5, abs(uScrollVel) * 0.35);

    // Liquid ferrofluid ripples + scroll-driven spike frequency increase
    float freq = mix(1.0, 1.85, uScroll) + velBoost * 0.4;
    float n = organicNoise(basePos * freq, t * (0.9 + velBoost * 0.8));

    // Twist along vertical axis as user scrolls down
    float twist = basePos.y * (uScroll * 2.6 + velBoost * 0.5);
    float cs = cos(twist);
    float sn = sin(twist);
    vec3 twisted = vec3(
      basePos.x * cs - basePos.z * sn,
      basePos.y,
      basePos.x * sn + basePos.z * cs
    );

    // Magnetic cursor pull/bulge directly toward pointer
    vec3 ptr3 = vec3(uPointer.x * 1.8, uPointer.y * 1.4, 1.2);
    float pDist = distance(twisted, ptr3);
    float cursorPull = (1.0 - smoothstep(0.0, 2.2, pDist)) * 0.32;

    float amp = 0.24 + uScroll * 0.22 + velBoost * 0.12;
    vec3 outPos = twisted + norm * (n * amp + cursorPull);

    // Slight radial expansion near portal stage
    outPos *= 1.0 + smoothstep(0.65, 1.0, uScroll) * 0.28;
    return outPos;
  }

  void main() {
    vec3 pos = displacedPosition(position, normal);

    // Finite-difference normal recalculation for crisp liquid-chrome reflections
    float eps = 0.04;
    vec3 tangent1 = normalize(cross(normal, abs(normal.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 tangent2 = normalize(cross(normal, tangent1));
    vec3 p1 = displacedPosition(position + tangent1 * eps, normal);
    vec3 p2 = displacedPosition(position + tangent2 * eps, normal);
    vec3 calcNormal = normalize(cross(p1 - pos, p2 - pos));

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vec3 worldNorm = normalize(mat3(modelMatrix) * calcNormal);
    vec3 viewDir = normalize(cameraPosition - worldPos.xyz);

    vNormal = worldNorm;
    vWorldPos = worldPos.xyz;
    vDisp = length(pos) - length(position);
    vFresnel = pow(1.0 - max(0.0, dot(viewDir, worldNorm)), 2.6);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const liquidChromeFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uPrimaryColor;
  uniform vec3 uAccentColor;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;
  varying float vFresnel;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 n = normalize(vNormal);

    // Procedural studio environment reflection map (cyber-chrome specular bands)
    vec3 refl = reflect(-viewDir, n);
    float envBand1 = smoothstep(0.15, 0.85, sin(refl.y * 5.2 + refl.x * 2.1) * 0.5 + 0.5);
    float envBand2 = pow(max(0.0, dot(refl, normalize(vec3(0.6, 0.8, 0.5)))), 14.0);
    float rimLight = pow(max(0.0, dot(refl, normalize(vec3(-0.7, 0.3, -0.4)))), 6.0);

    // Iridescent thin-film sheen shifted by displacement & scroll
    float irid = 0.5 + 0.5 * sin(vDisp * 12.0 + uScroll * 6.2831 + uTime * 0.8);
    vec3 darkObsidian = vec3(0.035, 0.042, 0.065);
    vec3 chromeSilver = vec3(0.84, 0.90, 0.98);

    vec3 base = mix(darkObsidian, chromeSilver * 0.52, envBand1 * 0.65);
    vec3 themeGlow = mix(uPrimaryColor, uAccentColor, irid);

    vec3 color = base;
    color += themeGlow * (vFresnel * 1.45 + rimLight * 0.75);
    color += vec3(1.0) * envBand2 * 1.15;
    color += uPrimaryColor * clamp(vDisp * 2.2, 0.0, 0.65);

    gl_FragColor = vec4(color, 1.0);
  }
`;

interface SatelliteDef {
  basePos: THREE.Vector3;
  kind: "sphere" | "torus" | "octa";
  scale: number;
  speed: number;
}

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Screenagers.io/playground-inspired 3D interactive shader & modeling stage:
 * - Real-time GLSL liquid-chrome sculpture that morphs and twists on scroll & pointer hover
 * - 16 physics-reactive floating 3D chrome/glass toys that dodge & spin near the cursor
 * - Vertical kinetic architectural stack rings that descend/expand floor-by-floor on scroll
 */
export function PlaygroundPrelude3D({
  theme,
  scrollProgressRef,
  scrollVelocityRef,
  active,
  isMobile,
}: {
  theme: PortfolioTheme;
  scrollProgressRef: React.MutableRefObject<number>;
  scrollVelocityRef: React.MutableRefObject<number>;
  active: boolean;
  isMobile: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const blobMatRef = useRef<THREE.ShaderMaterial>(null);
  const wireCageRef = useRef<THREE.Mesh>(null);
  const towerRef = useRef<THREE.Group>(null);
  const satRefs = useRef<Array<THREE.Mesh | null>>([]);
  const satOffsets = useRef<Array<THREE.Vector3>>(
    Array.from({ length: 16 }, () => new THREE.Vector3())
  );

  const targetPrimary = useMemo(() => new THREE.Color(theme.primary), [theme.primary]);
  const targetAccent = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uScrollVel: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uMorphMode: { value: 0 },
      uPrimaryColor: { value: new THREE.Color("#428BFF") },
      uAccentColor: { value: new THREE.Color("#A8D8FF") },
    }),
    []
  );

  const satellites = useMemo<SatelliteDef[]>(() => {
    const rand = seeded(2026);
    const kinds: SatelliteDef["kind"][] = ["sphere", "torus", "octa"];
    return Array.from({ length: 16 }, (_, i) => {
      const ang = (i / 16) * Math.PI * 2;
      const r = 1.95 + rand() * 1.45;
      const y = (rand() - 0.5) * 2.4;
      return {
        basePos: new THREE.Vector3(
          Math.cos(ang) * r,
          y,
          Math.sin(ang) * r * 0.75
        ),
        kind: kinds[i % 3],
        scale: 0.08 + rand() * 0.11,
        speed: 0.4 + rand() * 0.8,
      };
    });
  }, []);

  const towerLevels = useMemo(() => Array.from({ length: 9 }, (_, i) => i), []);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    rootRef.current.visible = active;
    if (!active) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const sp = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const vel = scrollVelocityRef.current;

    if (blobMatRef.current) {
      blobMatRef.current.uniforms.uTime.value = t;
      blobMatRef.current.uniforms.uScroll.value = THREE.MathUtils.lerp(
        blobMatRef.current.uniforms.uScroll.value,
        sp,
        1 - Math.exp(-dt * 8)
      );
      blobMatRef.current.uniforms.uScrollVel.value = THREE.MathUtils.lerp(
        blobMatRef.current.uniforms.uScrollVel.value,
        vel,
        1 - Math.exp(-dt * 8)
      );
      blobMatRef.current.uniforms.uPointer.value.lerp(
        state.pointer,
        1 - Math.exp(-dt * 10)
      );
      blobMatRef.current.uniforms.uPrimaryColor.value.lerp(
        targetPrimary,
        1 - Math.exp(-dt * 6)
      );
      blobMatRef.current.uniforms.uAccentColor.value.lerp(
        targetAccent,
        1 - Math.exp(-dt * 6)
      );
    }

    if (wireCageRef.current) {
      wireCageRef.current.rotation.y += dt * (0.2 + Math.abs(vel) * 0.4);
      wireCageRef.current.rotation.x -= dt * 0.12;
      wireCageRef.current.scale.setScalar(1.38 + sp * 0.42);
    }

    // Vertical architectural stack rings descend and twist cleanly with scroll
    if (towerRef.current) {
      towerRef.current.rotation.y = t * 0.15 + sp * Math.PI * 1.5;
      towerRef.current.children.forEach((child, idx) => {
        const baseY = (idx - 4) * (0.34 + sp * 0.22);
        child.position.y = baseY;
        child.rotation.z = idx * 0.35 + sp * 2.2 * (idx % 2 === 0 ? 1 : -1);
        const s = 0.72 + Math.sin((idx / 8) * Math.PI) * 0.55 + sp * 0.35;
        child.scale.setScalar(s);
      });
    }

    // Floating 3D physics-reactive satellite toys repel away from cursor pointer
    const ptrWorld = new THREE.Vector3(state.pointer.x * 2.6, state.pointer.y * 1.9, 0.5);
    satRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const def = satellites[idx];
      const orbitAng = t * 0.18 * def.speed + sp * 1.8;
      const cosA = Math.cos(orbitAng);
      const sinA = Math.sin(orbitAng);
      const targetPos = new THREE.Vector3(
        def.basePos.x * cosA - def.basePos.z * sinA,
        def.basePos.y + Math.sin(t * def.speed + idx) * 0.16,
        def.basePos.x * sinA + def.basePos.z * cosA
      );

      const dist = targetPos.distanceTo(ptrWorld);
      const push = new THREE.Vector3();
      if (dist < 1.55) {
        push
          .subVectors(targetPos, ptrWorld)
          .normalize()
          .multiplyScalar((1.55 - dist) * 0.75);
      }
      satOffsets.current[idx].lerp(push, 1 - Math.exp(-dt * 10));

      mesh.position.copy(targetPos).add(satOffsets.current[idx]);
      mesh.rotation.x += dt * def.speed * (1 + Math.abs(vel));
      mesh.rotation.y += dt * def.speed * 0.8;
    });
  });

  return (
    <group ref={rootRef} position={[0, 0.1, 0]} scale={isMobile ? 0.78 : 1.0}>
      {/* Glossy Liquid-Chrome GLSL Morphing Centerpiece Sculpture */}
      <mesh>
        <icosahedronGeometry args={[1.05, isMobile ? 28 : 44]} />
        <shaderMaterial
          ref={blobMatRef}
          vertexShader={liquidChromeVertexShader}
          fragmentShader={liquidChromeFragmentShader}
          uniforms={uniforms}
        />
      </mesh>

      {/* Outer Precision Wireframe Geodesic Cage */}
      <mesh ref={wireCageRef}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial
          color={theme.accent}
          wireframe
          transparent
          opacity={0.14}
        />
      </mesh>

      {/* Screenagers-style Vertical Kinetic Architectural Ring Stack */}
      <group ref={towerRef}>
        {towerLevels.map((lvl) => (
          <mesh key={lvl} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.45, 0.008, 8, 84]} />
            <meshBasicMaterial
              color={lvl % 2 === 0 ? theme.primary : theme.accent}
              transparent
              opacity={0.28}
            />
          </mesh>
        ))}
      </group>

      {/* 16 Interactive Floating 3D Chrome & Glass Toys */}
      {satellites.map((sat, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            satRefs.current[idx] = el;
          }}
          scale={sat.scale}
        >
          {sat.kind === "sphere" && <sphereGeometry args={[1, 20, 20]} />}
          {sat.kind === "torus" && <torusGeometry args={[0.9, 0.34, 14, 28]} />}
          {sat.kind === "octa" && <octahedronGeometry args={[1.1, 0]} />}
          <meshStandardMaterial
            color={idx % 3 === 0 ? "#FFFFFF" : "#1e293b"}
            metalness={0.94}
            roughness={0.12}
            emissive={idx % 2 === 0 ? theme.primary : theme.accent}
            emissiveIntensity={0.48}
          />
        </mesh>
      ))}
    </group>
  );
}
