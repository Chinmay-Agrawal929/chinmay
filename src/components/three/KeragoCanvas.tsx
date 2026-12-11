"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import gsap from "gsap";
import type { ConstellationNodeId, PortfolioConfig } from "@/data/portfolio";
import type { PortfolioTheme } from "@/data/themes";
import { CosmicBackgroundLayer } from "./CosmicBackgroundLayer";
import { HolographicAstrolabe } from "./HolographicAstrolabe";
import { NeuralReactorModel3D } from "./NeuralReactorModel3D";
import { ParticleMorphCloud } from "./ParticleMorphCloud";
import { PlaygroundPrelude3D } from "./PlaygroundPrelude3D";
import { PlaygroundStage3D } from "./PlaygroundStage3D";
import { KERAGO_NODES, KeragoConstellation } from "./KeragoConstellation";
import { TransitionShockwave3D } from "./TransitionShockwave3D";
import type { PlaygroundTargetAction } from "../PlaygroundStationsData";

export type KeragoAct =
  | "playground"
  | "prelude"
  | "landing"
  | "face"
  | "brain"
  | "constellation";

interface KeragoCanvasProps {
  act: KeragoAct;
  playgroundStageActive?: boolean;
  hoveredStationId?: string | null;
  onHoverStation?: (id: string | null) => void;
  onSelectPlaygroundAction?: (action: PlaygroundTargetAction) => void;
  preludeProgressRef?: React.MutableRefObject<number>;
  preludeVelRef?: React.MutableRefObject<number>;
  theme: PortfolioTheme;
  resetSignal?: number;
  activeNode: ConstellationNodeId | null;
  hoveredNode: ConstellationNodeId | "you" | null;
  onHoverNode: (id: ConstellationNodeId | "you" | null) => void;
  onSelectNode: (id: ConstellationNodeId) => void;
  portfolio: PortfolioConfig;
  isMobile: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
}

function KeragoSceneDirector(props: KeragoCanvasProps) {
  const journeyRef = useRef({
    introReveal: 0,
    orbToFace: 0,
    morph: 0,
    universeMix: 0,
    portraitGhost: 0,
  });
  const constellationVisRef = useRef(0);
  const introTimerRef = useRef(0);
  const cloudLoadedRef = useRef(false);
  const orbitRef = useRef<OrbitControlsImpl | null>(null);
  const reactorScrollRef = useRef(0.25);
  const reactorVelRef = useRef(0);
  const prevDistRef = useRef(props.isMobile ? 7.2 : 5.8);

  // Sync Prelude external scroll ref when in Prelude mode
  const activeReactorScrollRef = useRef(0);
  const activeReactorVelRef = useRef(0);
  const prevPreludeRef = useRef(0);

  const camTarget = useRef({
    x: 0,
    y: 0.05,
    z: props.isMobile ? 5.8 : 4.8,
    lookX: 0,
    lookY: 0.15,
    lookZ: 0,
  });
  const lookVec = useMemo(() => new THREE.Vector3(), []);

  const handleReady = useCallback(() => {
    cloudLoadedRef.current = true;
    introTimerRef.current = 0;
    props.onReady?.();
  }, [props]);

  const freeOrbitMode = props.act === "constellation" && !props.activeNode;

  // Camera transitions on Act changes, Node focus, or Reset signal
  useEffect(() => {
    gsap.killTweensOf(camTarget.current);

    if (props.act === "playground") {
      gsap.to(camTarget.current, {
        x: 0,
        y: 0.25,
        z: props.isMobile ? 7.2 : 6.0,
        lookX: 0,
        lookY: 0,
        lookZ: 0,
        duration: props.reducedMotion ? 0.2 : 0.85,
        ease: "power3.out",
      });
    } else if (props.act === "prelude") {
      gsap.to(camTarget.current, {
        x: 0,
        y: 0.15,
        z: props.isMobile ? 6.2 : 4.9,
        lookX: 0,
        lookY: -0.1,
        lookZ: 0,
        duration: props.reducedMotion ? 0.2 : 0.9,
        ease: "power3.out",
      });
    } else if (props.act === "landing") {
      gsap.to(camTarget.current, {
        x: 0,
        y: 0.05,
        z: props.isMobile ? 5.8 : 4.8,
        lookX: 0,
        lookY: 0.15,
        lookZ: 0,
        duration: props.reducedMotion ? 0.2 : 1.0,
        ease: "power3.out",
      });
    } else if (props.act === "face") {
      gsap.to(camTarget.current, {
        x: 0,
        y: 0.08,
        z: props.isMobile ? 5.6 : 4.55,
        lookX: 0,
        lookY: 0.06,
        lookZ: 0,
        duration: props.reducedMotion ? 0.2 : 1.2,
        ease: "power3.inOut",
      });
    } else if (props.act === "brain") {
      gsap.to(camTarget.current, {
        x: 0,
        y: 0.05,
        z: props.isMobile ? 5.2 : 4.35,
        lookX: 0,
        lookY: 0.04,
        lookZ: 0,
        duration: props.reducedMotion ? 0.2 : 1.2,
        ease: "power3.inOut",
      });
    } else if (props.act === "constellation") {
      if (props.activeNode) {
        const node = KERAGO_NODES.find((n) => n.id === props.activeNode);
        if (!node) return;
        const offsetX = props.isMobile ? 0 : 0.72;
        gsap.to(camTarget.current, {
          x: node.position[0] + offsetX,
          y: node.position[1] + (props.isMobile ? -0.18 : 0),
          z: node.position[2] + (props.isMobile ? 3.2 : 2.55),
          lookX: node.position[0] + offsetX * 0.52,
          lookY: node.position[1],
          lookZ: node.position[2],
          duration: props.reducedMotion ? 0.2 : 1.05,
          ease: "power3.inOut",
        });
      } else if (orbitRef.current) {
        // Pull back smoothly to constellation overview when returning from a node
        orbitRef.current.target.set(-0.15, 0, 0);
        orbitRef.current.object.position.set(-0.3, 0.25, props.isMobile ? 7.2 : 5.8);
        orbitRef.current.update();
      }
    }
  }, [
    props.act,
    props.activeNode,
    props.isMobile,
    props.reducedMotion,
    props.resetSignal,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const cam = state.camera;

    if (cloudLoadedRef.current) {
      if (props.act === "prelude" || props.act === "playground") {
        introTimerRef.current = 0;
        journeyRef.current.introReveal = 0;
      } else {
        introTimerRef.current = Math.min(1, introTimerRef.current + dt * 0.55);
        const t = introTimerRef.current;
        journeyRef.current.introReveal = 1 - Math.pow(1 - t, 3);
      }
    }

    const targetOrbToFace =
      props.act === "landing" ||
      props.act === "prelude" ||
      props.act === "playground"
        ? 0
        : 1;
    const targetMorph =
      props.act === "brain" || props.act === "constellation" ? 1 : 0;
    const targetUni = props.act === "constellation" ? 1 : 0;
    const targetGhost =
      props.act === "constellation" && props.activeNode === "about" ? 1 : 0;

    journeyRef.current.orbToFace = THREE.MathUtils.lerp(
      journeyRef.current.orbToFace,
      targetOrbToFace,
      1 - Math.exp(-dt * 2.5)
    );
    journeyRef.current.morph = THREE.MathUtils.lerp(
      journeyRef.current.morph,
      targetMorph,
      1 - Math.exp(-dt * 2.4)
    );
    journeyRef.current.universeMix = THREE.MathUtils.lerp(
      journeyRef.current.universeMix,
      targetUni,
      1 - Math.exp(-dt * 2.6)
    );
    journeyRef.current.portraitGhost = THREE.MathUtils.lerp(
      journeyRef.current.portraitGhost,
      targetGhost,
      1 - Math.exp(-dt * 3.0)
    );

    constellationVisRef.current = THREE.MathUtils.lerp(
      constellationVisRef.current,
      props.act === "constellation" ? 1 : 0,
      1 - Math.exp(-dt * 3.2)
    );

    // Drive 3D Reactor either from Prelude scroll OR Constellation zoom
    if (props.act === "prelude") {
      const p = props.preludeProgressRef?.current ?? 0;
      const dp = p - prevPreludeRef.current;
      prevPreludeRef.current = p;
      activeReactorScrollRef.current = p;
      if (Math.abs(dp) > 0.0002) {
        activeReactorVelRef.current = THREE.MathUtils.clamp(
          (dp / Math.max(0.005, dt)) * 1.4,
          -4,
          4
        );
      } else {
        activeReactorVelRef.current *= Math.exp(-dt * 4.2);
      }

      // Cinematic heroic camera dolly & arc synchronized with Prelude scroll progress
      const heroAngle = -0.35 + p * 0.85;
      const heroDist = (props.isMobile ? 6.2 : 4.9) - p * 1.65;
      camTarget.current.x = Math.sin(heroAngle) * heroDist;
      camTarget.current.z = Math.cos(heroAngle) * heroDist;
      camTarget.current.y = -0.25 + p * 1.15;
      camTarget.current.lookX = 0;
      camTarget.current.lookY = -0.15 + p * 0.22;
      camTarget.current.lookZ = 0;
    } else if (freeOrbitMode && orbitRef.current) {
      const dist = cam.position.distanceTo(orbitRef.current.target);
      reactorScrollRef.current = THREE.MathUtils.clamp((15.0 - dist) / 13.0, 0, 1);
      const vel = (prevDistRef.current - dist) / Math.max(0.005, dt);
      prevDistRef.current = dist;
      if (Math.abs(vel) > 0.05) {
        reactorVelRef.current = THREE.MathUtils.clamp(vel * 0.45, -4, 4);
      }
      activeReactorScrollRef.current = reactorScrollRef.current;
      activeReactorVelRef.current = reactorVelRef.current;
    } else {
      activeReactorScrollRef.current = reactorScrollRef.current;
      activeReactorVelRef.current = reactorVelRef.current;
    }

    // When NOT in free 360 OrbitControls mode, guide camera smoothly with pointer parallax
    if (!freeOrbitMode) {
      const parallaxX =
        props.isMobile || props.reducedMotion ? 0 : state.pointer.x * 0.16;
      const parallaxY =
        props.isMobile || props.reducedMotion ? 0 : state.pointer.y * 0.12;

      cam.position.x = THREE.MathUtils.lerp(
        cam.position.x,
        camTarget.current.x + parallaxX,
        1 - Math.exp(-dt * 5.2)
      );
      cam.position.y = THREE.MathUtils.lerp(
        cam.position.y,
        camTarget.current.y + parallaxY,
        1 - Math.exp(-dt * 5.2)
      );
      cam.position.z = THREE.MathUtils.lerp(
        cam.position.z,
        camTarget.current.z,
        1 - Math.exp(-dt * 5.8)
      );

      lookVec.set(
        camTarget.current.lookX,
        camTarget.current.lookY,
        camTarget.current.lookZ
      );
      cam.lookAt(lookVec);

      // Keep OrbitControls target synced when node focus animates
      if (orbitRef.current) {
        orbitRef.current.target.copy(lookVec);
      }
    }
  });

  return (
    <>
      <color attach="background" args={[props.theme.bg]} />
      <fog attach="fog" args={[props.theme.bg, 14, 58]} />

      <ambientLight intensity={0.45} color={props.theme.accent} />
      <directionalLight position={[5, 6, 6]} intensity={1.6} color="#FFFFFF" />
      <pointLight
        position={[4, 4, 5]}
        intensity={1.9}
        color={props.theme.primary}
        distance={24}
      />
      <pointLight
        position={[-5, -4, -2]}
        intensity={1.4}
        color={props.theme.accent}
        distance={22}
      />

      {/* Full 360-degree spherical starfield & nebula clouds */}
      <CosmicBackgroundLayer
        theme={props.theme}
        isMobile={props.isMobile}
        visibilityRef={constellationVisRef}
        showRings={props.act === "constellation"}
      />

      <ParticleMorphCloud
        isMobile={props.isMobile}
        reducedMotion={props.reducedMotion}
        theme={props.theme}
        journeyRef={journeyRef}
        onReady={handleReady}
      />

      {/* Screenagers-Style Interactive 3D Liquid-Chrome Sculpture & Physics Playground (Opening Prelude & Stage Core) */}
      <PlaygroundPrelude3D
        theme={props.theme}
        scrollProgressRef={activeReactorScrollRef}
        scrollVelocityRef={activeReactorVelRef}
        active={props.act === "prelude" || props.act === "playground"}
        isMobile={props.isMobile}
      />

      {/* Interactive 3D Playground Room Stations & Spatial Floor (Screenagers /playground Pattern) */}
      <PlaygroundStage3D
        active={Boolean(props.act === "playground" && props.playgroundStageActive)}
        theme={props.theme}
        hoveredStationId={props.hoveredStationId ?? null}
        onHoverStation={props.onHoverStation ?? (() => {})}
        onSelectAction={props.onSelectPlaygroundAction ?? (() => {})}
      />

      {/* Articulated Scroll-Driven 3D Neural Reactor inside Constellation */}
      <NeuralReactorModel3D
        theme={props.theme}
        scrollProgressRef={activeReactorScrollRef}
        scrollVelocityRef={activeReactorVelRef}
        position={[0, 0.05, -2.5]}
        scale={0.78}
        opacity={props.act === "constellation" ? (props.activeNode ? 0.3 : 0.8) : 0}
        showPedestal={false}
      />

      {/* Precision 3D Holographic Astrolabe framing Orb, Brain, and Constellation */}
      <group position={[0, props.act === "landing" ? 0.52 : 0.05, 0]}>
        <HolographicAstrolabe
          theme={props.theme}
          opacity={
            props.act === "prelude"
              ? 0.18
              : props.act === "face"
              ? 0.08
              : props.act === "constellation"
              ? 0.14
              : 0.24
          }
          scale={props.act === "constellation" ? 1.85 : props.act === "prelude" ? 1.35 : 0.92}
        />
      </group>

      <KeragoConstellation
        visibilityRef={constellationVisRef}
        showLabels={props.act === "constellation"}
        theme={props.theme}
        activeNode={props.activeNode}
        hoveredNode={props.hoveredNode}
        onHoverNode={props.onHoverNode}
        onSelectNode={props.onSelectNode}
        portfolio={props.portfolio}
      />

      <TransitionShockwave3D
        triggerKey={`${props.act}-${props.activeNode ?? "none"}`}
        origin={
          props.activeNode
            ? KERAGO_NODES.find((n) => n.id === props.activeNode)?.position ?? [0, 0, 0]
            : [0, 0, 0]
        }
        theme={props.theme}
      />

      {/* Full 360-degree orbit, pan, and multi-level zoom in Constellation */}
      <OrbitControls
        ref={orbitRef}
        enabled={freeOrbitMode}
        enableDamping
        dampingFactor={0.06}
        enableRotate
        enableZoom
        enablePan
        rotateSpeed={0.65}
        zoomSpeed={0.95}
        panSpeed={0.6}
        minDistance={1.1}
        maxDistance={28.0}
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

export function KeragoCanvas(props: KeragoCanvasProps) {
  const [webglOk] = useState(detectWebGL);

  useEffect(() => {
    if (!webglOk) props.onReady?.();
  }, [props, webglOk]);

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
          position: [0, 0.05, props.isMobile ? 5.8 : 4.8],
          fov: 46,
          near: 0.1,
          far: 90,
        }}
        gl={{
          antialias: !props.isMobile,
          alpha: false,
          powerPreference: "high-performance",
        }}
      >
        <KeragoSceneDirector {...props} />
      </Canvas>
    </div>
  );
}
