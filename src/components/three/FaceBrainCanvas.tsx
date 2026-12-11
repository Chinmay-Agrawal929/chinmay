"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PortfolioTheme } from "@/data/themes";
import { CosmicBackgroundLayer } from "./CosmicBackgroundLayer";
import { HolographicAstrolabe } from "./HolographicAstrolabe";
import { NeuralReactorModel3D } from "./NeuralReactorModel3D";
import { ParticleMorphCloud } from "./ParticleMorphCloud";
import { TransitionShockwave3D } from "./TransitionShockwave3D";

export type FaceBrainMode = "face" | "brain";

interface FaceBrainCanvasProps {
  mode: FaceBrainMode;
  exiting?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
  scrollVelocityRef?: React.MutableRefObject<number>;
  theme: PortfolioTheme;
  isMobile: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
}

function FaceBrainDirector({
  mode,
  exiting = false,
  scrollProgressRef,
  scrollVelocityRef,
  theme,
  isMobile,
  reducedMotion,
  onReady,
}: FaceBrainCanvasProps) {
  const fallbackScrollRef = useRef(0);
  const fallbackVelRef = useRef(0);
  const spRef = scrollProgressRef ?? fallbackScrollRef;
  const svRef = scrollVelocityRef ?? fallbackVelRef;
  const journeyRef = useRef({
    introReveal: 0,
    orbToFace: 1,
    morph: 0,
    universeMix: 0,
  });
  const introTimerRef = useRef(0);
  const cloudLoadedRef = useRef(false);
  const lookAtVec = useMemo(() => new THREE.Vector3(0, 0.04, 0), []);

  const handleReady = useCallback(() => {
    cloudLoadedRef.current = true;
    introTimerRef.current = 0;
    onReady?.();
  }, [onReady]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (cloudLoadedRef.current) {
      introTimerRef.current = Math.min(1, introTimerRef.current + dt * 0.55);
      const t = introTimerRef.current;
      journeyRef.current.introReveal = 1 - Math.pow(1 - t, 3);
    }

    const targetMorph = mode === "brain" ? 1 : spRef.current;
    journeyRef.current.morph = THREE.MathUtils.lerp(
      journeyRef.current.morph,
      targetMorph,
      1 - Math.exp(-dt * 2.5)
    );

    // Smooth warp-out dispersion when transitioning to Page 3 (/space)
    const targetUni = exiting ? 1 : 0;
    journeyRef.current.universeMix = THREE.MathUtils.lerp(
      journeyRef.current.universeMix,
      targetUni,
      1 - Math.exp(-dt * 3.8)
    );

    const cam = state.camera;
    const baseZ = exiting
      ? 1.5
      : mode === "brain"
      ? isMobile
        ? 5.2
        : 4.35
      : isMobile
      ? 5.7
      : 4.6;
    const swayX = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.45) * 0.06;
    const parallaxX = (isMobile || reducedMotion ? 0 : state.pointer.x * 0.2) + swayX;
    const parallaxY = isMobile || reducedMotion ? 0 : state.pointer.y * 0.14;

    cam.position.x = THREE.MathUtils.lerp(
      cam.position.x,
      parallaxX,
      1 - Math.exp(-dt * 4.5)
    );
    cam.position.y = THREE.MathUtils.lerp(
      cam.position.y,
      0.06 + parallaxY,
      1 - Math.exp(-dt * 4.5)
    );
    cam.position.z = THREE.MathUtils.lerp(
      cam.position.z,
      baseZ,
      1 - Math.exp(-dt * 4.2)
    );
    cam.lookAt(lookAtVec);
  });

  return (
    <>
      <color attach="background" args={[theme.bg]} />
      <fog attach="fog" args={[theme.bg, 10, 48]} />
      <ambientLight intensity={0.45} color={theme.accent} />
      <directionalLight position={[5, 6, 6]} intensity={1.4} color="#FFFFFF" />
      <pointLight position={[4, 4, 5]} intensity={1.9} color={theme.primary} distance={18} />
      <CosmicBackgroundLayer theme={theme} isMobile={isMobile} showRings={false} />
      <ParticleMorphCloud
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        theme={theme}
        journeyRef={journeyRef}
        onReady={handleReady}
      />
      <NeuralReactorModel3D
        theme={theme}
        scrollProgressRef={spRef}
        scrollVelocityRef={svRef}
        position={[0, 0.04, -1.75]}
        scale={0.85}
        opacity={mode === "brain" ? 0.72 : 0.16}
      />
      <HolographicAstrolabe
        theme={theme}
        opacity={mode === "brain" ? 0.24 : 0.10}
        scale={mode === "brain" ? 0.96 : 1.15}
      />
      <TransitionShockwave3D
        triggerKey={`${mode}-${exiting ? "exit" : "stay"}`}
        origin={[0, 0.1, 0]}
        theme={theme}
      />
    </>
  );
}

function detectWebGL(): boolean {
  if (typeof document === "undefined") return true;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function FaceBrainCanvas(props: FaceBrainCanvasProps) {
  const [webglOk] = useState(detectWebGL);

  if (!webglOk) {
    return (
      <div className="fixed inset-0 z-0 flex items-center justify-center bg-[#050505]">
        <div
          className="h-96 w-96 rounded-full opacity-20 blur-[120px]"
          style={{ backgroundColor: props.theme.primary }}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        dpr={props.isMobile ? [1, 1.5] : [1, 2]}
        camera={{
          position: [0, 0.06, props.isMobile ? 5.7 : 4.6],
          fov: 45,
          near: 0.1,
          far: 40,
        }}
        gl={{
          antialias: !props.isMobile,
          alpha: false,
          powerPreference: "high-performance",
        }}
      >
        <FaceBrainDirector {...props} />
      </Canvas>
    </div>
  );
}
