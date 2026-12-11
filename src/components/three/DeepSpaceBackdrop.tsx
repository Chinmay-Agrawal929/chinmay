"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PortfolioTheme } from "@/data/themes";
import { CosmicBackgroundLayer } from "./CosmicBackgroundLayer";
import { NeuralReactorModel3D } from "./NeuralReactorModel3D";

function BackdropCameraRig({
  isMobile,
  scrollProgressRef,
}: {
  isMobile: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const cam = state.camera;
    const t = state.clock.elapsedTime;
    const sp = scrollProgressRef?.current ?? 0;

    const driftX = Math.sin(t * 0.14) * 0.3;
    const driftY = Math.cos(t * 0.11) * 0.2;
    const px = isMobile ? 0 : state.pointer.x * 0.55;
    const py = isMobile ? 0 : state.pointer.y * 0.38;

    cam.position.x = THREE.MathUtils.lerp(cam.position.x, driftX + px, 1 - Math.exp(-dt * 3));
    cam.position.y = THREE.MathUtils.lerp(
      cam.position.y,
      driftY + py - sp * 0.45,
      1 - Math.exp(-dt * 3)
    );
    cam.position.z = THREE.MathUtils.lerp(
      cam.position.z,
      7.5 - sp * 1.4,
      1 - Math.exp(-dt * 3)
    );
    cam.lookAt(0, 0, -4);
  });
  return null;
}

export function DeepSpaceBackdrop({
  theme,
  isMobile,
  showReactor = false,
  scrollProgressRef,
  scrollVelocityRef,
}: {
  theme: PortfolioTheme;
  isMobile: boolean;
  showReactor?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
  scrollVelocityRef?: React.MutableRefObject<number>;
}) {
  const fallbackScrollRef = useRef(0);
  const fallbackVelRef = useRef(0);
  const spRef = scrollProgressRef ?? fallbackScrollRef;
  const svRef = scrollVelocityRef ?? fallbackVelRef;

  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 7.5], fov: 48, near: 0.1, far: 85 }}
        gl={{ antialias: !isMobile, alpha: false, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[theme.bg]} />
        <fog attach="fog" args={[theme.bg, 14, 56]} />

        {/* Studio + Futuristic Rim Lighting for 3D PBR Mechanical Models */}
        <ambientLight intensity={0.45} color={theme.accent} />
        <directionalLight position={[5, 6, 6]} intensity={1.8} color="#FFFFFF" />
        <pointLight position={[-4, -3, 3]} intensity={2.2} color={theme.primary} distance={18} />
        <pointLight position={[4, 2, -2]} intensity={1.6} color={theme.accent} distance={16} />

        <BackdropCameraRig isMobile={isMobile} scrollProgressRef={spRef} />
        <CosmicBackgroundLayer theme={theme} isMobile={isMobile} showRings={true} />

        {showReactor && (
          <NeuralReactorModel3D
            theme={theme}
            scrollProgressRef={spRef}
            scrollVelocityRef={svRef}
            position={isMobile ? [0, 1.45, -1.6] : [2.15, 0.05, -0.8]}
            scale={isMobile ? 0.68 : 1.05}
            opacity={0.95}
          />
        )}
      </Canvas>
    </div>
  );
}
