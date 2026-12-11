export interface EyeSocketMeta {
  center: [number, number, number];
  rx: number;
  ry: number;
  irisRadius: number;
}

export interface PortraitParticleData {
  count: number;
  leftEye: EyeSocketMeta;
  rightEye: EyeSocketMeta;
  positions: Float32Array;
  luminance: Float32Array;
  edges: Float32Array;
  /** 0 = face/body, 1 = left sclera, 2 = right sclera, 3 = left iris/pupil, 4 = right iris/pupil, 5 = eyelid rim */
  eyeRoles: Float32Array;
}

interface RawPortraitJson {
  count: number;
  leftEye: EyeSocketMeta;
  rightEye: EyeSocketMeta;
  positions: number[];
  luminance: number[];
  edges: number[];
  eyeRoles: number[];
}

export async function loadPortraitParticles(
  maxParticles: number
): Promise<PortraitParticleData> {
  const res = await fetch("/data/portrait-particles.json", { cache: "force-cache" });
  if (!res.ok) {
    throw new Error(`Failed to load portrait particle data (${res.status})`);
  }

  const raw = (await res.json()) as RawPortraitJson;
  const count = Math.min(maxParticles, raw.count);

  const positions = new Float32Array(count * 3);
  const luminance = new Float32Array(count);
  const edges = new Float32Array(count);
  const eyeRoles = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = raw.positions[i * 3];
    positions[i * 3 + 1] = raw.positions[i * 3 + 1];
    positions[i * 3 + 2] = raw.positions[i * 3 + 2];
    luminance[i] = raw.luminance[i];
    edges[i] = raw.edges[i];
    eyeRoles[i] = raw.eyeRoles[i] ?? 0;
  }

  return {
    count,
    leftEye: raw.leftEye,
    rightEye: raw.rightEye,
    positions,
    luminance,
    edges,
    eyeRoles,
  };
}
