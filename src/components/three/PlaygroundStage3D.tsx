"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PortfolioTheme } from "@/data/themes";
import {
  PLAYGROUND_STATIONS,
  type PlaygroundStationDef,
  type PlaygroundTargetAction,
} from "../PlaygroundStationsData";
import { updatePlaygroundReticlePosition } from "../PlaygroundReticles";

function StationMeshVisual({
  station,
  theme,
  hovered,
}: {
  station: PlaygroundStationDef;
  theme: PortfolioTheme;
  hovered: boolean;
}) {
  const objRef = useRef<THREE.Group | null>(null);
  const leftPupilRef = useRef<THREE.Mesh | null>(null);
  const rightPupilRef = useRef<THREE.Mesh | null>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const g = objRef.current;
    if (!g) return;

    const targetScale = hovered ? 1.18 : 1.0;
    const s = THREE.MathUtils.lerp(g.scale.x, targetScale, 1 - Math.exp(-dt * 8));
    g.scale.setScalar(s);

    if (station.kind !== "gaze") {
      g.rotation.y += dt * (hovered ? 1.15 : 0.35);
      g.position.y = Math.sin(t * 1.4 + station.position3D[0]) * 0.06;
    } else {
      // Photobooth CRT monitor subtly faces pointer while eyeballs track pointer inside sockets!
      g.rotation.y = THREE.MathUtils.lerp(
        g.rotation.y,
        state.pointer.x * 0.24,
        1 - Math.exp(-dt * 5)
      );
      g.rotation.x = THREE.MathUtils.lerp(
        g.rotation.x,
        -state.pointer.y * 0.16,
        1 - Math.exp(-dt * 5)
      );
      const px = THREE.MathUtils.clamp(state.pointer.x * 0.055, -0.055, 0.055);
      const py = THREE.MathUtils.clamp(state.pointer.y * 0.035, -0.035, 0.035);
      if (leftPupilRef.current) leftPupilRef.current.position.set(-0.14 + px, py, 0.06);
      if (rightPupilRef.current) rightPupilRef.current.position.set(0.14 + px, py, 0.06);
    }
  });

  const primaryColor = hovered ? "#ffffff" : theme.primary;
  const accentColor = theme.accent;

  return (
    <group ref={objRef}>
      {station.kind === "ferrofluid" && (
        <>
          <mesh>
            <icosahedronGeometry args={[0.28, 1]} />
            <meshBasicMaterial
              color={primaryColor}
              wireframe
              transparent
              opacity={hovered ? 0.92 : 0.6}
            />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[0.38, 0.012, 8, 42]} />
            <meshBasicMaterial color={accentColor} transparent opacity={0.7} />
          </mesh>
        </>
      )}

      {station.kind === "gaze" && (
        <group>
          {/* Futuristic curved CRT frame */}
          <mesh>
            <boxGeometry args={[0.64, 0.36, 0.08]} />
            <meshBasicMaterial
              color={primaryColor}
              wireframe
              transparent
              opacity={hovered ? 0.85 : 0.52}
            />
          </mesh>
          {/* Eye sockets & cursor-tracking pupils */}
          <mesh position={[-0.14, 0, 0.045]}>
            <ringGeometry args={[0.065, 0.085, 24]} />
            <meshBasicMaterial color={accentColor} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.14, 0, 0.045]}>
            <ringGeometry args={[0.065, 0.085, 24]} />
            <meshBasicMaterial color={accentColor} side={THREE.DoubleSide} />
          </mesh>
          <mesh ref={leftPupilRef} position={[-0.14, 0, 0.06]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh ref={rightPupilRef} position={[0.14, 0, 0.06]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      )}

      {station.kind === "connectome" && (
        <group>
          <mesh>
            <boxGeometry args={[0.42, 0.42, 0.42]} />
            <meshBasicMaterial
              color={accentColor}
              wireframe
              transparent
              opacity={hovered ? 0.6 : 0.32}
            />
          </mesh>
          <mesh>
            <torusKnotGeometry args={[0.14, 0.032, 48, 10]} />
            <meshBasicMaterial
              color={primaryColor}
              wireframe
              transparent
              opacity={0.85}
            />
          </mesh>
        </group>
      )}

      {station.kind === "constellation" && (
        <group rotation={[0.45, 0, 0.28]}>
          <mesh>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.32, 0.01, 8, 48]} />
            <meshBasicMaterial color={primaryColor} transparent opacity={0.8} />
          </mesh>
          <mesh rotation={[0.4, Math.PI / 2, 0]}>
            <torusGeometry args={[0.24, 0.008, 8, 40]} />
            <meshBasicMaterial color={accentColor} transparent opacity={0.65} />
          </mesh>
        </group>
      )}

      {station.kind === "java" && (
        <group>
          {[-0.14, 0, 0.14].map((yOffset, idx) => (
            <mesh key={idx} position={[0, yOffset, 0]}>
              <boxGeometry args={[0.46 - idx * 0.05, 0.07, 0.3]} />
              <meshBasicMaterial
                color={idx === 1 ? primaryColor : accentColor}
                wireframe
                transparent
                opacity={hovered ? 0.9 : 0.58}
              />
            </mesh>
          ))}
        </group>
      )}

      {station.kind === "gemini" && (
        <group>
          <mesh>
            <octahedronGeometry args={[0.22, 0]} />
            <meshBasicMaterial
              color={primaryColor}
              wireframe
              transparent
              opacity={0.92}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.36, 0.009, 8, 48]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.55} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function PlaygroundStage3D({
  active,
  theme,
  hoveredStationId,
  onHoverStation,
  onSelectAction,
}: {
  active: boolean;
  theme: PortfolioTheme;
  hoveredStationId: string | null;
  onHoverStation: (id: string | null) => void;
  onSelectAction: (action: PlaygroundTargetAction) => void;
}) {
  const rootRef = useRef<THREE.Group | null>(null);
  const scanRingRef = useRef<THREE.Mesh | null>(null);
  const entrySpinRef = useRef(0.55);
  const packetMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpPacketPos = useMemo(() => new THREE.Vector3(), []);

  // Pre-build 3D curved fiber-optic conduits from Center Core -> each Playground Station
  const conduits = useMemo(() => {
    return PLAYGROUND_STATIONS.map((stn, idx) => {
      const start = new THREE.Vector3(0, 0.05, 0);
      const end = new THREE.Vector3(...stn.position3D);
      const mid = start.clone().lerp(end, 0.5);
      mid.y += idx % 2 === 0 ? 0.42 : -0.28;
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const geometry = new THREE.TubeGeometry(curve, 26, 0.0048, 5, false);
      return { id: stn.id, curve, geometry };
    });
  }, []);

  // Deterministic workshop floating ember/spark cloud (zero Math.random impurity)
  const sparkPositions = useMemo(() => {
    const count = 220;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 19341.1234;
      const c = Math.sin(i * 45.164) * 29876.5432;
      const r1 = a - Math.floor(a);
      const r2 = b - Math.floor(b);
      const r3 = c - Math.floor(c);
      const angle = r1 * Math.PI * 2;
      const rad = 1.4 + r2 * 4.8;
      arr[i * 3] = Math.cos(angle) * rad;
      arr[i * 3 + 1] = -1.4 + r3 * 3.6;
      arr[i * 3 + 2] = Math.sin(angle) * rad * 0.7;
    }
    return arr;
  }, []);

  const sparkGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
    return g;
  }, [sparkPositions]);

  useEffect(() => {
    if (active) {
      entrySpinRef.current = 0.52;
    } else {
      for (const stn of PLAYGROUND_STATIONS) {
        updatePlaygroundReticlePosition(stn.id, 0, 0, 0);
      }
      document.body.style.cursor = "auto";
    }
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [active]);

  useEffect(() => {
    return () => {
      conduits.forEach((c) => c.geometry.dispose());
      sparkGeo.dispose();
    };
  }, [conduits, sparkGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const root = rootRef.current;
    if (!root) return;

    const targetScale = active ? 1 : 0.001;
    const nextScale = THREE.MathUtils.lerp(
      root.scale.x,
      targetScale,
      1 - Math.exp(-dt * 4.8)
    );
    root.scale.setScalar(nextScale);
    root.visible = nextScale > 0.02;

    if (!active) return;

    // Cinematic materialization sweep spin + gentle pointer tilt
    entrySpinRef.current = THREE.MathUtils.lerp(
      entrySpinRef.current,
      0,
      1 - Math.exp(-dt * 3.4)
    );
    root.rotation.y =
      entrySpinRef.current + Math.sin(t * 0.25) * 0.04 + state.pointer.x * 0.06;

    // Expanding floor radar calibration ring
    if (scanRingRef.current) {
      const wave = (t * 0.42) % 1;
      const ringScale = 0.2 + wave * 3.4;
      scanRingRef.current.scale.set(ringScale, ringScale, 1);
      const mat = scanRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - wave) * 0.48;
    }

    // Animate glowing energy orbs flowing from center -> stations along Bezier conduits
    for (let i = 0; i < conduits.length; i++) {
      const orb = packetMeshRefs.current[i];
      if (!orb) continue;
      const isHovered = hoveredStationId === conduits[i].id;
      const speed = isHovered ? 0.85 : 0.34;
      const u = (t * speed + i * 0.17) % 1;
      conduits[i].curve.getPointAt(u, tmpPacketPos);
      orb.position.copy(tmpPacketPos);
      orb.scale.setScalar(isHovered ? 1.55 : 1.0);
    }

    const w = state.size.width;
    const h = state.size.height;

    for (const stn of PLAYGROUND_STATIONS) {
      tmpVec.set(stn.position3D[0], stn.position3D[1] + 0.34, stn.position3D[2]);
      tmpVec.project(state.camera);
      const sx = (tmpVec.x * 0.5 + 0.5) * w;
      const sy = (-tmpVec.y * 0.5 + 0.5) * h;
      const onScreen = tmpVec.z < 1 && sx > 32 && sx < w - 32 && sy > 56 && sy < h - 56;
      updatePlaygroundReticlePosition(stn.id, sx, sy, onScreen ? 0.96 : 0);
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      {/* Industrial Workshop Architectural Grid Floor */}
      <gridHelper
        args={[22, 36, theme.primary, "#191c26"]}
        position={[0, -1.65, 0]}
      />

      {/* Base telemetry calibration ring + expanding radar pulse beneath centerpiece */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.62, 0]}>
        <ringGeometry args={[1.6, 1.63, 72]} />
        <meshBasicMaterial
          color={theme.primary}
          transparent
          opacity={0.42}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={scanRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.61, 0]}>
        <ringGeometry args={[0.92, 0.96, 64]} />
        <meshBasicMaterial
          color={theme.accent}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Ambient Floating Workshop Depth Sparks */}
      <points geometry={sparkGeo}>
        <pointsMaterial
          color={theme.accent}
          size={0.032}
          transparent
          opacity={0.52}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Fiber-Optic Conduit Tubes + Streaming Energy Orbs */}
      {conduits.map((c, idx) => {
        const isHovered = hoveredStationId === c.id;
        return (
          <group key={c.id}>
            <mesh geometry={c.geometry}>
              <meshBasicMaterial
                color={isHovered ? "#ffffff" : theme.primary}
                transparent
                opacity={isHovered ? 0.65 : 0.2}
                depthWrite={false}
              />
            </mesh>
            <mesh
              ref={(el) => {
                packetMeshRefs.current[idx] = el;
              }}
            >
              <sphereGeometry args={[0.028, 10, 10]} />
              <meshBasicMaterial
                color={isHovered ? "#ffffff" : theme.accent}
                transparent
                opacity={isHovered ? 0.95 : 0.72}
              />
            </mesh>
          </group>
        );
      })}

      {/* Raycast-Interactive 3D Playground Stations */}
      {PLAYGROUND_STATIONS.map((stn) => {
        const isHovered = hoveredStationId === stn.id;
        return (
          <group
            key={stn.id}
            position={stn.position3D}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
              onHoverStation(stn.id);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "auto";
              onHoverStation(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectAction(stn.action);
            }}
          >
            {/* Invisible generous hit-sphere for smooth click/hover */}
            <mesh visible={false}>
              <sphereGeometry args={[0.55, 8, 8]} />
              <meshBasicMaterial />
            </mesh>

            <StationMeshVisual
              station={stn}
              theme={theme}
              hovered={isHovered}
            />
          </group>
        );
      })}
    </group>
  );
}
