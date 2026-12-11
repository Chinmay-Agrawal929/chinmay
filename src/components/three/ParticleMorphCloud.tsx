"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { PortfolioTheme } from "@/data/themes";
import { generateBrainAndUniverseCloud } from "@/lib/brainGenerator";
import { createGazeRigState, updateGazeRig } from "@/lib/eyeGaze";
import { loadPortraitParticles, PortraitParticleData } from "@/lib/portraitToParticles";
import {
  godRaysFragmentShader,
  godRaysVertexShader,
  particleMorphFragmentShader,
  particleMorphVertexShader,
} from "@/shaders/particleMorph";
import { BrainConnectome } from "./BrainConnectome";

export interface ParticleMorphCloudProps {
  isMobile: boolean;
  reducedMotion: boolean;
  theme: PortfolioTheme;
  journeyRef: React.MutableRefObject<{
    introReveal: number;
    orbToFace: number;
    morph: number;
    universeMix: number;
    portraitGhost?: number;
  }>;
  onReady?: () => void;
}

export function ParticleMorphCloud({
  isMobile,
  reducedMotion,
  theme,
  journeyRef,
  onReady,
}: ParticleMorphCloudProps) {
  const maxParticles = isMobile ? 11000 : 32000;
  const [portraitData, setPortraitData] = useState<PortraitParticleData | null>(null);
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const raysMatRef = useRef<THREE.ShaderMaterial>(null);
  const { gl } = useThree();

  const targetPrimary = useMemo(() => new THREE.Color(theme.primary), [theme.primary]);
  const targetAccent = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);

  const gazeRig = useRef(createGazeRigState());
  const pointerState = useRef({
    active: false,
    x: 0,
    y: 0,
    lastMoveAt: 0,
  });

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      const target = e.target as HTMLElement | null;
      const overChrome = Boolean(target?.closest("header, nav, aside, button, a, input"));
      const outsideActiveZone = Math.abs(nx) > 0.94 || Math.abs(ny) > 0.94;
      if (overChrome || outsideActiveZone) {
        pointerState.current.active = false;
        return;
      }
      pointerState.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerState.current.y = THREE.MathUtils.clamp(ny, -1, 1);
      pointerState.current.active = true;
      pointerState.current.lastMoveAt = performance.now();
    };

    const onLeave = () => {
      pointerState.current.active = false;
    };

    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        pointerState.current.active = false;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("mouseout", onMouseOut);
    window.addEventListener("blur", onLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  useEffect(() => {
    let active = true;
    loadPortraitParticles(maxParticles)
      .then((data) => {
        if (!active) return;
        setPortraitData(data);
        onReady?.();
      })
      .catch(() => {
        if (active) onReady?.();
      });
    return () => {
      active = false;
    };
  }, [maxParticles, onReady]);

  const geometry = useMemo(() => {
    if (!portraitData) return null;
    const count = portraitData.count;
    const brain = generateBrainAndUniverseCloud(count);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      seeds[i] = s - Math.floor(s);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(portraitData.positions, 3));
    geo.setAttribute("aOrbPos", new THREE.BufferAttribute(brain.orbPositions, 3));
    geo.setAttribute("aTargetBrain", new THREE.BufferAttribute(brain.positions, 3));
    geo.setAttribute(
      "aTargetUniverse",
      new THREE.BufferAttribute(brain.universePositions, 3)
    );
    geo.setAttribute("aLuminance", new THREE.BufferAttribute(portraitData.luminance, 1));
    geo.setAttribute("aEdge", new THREE.BufferAttribute(portraitData.edges, 1));
    geo.setAttribute("aBrainMeta", new THREE.BufferAttribute(brain.brainMeta, 3));
    geo.setAttribute("aEyeRole", new THREE.BufferAttribute(portraitData.eyeRoles, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    return geo;
  }, [portraitData]);

  useEffect(() => {
    return () => {
      geometry?.dispose();
    };
  }, [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntroReveal: { value: 0 },
      uOrbToFace: { value: 1 },
      uMorph: { value: 0 },
      uUniverseMix: { value: 0 },
      uPortraitGhost: { value: 0 },
      uPixelRatio: { value: 1 },
      uPointScale: { value: isMobile ? 1.12 : 1.0 },
      uPrimaryColor: { value: new THREE.Color("#428BFF") },
      uAccentColor: { value: new THREE.Color("#A8D8FF") },
      uSilverPortrait: { value: 1.0 },
      uLeftGaze: { value: new THREE.Vector2(0, 0) },
      uRightGaze: { value: new THREE.Vector2(0, 0) },
      uLeftEyeCenter: {
        value: new THREE.Vector3(
          ...(portraitData?.leftEye.center ?? [-0.3172, 0.4947, 0.44])
        ),
      },
      uRightEyeCenter: {
        value: new THREE.Vector3(
          ...(portraitData?.rightEye.center ?? [0.2892, 0.4947, 0.44])
        ),
      },
      uEyeSocketBounds: {
        value: new THREE.Vector3(
          portraitData?.leftEye.rx ?? 0.144,
          portraitData?.leftEye.ry ?? 0.054,
          portraitData?.leftEye.irisRadius ?? 0.053
        ),
      },
      uBlink: { value: 0 },
      uPointerWorld: { value: new THREE.Vector2(0, 0) },
      uPointerEnergy: { value: 0 },
    }),
    [isMobile, portraitData]
  );

  const smoothPointerWorld = useRef(new THREE.Vector2(0, 0));
  const smoothPointerEnergy = useRef(0);

  const raysUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPrimaryColor: { value: new THREE.Color("#428BFF") },
      uAccentColor: { value: new THREE.Color("#A8D8FF") },
      uStrength: { value: 1 },
    }),
    []
  );

  useFrame((state, delta) => {
    const mat = materialRef.current;
    const grp = groupRef.current;
    if (!mat || !grp || !portraitData) return;

    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0.5 : state.clock.elapsedTime;
    mat.uniforms.uTime.value = t;
    mat.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);

    mat.uniforms.uPrimaryColor.value.lerp(targetPrimary, 1 - Math.exp(-dt * 6));
    mat.uniforms.uAccentColor.value.lerp(targetAccent, 1 - Math.exp(-dt * 6));
    mat.uniforms.uSilverPortrait.value = THREE.MathUtils.lerp(
      mat.uniforms.uSilverPortrait.value,
      theme.id === "electric" ? 1.0 : 0.35,
      1 - Math.exp(-dt * 6)
    );

    const target = journeyRef.current;
    mat.uniforms.uIntroReveal.value = THREE.MathUtils.lerp(
      mat.uniforms.uIntroReveal.value,
      target.introReveal,
      1 - Math.exp(-dt * 4.5)
    );
    mat.uniforms.uOrbToFace.value = THREE.MathUtils.lerp(
      mat.uniforms.uOrbToFace.value,
      target.orbToFace,
      1 - Math.exp(-dt * 3.8)
    );
    mat.uniforms.uMorph.value = THREE.MathUtils.lerp(
      mat.uniforms.uMorph.value,
      target.morph,
      1 - Math.exp(-dt * 4.2)
    );
    mat.uniforms.uUniverseMix.value = THREE.MathUtils.lerp(
      mat.uniforms.uUniverseMix.value,
      target.universeMix,
      1 - Math.exp(-dt * 4.0)
    );
    mat.uniforms.uPortraitGhost.value = THREE.MathUtils.lerp(
      mat.uniforms.uPortraitGhost.value,
      target.portraitGhost ?? 0,
      1 - Math.exp(-dt * 4.0)
    );

    if (raysMatRef.current) {
      raysMatRef.current.uniforms.uTime.value = t;
      raysMatRef.current.uniforms.uPrimaryColor.value.lerp(
        targetPrimary,
        1 - Math.exp(-dt * 6)
      );
      raysMatRef.current.uniforms.uAccentColor.value.lerp(
        targetAccent,
        1 - Math.exp(-dt * 6)
      );
      const portraitOrBrainActive =
        mat.uniforms.uOrbToFace.value * (1 - mat.uniforms.uUniverseMix.value);
      raysMatRef.current.uniforms.uStrength.value =
        mat.uniforms.uIntroReveal.value * (0.25 + portraitOrBrainActive * 0.85);
    }

    updateGazeRig(gazeRig.current, {
      pointerActive: pointerState.current.active && !isMobile,
      pointerX: pointerState.current.x,
      pointerY: pointerState.current.y,
      leftEye: portraitData.leftEye,
      rightEye: portraitData.rightEye,
      elapsedTime: state.clock.elapsedTime,
      delta: dt,
      reducedMotion,
    });

    mat.uniforms.uLeftGaze.value.set(
      gazeRig.current.left.x,
      gazeRig.current.left.y
    );
    mat.uniforms.uRightGaze.value.set(
      gazeRig.current.right.x,
      gazeRig.current.right.y
    );
    mat.uniforms.uBlink.value = gazeRig.current.blink;

    // Smooth 3D magnetic forcefield pointer target & energy decay
    const targetWX = pointerState.current.x * 2.1;
    const targetWY = pointerState.current.y * 1.65;
    const moveDelta = Math.hypot(
      targetWX - smoothPointerWorld.current.x,
      targetWY - smoothPointerWorld.current.y
    );
    smoothPointerWorld.current.x = THREE.MathUtils.lerp(
      smoothPointerWorld.current.x,
      targetWX,
      1 - Math.exp(-dt * 12)
    );
    smoothPointerWorld.current.y = THREE.MathUtils.lerp(
      smoothPointerWorld.current.y,
      targetWY,
      1 - Math.exp(-dt * 12)
    );
    const targetEnergy = pointerState.current.active && !isMobile
      ? Math.min(1.3, 0.32 + moveDelta * 1.6)
      : 0;
    smoothPointerEnergy.current = THREE.MathUtils.lerp(
      smoothPointerEnergy.current,
      targetEnergy,
      1 - Math.exp(-dt * 6)
    );
    mat.uniforms.uPointerWorld.value.copy(smoothPointerWorld.current);
    mat.uniforms.uPointerEnergy.value = smoothPointerEnergy.current;

    const morph = mat.uniforms.uMorph.value;
    const uni = mat.uniforms.uUniverseMix.value;
    const orbToFace = mat.uniforms.uOrbToFace.value;
    const ghost = mat.uniforms.uPortraitGhost.value;

    const brainSpin = reducedMotion
      ? 0
      : state.clock.elapsedTime * 0.22 * morph * (1 - uni * 0.85);

    const targetRotY =
      gazeRig.current.headRotY * orbToFace * (1 - morph) +
      gazeRig.current.headRotY * ghost * 0.5 +
      brainSpin +
      pointerState.current.x * 0.08 * morph;
    const targetRotX =
      gazeRig.current.headRotX * orbToFace * (1 - morph) -
      pointerState.current.y * 0.05 * morph;

    grp.rotation.y = THREE.MathUtils.lerp(
      grp.rotation.y,
      targetRotY,
      1 - Math.exp(-dt * 6.0)
    );
    grp.rotation.x = THREE.MathUtils.lerp(
      grp.rotation.x,
      targetRotX,
      1 - Math.exp(-dt * 6.0)
    );
  });

  if (!geometry) return null;

  return (
    <>
      {/* Volumetric radial god-rays backdrop (Images 7 & 9 of Kerago) */}
      <mesh position={[0, 0.12, -2.2]}>
        <planeGeometry args={[9.2, 9.2]} />
        <shaderMaterial
          ref={raysMatRef}
          vertexShader={godRaysVertexShader}
          fragmentShader={godRaysFragmentShader}
          uniforms={raysUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <group ref={groupRef}>
        <points geometry={geometry} frustumCulled={false}>
          <shaderMaterial
            ref={materialRef}
            vertexShader={particleMorphVertexShader}
            fragmentShader={particleMorphFragmentShader}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        <BrainConnectome journeyRef={journeyRef} theme={theme} />
      </group>
    </>
  );
}
