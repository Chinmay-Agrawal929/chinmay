export interface BrainCloudData {
  positions: Float32Array;
  /** x: hemisphere (-1 left, +1 right), y: tractPulsePhase [0..1], z: corticalRidge [0..1] */
  brainMeta: Float32Array;
  universePositions: Float32Array;
  orbPositions: Float32Array;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates an anatomically inspired 3D human brain point cloud with
 * dual cerebral hemispheres, longitudinal fissure, temporal lobes,
 * cerebellum, brainstem, gyri/sulci cortical ridges, and internal neural tracts.
 */
export function generateBrainAndUniverseCloud(count: number): BrainCloudData {
  const positions = new Float32Array(count * 3);
  const brainMeta = new Float32Array(count * 3);
  const universePositions = new Float32Array(count * 3);
  const orbPositions = new Float32Array(count * 3);
  const rand = seededRandom(929700);

  // Allocation:
  // 72% cerebral cortex (dual hemispheres with gyri/sulci folding)
  // 14% internal neural fiber tracts (corpus callosum + thalamocortical arcs)
  // 10% cerebellum (posterior-inferior striated lobes)
  // 4% brainstem
  const cortexEnd = Math.floor(count * 0.72);
  const tractsEnd = Math.floor(count * 0.86);
  const cerebellumEnd = Math.floor(count * 0.96);

  for (let i = 0; i < count; i++) {
    let bx = 0;
    let by = 0;
    let bz = 0;
    let hemisphere = 0;
    let pulsePhase = rand();
    let ridgeIntensity = 0.5;

    if (i < cortexEnd) {
      // Cerebral hemispheres
      const side = i % 2 === 0 ? -1 : 1;
      hemisphere = side;

      // Sample unit sphere uniformly, reject near median fissure
      let ux = 0;
      let uy = 0;
      let uz = 0;
      for (let tries = 0; tries < 6; tries++) {
        const theta = rand() * Math.PI * 2;
        const cosPhi = rand() * 2 - 1;
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
        ux = sinPhi * Math.cos(theta);
        uy = cosPhi;
        uz = sinPhi * Math.sin(theta);
        // Push outward from the median plane so each hemisphere is distinct
        if (Math.abs(ux) > 0.08) break;
      }

      // Flatten medial wall (facing x=0) and sculpt lobe proportions
      const absX = Math.abs(ux);
      const medialFlatten = absX < 0.2 ? 0.45 : 1.0;

      // Base brain ellipsoid: wider front-to-back (Z), moderate width (X), rounded top (Y)
      let x = side * (0.085 + absX * 0.92 * medialFlatten);
      let y = uy * 0.86;
      const z = uz * 1.18;

      // Frontal lobe taper (anterior z > 0) and occipital curve (posterior z < 0)
      if (z > 0.25) {
        x *= 1.0 - 0.14 * ((z - 0.25) / 0.95);
        y *= 0.94;
      }
      // Temporal lobe lateral-inferior bulge
      const temporalWeight =
        Math.exp(-Math.pow((z - 0.08) / 0.55, 2)) *
        Math.exp(-Math.pow((y + 0.32) / 0.34, 2));
      x += side * 0.22 * temporalWeight;
      y -= 0.08 * temporalWeight;

      // Flatten inferior base slightly above cerebellum
      if (y < -0.36) {
        y = -0.36 + (y + 0.36) * 0.42;
      }

      // Gyri & sulci cortical folds via multi-frequency 3D ridged interference
      const f1 = Math.sin(x * 11.5 + Math.cos(z * 7.2) * 1.4);
      const f2 = Math.cos(y * 12.2 + Math.sin(x * 8.4) * 1.3);
      const f3 = Math.sin(z * 10.6 - Math.cos(y * 9.1) * 1.2);
      const fold = (f1 * 0.42 + f2 * 0.35 + f3 * 0.23);
      const ridge = 1.0 - Math.abs(fold); // sharp gyri crests
      ridgeIntensity = Math.pow(Math.max(0, ridge), 1.45);

      // Shell thickness concentrated near outer cortex surface
      const shellDepth = 0.88 + Math.pow(rand(), 0.38) * 0.12 + ridgeIntensity * 0.075;
      bx = x * shellDepth;
      by = y * shellDepth + 0.08;
      bz = z * shellDepth;

      // Traveling wave phase along anterior-posterior axis + cortical fold
      pulsePhase = ((bz + 1.3) / 2.6 + ridgeIntensity * 0.25) % 1;
    } else if (i < tractsEnd) {
      // Internal neural tracts & corpus callosum arches
      const tractIdx = i % 16;
      const t = rand();
      const side = tractIdx % 2 === 0 ? -1 : 1;
      hemisphere = side;

      if (tractIdx < 6) {
        // Corpus callosum bridge connecting left and right hemispheres
        const angle = (t - 0.5) * Math.PI * 0.95;
        bx = Math.sin(angle) * 0.62 + (rand() - 0.5) * 0.08;
        by = Math.cos(angle) * 0.28 + 0.05 + (rand() - 0.5) * 0.07;
        bz = (tractIdx - 2.5) * 0.18 + (rand() - 0.5) * 0.12;
      } else {
        // Curved thalamocortical radiating pathways
        const phi = ((tractIdx - 6) / 10) * Math.PI * 1.3 - Math.PI * 0.65;
        const arc = t * Math.PI * 0.72;
        bx = side * (0.09 + Math.sin(arc) * 0.72) + (rand() - 0.5) * 0.05;
        by = -0.35 + Math.sin(arc * 0.9 + 0.3) * 0.95 + (rand() - 0.5) * 0.05;
        bz = Math.sin(phi) * 0.85 * Math.sin(arc) + (rand() - 0.5) * 0.06;
      }
      ridgeIntensity = 0.95;
      pulsePhase = t;
    } else if (i < cerebellumEnd) {
      // Cerebellum tucked posteriorly & inferiorly with horizontal folia bands
      const side = i % 2 === 0 ? -1 : 1;
      hemisphere = side;
      const theta = rand() * Math.PI * 2;
      const cosPhi = rand() * 2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const r = 0.78 + rand() * 0.22;

      const cx = side * (0.1 + Math.abs(sinPhi * Math.cos(theta)) * 0.54 * r);
      const cy = -0.52 + cosPhi * 0.28 * r;
      const cz = -0.64 + sinPhi * Math.sin(theta) * 0.34 * r;

      // Fine horizontal folia grooves
      const folia = 0.5 + 0.5 * Math.sin(cy * 52.0);
      bx = cx + side * folia * 0.025;
      by = cy;
      bz = cz + folia * 0.025;
      ridgeIntensity = 0.4 + 0.6 * folia;
      pulsePhase = (cy + 0.9) * 1.2;
    } else {
      // Brainstem descending subtly
      const t = rand();
      const angle = rand() * Math.PI * 2;
      const radius = (0.14 - t * 0.04) * (0.7 + rand() * 0.3);
      bx = Math.cos(angle) * radius;
      by = -0.45 - t * 0.68;
      bz = -0.22 - t * 0.14 + Math.sin(angle) * radius;
      hemisphere = 0;
      ridgeIntensity = 0.7;
      pulsePhase = 1.0 - t;
    }

    // Rotate brain slightly (-24 deg around Y) so the classic 3/4 silhouette & longitudinal fissure both read clearly
    const yaw = -0.42;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const rx = bx * cosY - bz * sinY;
    const rz = bx * sinY + bz * cosY;

    positions[i * 3] = rx * 1.22;
    positions[i * 3 + 1] = by * 1.22;
    positions[i * 3 + 2] = rz * 1.22;

    brainMeta[i * 3] = hemisphere;
    brainMeta[i * 3 + 1] = pulsePhase;
    brainMeta[i * 3 + 2] = ridgeIntensity;

    // Dispersed 3D universe starfield positions for the Constellation stage
    const uTheta = rand() * Math.PI * 2;
    const uPhi = Math.acos(2 * rand() - 1);
    const uRadius = 3.2 + Math.pow(rand(), 0.65) * 10.5;
    universePositions[i * 3] = uRadius * Math.sin(uPhi) * Math.cos(uTheta);
    universePositions[i * 3 + 1] = uRadius * Math.cos(uPhi) * 0.72;
    universePositions[i * 3 + 2] = uRadius * Math.sin(uPhi) * Math.sin(uTheta) - 1.5;

    // Kerago Landing Swirling Orb (Screenshot 3): dense glowing core + spherical halo
    const oTheta = rand() * Math.PI * 2;
    const oPhi = Math.acos(2 * rand() - 1);
    const oRadius = 0.08 + Math.pow(rand(), 1.35) * 1.38;
    orbPositions[i * 3] = oRadius * Math.sin(oPhi) * Math.cos(oTheta);
    orbPositions[i * 3 + 1] = oRadius * Math.cos(oPhi) + 0.52;
    orbPositions[i * 3 + 2] = oRadius * Math.sin(oPhi) * Math.sin(oTheta);
  }

  return { positions, brainMeta, universePositions, orbPositions };
}
