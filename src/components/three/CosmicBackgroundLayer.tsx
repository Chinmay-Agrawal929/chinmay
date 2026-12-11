"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PortfolioTheme } from "@/data/themes";

const sphereStarVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uVisibility;

  attribute float aSize;
  attribute float aSeed;
  attribute float aTemp; // 0 = cool blue/theme, 0.5 = pure white, 1.0 = warm amber-white

  varying float vAlpha;
  varying float vSeed;
  varying float vTemp;

  void main() {
    vec3 pos = position;
    // Gentle 3D orbital drift
    float angle = uTime * 0.008 * (0.5 + aSeed);
    float c = cos(angle);
    float s = sin(angle);
    pos.xz = mat2(c, -s, s, c) * pos.xz;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float depthDist = max(1.2, -mvPos.z);
    gl_PointSize = clamp(aSize * uPixelRatio * (15.0 / depthDist), 1.0, 14.0);

    float twinkle = 0.62 + 0.38 * sin(uTime * (1.0 + aSeed * 2.8) + aSeed * 48.0);
    float nearFade = smoothstep(0.6, 2.8, depthDist);
    vAlpha = twinkle * (0.28 + aSeed * 0.72) * nearFade * uVisibility;
    vSeed = aSeed;
    vTemp = aTemp;
  }
`;

const sphereStarFragment = /* glsl */ `
  uniform vec3 uPrimaryColor;
  uniform vec3 uAccentColor;

  varying float vAlpha;
  varying float vSeed;
  varying float vTemp;

  void main() {
    if (vAlpha < 0.01) discard;
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;

    float core = 1.0 - smoothstep(0.0, 0.22, d);
    float halo = 1.0 - smoothstep(0.04, 0.5, d);

    vec3 pureWhite = vec3(1.0, 1.0, 1.0);
    vec3 warmStar = vec3(1.0, 0.90, 0.78);
    vec3 coolStar = mix(uPrimaryColor, uAccentColor, vSeed);

    vec3 col = mix(coolStar, pureWhite, smoothstep(0.25, 0.65, vTemp));
    col = mix(col, warmStar, smoothstep(0.72, 1.0, vTemp) * 0.75);
    col = mix(col, pureWhite, core * 0.7);

    gl_FragColor = vec4(col, halo * vAlpha);
  }
`;

const nebulaVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const nebulaFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimaryColor;
  uniform vec3 uAccentColor;
  uniform float uSeed;
  uniform float uOpacity;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = (vUv - vec2(0.5)) * 2.0;
    float radial = length(centered);
    if (radial > 1.0) discard;

    float n = fbm(centered * 1.85 + vec2(uSeed * 2.7, uTime * 0.02));
    float cloud = smoothstep(0.34, 0.86, n) * (1.0 - smoothstep(0.22, 1.0, radial));

    vec3 col = mix(uPrimaryColor, uAccentColor, n * 0.65);
    gl_FragColor = vec4(col, cloud * uOpacity);
  }
`;

/**
 * Full 360-degree spherical starfield + multi-directional nebula clouds + orbital cosmic rings.
 * Designed so rotating the camera to any angle and zooming to any depth stays immersed in space.
 */
export function CosmicBackgroundLayer({
  theme,
  isMobile,
  visibilityRef,
  showRings = true,
}: {
  theme: PortfolioTheme;
  isMobile: boolean;
  visibilityRef?: React.MutableRefObject<number>;
  showRings?: boolean;
}) {
  const starMatRef = useRef<THREE.ShaderMaterial>(null);
  const nebulaMatsRef = useRef<Array<THREE.ShaderMaterial | null>>([]);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const dustRef = useRef<THREE.Points>(null);

  const targetPrimary = useMemo(() => new THREE.Color(theme.primary), [theme.primary]);
  const targetAccent = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);

  // 360-degree spherical star distribution surrounding the entire camera orbit
  const starGeo = useMemo(() => {
    const count = isMobile ? 1800 : 4500;
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    const temps = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 4.56) * 19283.7412;
      const s3 = Math.sin(i * 45.164 + 7.89) * 91823.3141;
      const s4 = Math.sin(i * 93.719 + 2.11) * 65432.1987;

      const u1 = s1 - Math.floor(s1);
      const u2 = s2 - Math.floor(s2);
      const u3 = s3 - Math.floor(s3);
      const u4 = s4 - Math.floor(s4);

      const theta = u1 * Math.PI * 2;
      const phi = Math.acos(2 * u2 - 1);
      // Full spherical shells from radius 6.5 out to 46
      const radius = 6.5 + Math.pow(u3, 0.72) * 39.5;

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.cos(phi);
      pos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      sizes[i] = 1.0 + Math.pow(u4, 1.4) * 3.0;
      seeds[i] = u1;
      temps[i] = u4;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute("aTemp", new THREE.BufferAttribute(temps, 1));
    return geo;
  }, [isMobile]);

    // Nearby drifting cosmic dust particles inside the constellation core
  const dustGeo = useMemo(() => {
    const count = isMobile ? 220 : 550;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 33.1) * 43758.5453;
      const s2 = Math.sin(i * 67.3) * 19283.7412;
      const s3 = Math.sin(i * 19.7) * 91823.3141;
      const u1 = s1 - Math.floor(s1);
      const u2 = s2 - Math.floor(s2);
      const u3 = s3 - Math.floor(s3);

      const theta = u1 * Math.PI * 2;
      const phi = Math.acos(2 * u2 - 1);
      const r = 1.5 + u3 * 7.5;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [isMobile]);

  // Animated 3D shooting stars / cosmic light streaks across the 360 sphere
  const shootingRef = useRef<THREE.LineSegments>(null);
  const { shootGeo, shootMeta } = useMemo(() => {
    const streakCount = isMobile ? 8 : 16;
    const pos = new Float32Array(streakCount * 2 * 3);
    const meta: Array<{
      origin: THREE.Vector3;
      dir: THREE.Vector3;
      speed: number;
      offset: number;
    }> = [];

    for (let i = 0; i < streakCount; i++) {
      const s1 = Math.sin(i * 51.3 + 4.1) * 43758.5453;
      const s2 = Math.sin(i * 83.7 + 9.2) * 19283.7412;
      const s3 = Math.sin(i * 27.9 + 3.6) * 91823.3141;
      const u1 = s1 - Math.floor(s1);
      const u2 = s2 - Math.floor(s2);
      const u3 = s3 - Math.floor(s3);

      const theta = u1 * Math.PI * 2;
      const phi = Math.acos(2 * u2 - 1);
      const r = 14 + u3 * 18;
      const origin = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );
      const dir = new THREE.Vector3(
        (u2 - 0.5) * 2,
        -0.4 - u3 * 0.6,
        (u1 - 0.5) * 2
      ).normalize();

      meta.push({
        origin,
        dir,
        speed: 0.25 + u3 * 0.35,
        offset: u1 * 10,
      });
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { shootGeo: g, shootMeta: meta };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      starGeo.dispose();
      dustGeo.dispose();
      shootGeo.dispose();
    };
  }, [dustGeo, shootGeo, starGeo]);

  const starUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uVisibility: { value: 1 },
      uPrimaryColor: { value: new THREE.Color("#428BFF") },
      uAccentColor: { value: new THREE.Color("#A8D8FF") },
    }),
    []
  );

  // 6 volumetric nebula planes oriented around 360° space so every viewing angle has depth
  const nebulaConfigs = useMemo(
    () => [
      { pos: [0, 2, -22] as [number, number, number], rot: [0, 0, 0] as [number, number, number], size: 32, seed: 1.1, opacity: 0.13 },
      { pos: [0, -2, 22] as [number, number, number], rot: [0, Math.PI, 0] as [number, number, number], size: 30, seed: 2.3, opacity: 0.11 },
      { pos: [-22, 1, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number], size: 30, seed: 3.5, opacity: 0.11 },
      { pos: [22, -1, 0] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number], size: 30, seed: 4.8, opacity: 0.11 },
      { pos: [0, 20, 0] as [number, number, number], rot: [Math.PI / 2, 0, 0] as [number, number, number], size: 28, seed: 5.7, opacity: 0.09 },
      { pos: [0, -20, 0] as [number, number, number], rot: [-Math.PI / 2, 0, 0] as [number, number, number], size: 28, seed: 6.9, opacity: 0.09 },
    ],
    []
  );

  const nebulaUniformsList = useMemo(
    () =>
      nebulaConfigs.map((n) => ({
        uTime: { value: 0 },
        uPrimaryColor: { value: new THREE.Color("#428BFF") },
        uAccentColor: { value: new THREE.Color("#A8D8FF") },
        uSeed: { value: n.seed },
        uOpacity: { value: n.opacity },
      })),
    [nebulaConfigs]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const vis = visibilityRef ? visibilityRef.current : 1.0;

    if (starMatRef.current) {
      starMatRef.current.uniforms.uTime.value = t;
      starMatRef.current.uniforms.uPixelRatio.value = Math.min(
        state.gl.getPixelRatio(),
        2
      );
      starMatRef.current.uniforms.uVisibility.value = 0.25 + vis * 0.75;
      starMatRef.current.uniforms.uPrimaryColor.value.lerp(
        targetPrimary,
        1 - Math.exp(-dt * 6)
      );
      starMatRef.current.uniforms.uAccentColor.value.lerp(
        targetAccent,
        1 - Math.exp(-dt * 6)
      );
    }

    nebulaMatsRef.current.forEach((mat, i) => {
      if (!mat) return;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uOpacity.value = nebulaConfigs[i].opacity * (0.35 + vis * 0.65);
      mat.uniforms.uPrimaryColor.value.lerp(targetPrimary, 1 - Math.exp(-dt * 6));
      mat.uniforms.uAccentColor.value.lerp(targetAccent, 1 - Math.exp(-dt * 6));
    });

    if (dustRef.current) {
      dustRef.current.rotation.y += dt * 0.025;
      dustRef.current.rotation.x += dt * 0.01;
    }
    if (shootingRef.current) {
      const posAttr = shootGeo.getAttribute("position") as THREE.BufferAttribute;
      shootMeta.forEach((m, i) => {
        const cycle = (t * m.speed + m.offset) % 3.2;
        const active = cycle < 0.75;
        if (!active) {
          posAttr.setXYZ(i * 2, 0, -999, 0);
          posAttr.setXYZ(i * 2 + 1, 0, -999, 0);
        } else {
          const travel = (cycle / 0.75) * 16.0;
          const tailLen = 1.8 * Math.sin((cycle / 0.75) * Math.PI);
          const hx = m.origin.x + m.dir.x * travel;
          const hy = m.origin.y + m.dir.y * travel;
          const hz = m.origin.z + m.dir.z * travel;
          posAttr.setXYZ(i * 2, hx, hy, hz);
          posAttr.setXYZ(
            i * 2 + 1,
            hx - m.dir.x * tailLen,
            hy - m.dir.y * tailLen,
            hz - m.dir.z * tailLen
          );
        }
      });
      posAttr.needsUpdate = true;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z += dt * 0.04;
    if (ring2Ref.current) ring2Ref.current.rotation.z -= dt * 0.028;
    if (ring3Ref.current) ring3Ref.current.rotation.y += dt * 0.02;
  });

  return (
    <group>
      {/* 360° Deep Space Starfield */}
      <points geometry={starGeo}>
        <shaderMaterial
          ref={starMatRef}
          vertexShader={sphereStarVertex}
          fragmentShader={sphereStarFragment}
          uniforms={starUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Nearby Cosmic Dust */}
      <points ref={dustRef} geometry={dustGeo}>
        <pointsMaterial
          color={theme.accent}
          size={0.028}
          transparent
          opacity={0.35}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Shooting Stars / Cosmic Synapses */}
      <lineSegments ref={shootingRef} geometry={shootGeo}>
        <lineBasicMaterial
          color={theme.accent}
          transparent
          opacity={0.62}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* 360° Volumetric Nebula Clouds */}
      {nebulaConfigs.map((cfg, idx) => (
        <mesh key={idx} position={cfg.pos} rotation={cfg.rot}>
          <planeGeometry args={[cfg.size, cfg.size]} />
          <shaderMaterial
            ref={(el) => {
              nebulaMatsRef.current[idx] = el;
            }}
            vertexShader={nebulaVertex}
            fragmentShader={nebulaFragment}
            uniforms={nebulaUniformsList[idx]}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Subtle Spatial Orbital Coordinate Rings */}
      {showRings && (
        <group>
          <mesh ref={ring1Ref} rotation={[Math.PI * 0.42, 0.25, 0]}>
            <torusGeometry args={[4.4, 0.007, 8, 96]} />
            <meshBasicMaterial color={theme.primary} transparent opacity={0.14} />
          </mesh>
          <mesh ref={ring2Ref} rotation={[Math.PI * 0.56, -0.32, 0.4]}>
            <torusGeometry args={[6.8, 0.007, 8, 112]} />
            <meshBasicMaterial color={theme.accent} transparent opacity={0.09} />
          </mesh>
          <mesh ref={ring3Ref} rotation={[Math.PI * 0.35, 0.5, 0]}>
            <torusGeometry args={[10.4, 0.008, 8, 128]} />
            <meshBasicMaterial color={theme.primary} transparent opacity={0.06} />
          </mesh>
        </group>
      )}
    </group>
  );
}
