"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import gsap from "gsap";
import {
  CONSTELLATION_NODES,
  ConstellationNodeId,
  PortfolioConfig,
} from "@/data/portfolio";
import type { PortfolioTheme } from "@/data/themes";
import { CosmicBackgroundLayer } from "./CosmicBackgroundLayer";
import { KERAGO_NODES, KeragoConstellation } from "./KeragoConstellation";
import { NeuralReactorModel3D } from "./NeuralReactorModel3D";
import { TransitionShockwave3D } from "./TransitionShockwave3D";

export interface SpaceUniverseCanvasProps {
  theme: PortfolioTheme;
  zoomCommand: { seq: number; delta: number; reset: boolean };
  activeNode: ConstellationNodeId | null;
  hoveredNode: ConstellationNodeId | null;
  onHoverNode: (id: ConstellationNodeId | null) => void;
  onSelectNode: (id: ConstellationNodeId) => void;
  portfolio: PortfolioConfig;
  selectedProjectIndex: number;
  onSelectProjectIndex: (index: number) => void;
  isMobile: boolean;
  reducedMotion: boolean;
}

function SpaceDirector(props: SpaceUniverseCanvasProps) {
  const visRef = useRef(1);
  const orbitRef = useRef<OrbitControlsImpl | null>(null);
  const lastZoomSeqRef = useRef(0);
  const scrollProgressRef = useRef(0.25);
  const scrollVelocityRef = useRef(0);
  const prevDistRef = useRef(props.isMobile ? 9.5 : 7.2);
  const camTarget = useRef({
    x: 0,
    y: 0.25,
    z: props.isMobile ? 9.5 : 7.2,
    lookX: 0,
    lookY: 0,
    lookZ: 0,
  });
  const lookVec = useMemo(() => new THREE.Vector3(), []);

  const freeOrbit = !props.activeNode;

  useEffect(() => {
    gsap.killTweensOf(camTarget.current);
    if (props.activeNode) {
      const node =
        KERAGO_NODES.find((n) => n.id === props.activeNode) ??
        CONSTELLATION_NODES.find((n) => n.id === props.activeNode);
      if (!node) return;
      const offsetX = props.isMobile ? 0 : 0.72;
      gsap.to(camTarget.current, {
        x: node.position[0] + offsetX,
        y: node.position[1] + (props.isMobile ? -0.18 : 0),
        z: node.position[2] + (props.isMobile ? 3.2 : 2.6),
        lookX: node.position[0] + offsetX * 0.5,
        lookY: node.position[1],
        lookZ: node.position[2],
        duration: props.reducedMotion ? 0.2 : 1.05,
        ease: "power3.inOut",
      });
    } else if (orbitRef.current) {
      orbitRef.current.target.set(0, 0, 0);
      orbitRef.current.update();
    }
  }, [props.activeNode, props.isMobile, props.reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const cam = state.camera;

    // Derive scroll-driven reactor deployment directly from camera zoom distance & speed
    if (orbitRef.current) {
      const dist = cam.position.distanceTo(orbitRef.current.target);
      const normalized = THREE.MathUtils.clamp((16.0 - dist) / 14.0, 0, 1);
      const vel = (prevDistRef.current - dist) / Math.max(0.005, dt);
      prevDistRef.current = dist;
      scrollProgressRef.current = normalized;
      if (Math.abs(vel) > 0.05) {
        scrollVelocityRef.current = THREE.MathUtils.clamp(vel * 0.45, -4, 4);
      }
    }

    // Handle external zoom +/- or reset buttons cleanly with OrbitControls
    if (freeOrbit && orbitRef.current) {
      if (props.zoomCommand.seq !== lastZoomSeqRef.current) {
        lastZoomSeqRef.current = props.zoomCommand.seq;
        if (props.zoomCommand.reset) {
          orbitRef.current.target.set(0, 0, 0);
          cam.position.set(0, 0.35, props.isMobile ? 9.5 : 7.2);
          orbitRef.current.update();
        } else if (Math.abs(props.zoomCommand.delta) > 0.001) {
          const dir = cam.position.clone().sub(orbitRef.current.target);
          const currentDist = dir.length();
          const nextDist = THREE.MathUtils.clamp(
            currentDist - props.zoomCommand.delta,
            1.1,
            30.0
          );
          dir.normalize().multiplyScalar(nextDist);
          cam.position.copy(orbitRef.current.target).add(dir);
          orbitRef.current.update();
        }
      }
      return;
    }

    // When locked onto a node panel, smoothly animate camera to focus that neuron
    cam.position.x = THREE.MathUtils.lerp(
      cam.position.x,
      camTarget.current.x,
      1 - Math.exp(-dt * 5.8)
    );
    cam.position.y = THREE.MathUtils.lerp(
      cam.position.y,
      camTarget.current.y,
      1 - Math.exp(-dt * 5.8)
    );
    cam.position.z = THREE.MathUtils.lerp(
      cam.position.z,
      camTarget.current.z,
      1 - Math.exp(-dt * 6.2)
    );

    lookVec.set(
      camTarget.current.lookX,
      camTarget.current.lookY,
      camTarget.current.lookZ
    );
    cam.lookAt(lookVec);
    if (orbitRef.current) {
      orbitRef.current.target.copy(lookVec);
    }
  });

  return (
    <>
      <color attach="background" args={[props.theme.bg]} />
      <fog attach="fog" args={[props.theme.bg, 16, 62]} />
      <ambientLight intensity={0.48} color={props.theme.accent} />
      <directionalLight position={[6, 8, 6]} intensity={1.7} color="#FFFFFF" />
      <pointLight
        position={[5, 5, 6]}
        intensity={2.0}
        color={props.theme.primary}
        distance={26}
      />
      <pointLight
        position={[-5, -3, -4]}
        intensity={1.4}
        color={props.theme.accent}
        distance={22}
      />

      <CosmicBackgroundLayer
        theme={props.theme}
        isMobile={props.isMobile}
        visibilityRef={visRef}
        showRings={true}
      />

      {/* Articulated Scroll-Driven 3D Neural Reactor inside the Constellation Core */}
      <NeuralReactorModel3D
        theme={props.theme}
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        position={[0, 0.05, -2.6]}
        scale={0.82}
        opacity={props.activeNode ? 0.35 : 0.88}
      />

      <KeragoConstellation
        visibilityRef={visRef}
        showLabels={true}
        theme={props.theme}
        activeNode={props.activeNode}
        hoveredNode={props.hoveredNode}
        onHoverNode={(id) => {
          if (id === "you") props.onHoverNode(null);
          else props.onHoverNode(id);
        }}
        onSelectNode={props.onSelectNode}
        portfolio={props.portfolio}
      />

      <TransitionShockwave3D
        triggerKey={props.activeNode ?? "space-overview"}
        origin={
          props.activeNode
            ? KERAGO_NODES.find((n) => n.id === props.activeNode)?.position ?? [0, 0, 0]
            : [0, 0, 0]
        }
        theme={props.theme}
      />

      <OrbitControls
        ref={orbitRef}
        enabled={freeOrbit}
        enableDamping
        dampingFactor={0.06}
        enableRotate
        enableZoom
        enablePan
        rotateSpeed={0.7}
        zoomSpeed={1.0}
        panSpeed={0.6}
        minDistance={1.1}
        maxDistance={30.0}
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

export function SpaceUniverseCanvas(props: SpaceUniverseCanvasProps) {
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
          position: [0, 0.35, props.isMobile ? 9.5 : 7.2],
          fov: 46,
          near: 0.1,
          far: 95,
        }}
        gl={{
          antialias: !props.isMobile,
          alpha: false,
          powerPreference: "high-performance",
        }}
      >
        <SpaceDirector {...props} />
      </Canvas>
    </div>
  );
}
