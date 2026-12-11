"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ConstellationNodeId, PortfolioConfig } from "@/data/portfolio";
import type { PortfolioTheme } from "@/data/themes";
import { updateNeuronLabelPosition } from "../KeragoNeuronLabels";

export type KeragoNodeStyle =
  | "soma-hub"
  | "neuron-dendrite"
  | "neuron-axon"
  | "neuron-inter"
  | "neuron-synapse"
  | "neuron-effector"
  | "visitor-you";

export interface KeragoNodeDef {
  id: ConstellationNodeId | "you";
  label: string;
  code: string;
  position: [number, number, number];
  style: KeragoNodeStyle;
  wiredTo: ConstellationNodeId[];
}

export const KERAGO_NODES: KeragoNodeDef[] = [
  {
    id: "about",
    label: "Chinmay Agrawal",
    code: "01",
    position: [-0.08, 0.05, 0.0],
    style: "soma-hub",
    wiredTo: ["skills", "projects", "experience", "education", "contact"],
  },
  {
    id: "experience",
    label: "Experience",
    code: "02",
    position: [-1.48, 1.32, -0.35],
    style: "neuron-inter",
    wiredTo: ["about", "skills", "education"],
  },
  {
    id: "projects",
    label: "Projects",
    code: "03",
    position: [1.82, 1.58, -1.0],
    style: "neuron-axon",
    wiredTo: ["about", "skills", "contact"],
  },
  {
    id: "skills",
    label: "Skills",
    code: "04",
    position: [1.62, 0.34, -0.45],
    style: "neuron-dendrite",
    wiredTo: ["about", "projects", "experience"],
  },
  {
    id: "education",
    label: "Education",
    code: "05",
    position: [-0.55, -0.95, 0.25],
    style: "neuron-synapse",
    wiredTo: ["about", "experience", "contact"],
  },
  {
    id: "contact",
    label: "Contact",
    code: "06",
    position: [1.22, -1.16, 0.22],
    style: "neuron-effector",
    wiredTo: ["about", "projects", "education"],
  },
  {
    id: "you",
    label: "You",
    code: "YOU",
    position: [-2.85, -1.42, 1.25],
    style: "visitor-you",
    wiredTo: ["about"],
  },
];

const beadedVertexShader = /* glsl */ `
  uniform float uPixelRatio;
  attribute float aProgress;
  attribute float aIsBlue;
  attribute float aHighlight;

  varying float vProgress;
  varying float vIsBlue;
  varying float vHighlight;

  void main() {
    vProgress = aProgress;
    vIsBlue = aIsBlue;
    vHighlight = aHighlight;

    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float baseSize = mix(4.2, 6.4, max(vIsBlue, vHighlight));
    gl_PointSize = clamp(baseSize * uPixelRatio * (5.4 / max(1.0, -mvPos.z)), 2.0, 14.0);
  }
`;

const beadedFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uPrimaryColor;
  uniform vec3 uAccentColor;

  varying float vProgress;
  varying float vIsBlue;
  varying float vHighlight;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;

    float core = 1.0 - smoothstep(0.0, 0.30, d);
    float halo = 1.0 - smoothstep(0.04, 0.5, d);

    float speed = mix(0.32, 0.62, max(vIsBlue, vHighlight));
    float travel = fract(vProgress - uTime * speed);
    float pulse = 1.0 - smoothstep(0.0, 0.16, abs(travel - 0.5));

    vec3 neutralWhite = vec3(0.84, 0.90, 1.0);
    vec3 blueCol = mix(uPrimaryColor, uAccentColor, pulse * 0.68);

    float useBlue = max(vIsBlue, vHighlight * 0.92);
    vec3 col = mix(neutralWhite, blueCol, useBlue);
    col = mix(col, vec3(1.0), core * (0.45 + pulse * 0.48));

    float alpha = halo * (0.28 + useBlue * 0.52 + pulse * 0.38) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Renders each constellation node as a living bioluminescent 3D Brain Neuron:
 * - Glowing Soma Nucleus + pulsing wireframe synaptic membrane
 * - Branching 3D curved Dendrites with glowing synaptic bouton tips
 * - Expanding concentric neural field rings when focused
 */
function NeuronNodeVisual({
  node,
  theme,
  isActive,
  isHovered,
  isConnected,
  showLabels,
  visibilityRef,
  onHover,
  onSelect,
}: {
  node: KeragoNodeDef;
  theme: PortfolioTheme;
  isActive: boolean;
  isHovered: boolean;
  isConnected: boolean;
  showLabels: boolean;
  visibilityRef: React.MutableRefObject<number>;
  onHover: (hovered: boolean) => void;
  onSelect: () => void;
}) {
  const { size } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const dendriteGroupRef = useRef<THREE.Group>(null);
  const somaMembraneRef = useRef<THREE.LineSegments>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const projVec = useMemo(() => new THREE.Vector3(), []);

  const membraneGeo = useMemo(
    () =>
      new THREE.EdgesGeometry(
        new THREE.IcosahedronGeometry(
          node.style === "soma-hub" ? 0.24 : 0.17,
          node.style === "soma-hub" ? 1 : 0
        )
      ),
    [node.style]
  );

  // Build organic branching 3D dendrites + synaptic terminal boutons per neuron
  const { dendriteGeo, boutonPositions } = useMemo(() => {
    const rand = seeded(
      node.code.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17)
    );
    const branchCount =
      node.style === "soma-hub"
        ? 12
        : node.style === "visitor-you"
        ? 4
        : 8;

    const segsPerBranch = 10;
    // Main branch + 1 secondary fork per branch
    const totalSegs = branchCount * (segsPerBranch + 6);
    const positions = new Float32Array(totalSegs * 2 * 3);
    const boutons: Array<[number, number, number]> = [];

    let v = 0;
    for (let b = 0; b < branchCount; b++) {
      const theta = (b / branchCount) * Math.PI * 2 + (rand() - 0.5) * 0.4;
      const phi = (rand() - 0.5) * 1.4;
      const len =
        (node.style === "soma-hub" ? 0.85 : 0.62) * (0.72 + rand() * 0.45);

      const dir = new THREE.Vector3(
        Math.cos(theta) * Math.cos(phi),
        Math.sin(theta) * Math.cos(phi),
        Math.sin(phi)
      ).normalize();

      const p0 = dir.clone().multiplyScalar(0.08);
      const p2 = dir.clone().multiplyScalar(len);
      const mid = p0
        .clone()
        .add(p2)
        .multiplyScalar(0.5)
        .add(
          new THREE.Vector3(
            (rand() - 0.5) * 0.24,
            (rand() - 0.5) * 0.24,
            (rand() - 0.5) * 0.24
          )
        );

      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
      for (let s = 0; s < segsPerBranch; s++) {
        const a = curve.getPoint(s / segsPerBranch);
        const c = curve.getPoint((s + 1) / segsPerBranch);
        positions[v++] = a.x;
        positions[v++] = a.y;
        positions[v++] = a.z;
        positions[v++] = c.x;
        positions[v++] = c.y;
        positions[v++] = c.z;
      }

      boutons.push([p2.x, p2.y, p2.z]);

      // Forked secondary dendrite
      const forkStart = curve.getPoint(0.58);
      const forkEnd = forkStart
        .clone()
        .add(
          new THREE.Vector3(
            dir.x * 0.22 + (rand() - 0.5) * 0.26,
            dir.y * 0.22 + (rand() - 0.5) * 0.26,
            dir.z * 0.22 + (rand() - 0.5) * 0.22
          )
        );
      const forkMid = forkStart.clone().lerp(forkEnd, 0.5);
      forkMid.y += (rand() - 0.5) * 0.08;
      const forkCurve = new THREE.QuadraticBezierCurve3(forkStart, forkMid, forkEnd);
      for (let s = 0; s < 6; s++) {
        const a = forkCurve.getPoint(s / 6);
        const c = forkCurve.getPoint((s + 1) / 6);
        positions[v++] = a.x;
        positions[v++] = a.y;
        positions[v++] = a.z;
        positions[v++] = c.x;
        positions[v++] = c.y;
        positions[v++] = c.z;
      }
      boutons.push([forkEnd.x, forkEnd.y, forkEnd.z]);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { dendriteGeo: geo, boutonPositions: boutons };
  }, [node.code, node.style]);

  useEffect(() => {
    return () => {
      membraneGeo.dispose();
      dendriteGeo.dispose();
    };
  }, [dendriteGeo, membraneGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const vis = visibilityRef.current;

    if (groupRef.current) {
      const bob = Math.sin(t * 0.95 + node.position[0] * 1.6) * 0.045;
      groupRef.current.position.set(
        node.position[0],
        node.position[1] + bob,
        node.position[2]
      );
      const sTarget =
        vis * (isActive ? 1.25 : isHovered ? 1.18 : isConnected ? 1.07 : 1.0);
      const s = THREE.MathUtils.lerp(
        groupRef.current.scale.x,
        Math.max(0.001, sTarget),
        1 - Math.exp(-dt * 8)
      );
      groupRef.current.scale.setScalar(s);
      groupRef.current.visible = vis > 0.03;
    }

    if (somaMembraneRef.current) {
      somaMembraneRef.current.rotation.y += dt * (isHovered || isActive ? 0.55 : 0.22);
      somaMembraneRef.current.rotation.x += dt * 0.14;
      const pulse = 1 + Math.sin(t * 2.4 + node.position[1]) * 0.06;
      somaMembraneRef.current.scale.setScalar(pulse);
    }

    if (dendriteGroupRef.current) {
      dendriteGroupRef.current.rotation.y += dt * 0.08;
      dendriteGroupRef.current.rotation.z =
        Math.sin(t * 0.6 + node.position[0]) * 0.06;
    }

    if (pulseRingRef.current) {
      const wave = (t * 0.65 + node.position[0] * 0.3) % 1;
      pulseRingRef.current.scale.setScalar(0.6 + wave * 1.1);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - wave) * (isActive || isHovered ? 0.42 : 0.16);
    }

    // Project 3D world position cleanly to screen-space label div (zero extra React roots!)
    if (!showLabels || vis < 0.08) {
      updateNeuronLabelPosition(node.id, 0, 0, 0);
    } else {
      const bobY = Math.sin(t * 0.95 + node.position[0] * 1.6) * 0.045;
      projVec.set(
        node.position[0] + 0.24,
        node.position[1] + bobY,
        node.position[2]
      );
      projVec.project(state.camera);
      if (projVec.z > 1 || projVec.z < -1) {
        updateNeuronLabelPosition(node.id, 0, 0, 0);
      } else {
        const sx = (projVec.x * 0.5 + 0.5) * size.width;
        const sy = (-projVec.y * 0.5 + 0.5) * size.height - 8;
        updateNeuronLabelPosition(node.id, sx, sy, vis);
      }
    }
  });

  const isBlueNeuron = node.style === "visitor-you" || isActive;
  const somaColor = isBlueNeuron ? theme.primary : "#FFFFFF";
  const dendriteColor = isActive || isHovered ? theme.accent : theme.primary;

  return (
    <group ref={groupRef} position={node.position}>
      {/* Raycast hit area */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
          onHover(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "auto";
          onHover(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <sphereGeometry args={[0.48, 14, 14]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Neuron Soma Nucleus */}
      <mesh>
        <sphereGeometry
          args={[node.style === "soma-hub" ? 0.082 : 0.058, 16, 16]}
        />
        <meshBasicMaterial color={somaColor} />
      </mesh>

      {/* Soma Bioluminescent Aura */}
      <mesh>
        <sphereGeometry
          args={[node.style === "soma-hub" ? 0.22 : 0.16, 16, 16]}
        />
        <meshBasicMaterial
          color={isBlueNeuron || isHovered ? theme.primary : theme.accent}
          transparent
          opacity={isActive || isHovered ? 0.42 : 0.22}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Pulsing Cell Membrane Wireframe */}
      <lineSegments ref={somaMembraneRef} geometry={membraneGeo}>
        <lineBasicMaterial
          color={isActive || isHovered ? "#FFFFFF" : theme.accent}
          transparent
          opacity={isActive || isHovered ? 0.55 : 0.26}
        />
      </lineSegments>

      {/* Radiating Curved Dendrites & Synaptic Terminal Boutons */}
      <group ref={dendriteGroupRef}>
        <lineSegments geometry={dendriteGeo}>
          <lineBasicMaterial
            color={dendriteColor}
            transparent
            opacity={isActive || isHovered ? 0.55 : 0.28}
          />
        </lineSegments>

        {boutonPositions.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.021, 8, 8]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? "#FFFFFF" : theme.accent}
              transparent
              opacity={isActive || isHovered ? 0.95 : 0.68}
            />
          </mesh>
        ))}
      </group>

      {/* Expanding Synaptic Pulse Ring */}
      <mesh ref={pulseRingRef} rotation={[0.15, -0.1, 0]}>
        <ringGeometry args={[0.28, 0.288, 48]} />
        <meshBasicMaterial
          color={theme.primary}
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

export function KeragoConstellation({
  visibilityRef,
  showLabels,
  theme,
  activeNode,
  hoveredNode,
  onHoverNode,
  onSelectNode,
}: {
  visibilityRef: React.MutableRefObject<number>;
  showLabels: boolean;
  theme: PortfolioTheme;
  activeNode: ConstellationNodeId | null;
  hoveredNode: ConstellationNodeId | "you" | null;
  onHoverNode: (id: ConstellationNodeId | "you" | null) => void;
  onSelectNode: (id: ConstellationNodeId) => void;
  portfolio: PortfolioConfig;
}) {
  const beadedMatRef = useRef<THREE.ShaderMaterial>(null);
  const lineMatRef = useRef<THREE.LineBasicMaterial>(null);
  const targetPrimary = useMemo(() => new THREE.Color(theme.primary), [theme.primary]);
  const targetAccent = useMemo(() => new THREE.Color(theme.accent), [theme.accent]);

  const focusedId = hoveredNode ?? activeNode;

  const edges = useMemo(() => {
    const map = new Map(KERAGO_NODES.map((n) => [n.id, n]));
    const seen = new Set<string>();
    const list: Array<{ a: KeragoNodeDef; b: KeragoNodeDef; isYou: boolean }> = [];

    for (const node of KERAGO_NODES) {
      for (const target of node.wiredTo) {
        const key = [node.id, target].sort().join("--");
        if (seen.has(key)) continue;
        seen.add(key);
        const b = map.get(target);
        if (b) {
          list.push({
            a: node,
            b,
            isYou: node.id === "you" || b.id === "you",
          });
        }
      }
    }
    return list;
  }, []);

  const { lineGeo, beadGeo } = useMemo(() => {
    const lineSegs = 28;
    const beadsPerEdge = 26;

    const linePos = new Float32Array(edges.length * lineSegs * 2 * 3);
    const beadPos = new Float32Array(edges.length * beadsPerEdge * 3);
    const beadProg = new Float32Array(edges.length * beadsPerEdge);
    const beadBlue = new Float32Array(edges.length * beadsPerEdge);
    const beadHighlight = new Float32Array(edges.length * beadsPerEdge);

    let lv = 0;
    let bv = 0;

    edges.forEach((edge, idx) => {
      const p0 = new THREE.Vector3(...edge.a.position);
      const p2 = new THREE.Vector3(...edge.b.position);
      const mid = p0.clone().add(p2).multiplyScalar(0.5);
      mid.y += (idx % 2 === 0 ? 1 : -1) * 0.44;
      mid.z += 0.28 * Math.cos(idx * 1.3);
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);

      for (let s = 0; s < lineSegs; s++) {
        const a = curve.getPoint(s / lineSegs);
        const b = curve.getPoint((s + 1) / lineSegs);
        linePos[lv++] = a.x;
        linePos[lv++] = a.y;
        linePos[lv++] = a.z;
        linePos[lv++] = b.x;
        linePos[lv++] = b.y;
        linePos[lv++] = b.z;
      }

      for (let i = 0; i < beadsPerEdge; i++) {
        const t = (i + 0.5) / beadsPerEdge;
        const pt = curve.getPoint(t);
        beadPos[bv * 3] = pt.x;
        beadPos[bv * 3 + 1] = pt.y;
        beadPos[bv * 3 + 2] = pt.z;
        beadProg[bv] = t;
        beadBlue[bv] = edge.isYou ? 1.0 : 0.0;
        beadHighlight[bv] = 0.0;
        bv++;
      }
    });

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));

    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute("position", new THREE.BufferAttribute(beadPos, 3));
    bGeo.setAttribute("aProgress", new THREE.BufferAttribute(beadProg, 1));
    bGeo.setAttribute("aIsBlue", new THREE.BufferAttribute(beadBlue, 1));
    bGeo.setAttribute("aHighlight", new THREE.BufferAttribute(beadHighlight, 1));

    return { lineGeo: lGeo, beadGeo: bGeo };
  }, [edges]);

  useEffect(() => {
    const attr = beadGeo.getAttribute("aHighlight") as THREE.BufferAttribute;
    const beadsPerEdge = 26;
    let idx = 0;
    for (const edge of edges) {
      const lit =
        focusedId !== null &&
        (edge.a.id === focusedId || edge.b.id === focusedId);
      const val = lit ? 1.0 : 0.0;
      for (let i = 0; i < beadsPerEdge; i++) {
        attr.array[idx++] = val;
      }
    }
    attr.needsUpdate = true;
  }, [beadGeo, edges, focusedId]);

  useEffect(() => {
    return () => {
      lineGeo.dispose();
      beadGeo.dispose();
    };
  }, [beadGeo, lineGeo]);

  const beadUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: 1 },
      uPrimaryColor: { value: new THREE.Color("#428BFF") },
      uAccentColor: { value: new THREE.Color("#A8D8FF") },
    }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const vis = visibilityRef.current;

    if (beadedMatRef.current) {
      beadedMatRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      beadedMatRef.current.uniforms.uOpacity.value = vis;
      beadedMatRef.current.uniforms.uPixelRatio.value = Math.min(
        state.gl.getPixelRatio(),
        2
      );
      beadedMatRef.current.uniforms.uPrimaryColor.value.lerp(
        targetPrimary,
        1 - Math.exp(-dt * 6)
      );
      beadedMatRef.current.uniforms.uAccentColor.value.lerp(
        targetAccent,
        1 - Math.exp(-dt * 6)
      );
    }
    if (lineMatRef.current) {
      lineMatRef.current.opacity = vis * 0.16;
    }
  });

  const focusedDef = useMemo(
    () => KERAGO_NODES.find((n) => n.id === focusedId) ?? null,
    [focusedId]
  );

  return (
    <group>
      {/* Myelinated axon filaments */}
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial ref={lineMatRef} color={theme.accent} transparent opacity={0.16} />
      </lineSegments>

      {/* Synaptic action-potential light beads firing along axons */}
      <points geometry={beadGeo}>
        <shaderMaterial
          ref={beadedMatRef}
          vertexShader={beadedVertexShader}
          fragmentShader={beadedFragmentShader}
          uniforms={beadUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {KERAGO_NODES.map((node) => {
        const isActive = activeNode === node.id;
        const isHovered = hoveredNode === node.id;
        const isConnected =
          focusedDef !== null &&
          node.id !== "you" &&
          focusedDef.wiredTo.includes(node.id);

        return (
          <NeuronNodeVisual
            key={node.id}
            node={node}
            theme={theme}
            isActive={isActive}
            isHovered={isHovered}
            isConnected={isConnected}
            showLabels={showLabels}
            visibilityRef={visibilityRef}
            onHover={(h) => onHoverNode(h ? node.id : null)}
            onSelect={() => {
              if (node.id === "you") {
                onSelectNode("contact");
              } else {
                onSelectNode(node.id);
              }
            }}
          />
        );
      })}
    </group>
  );
}
