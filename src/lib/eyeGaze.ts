import type { EyeSocketMeta } from "./portraitToParticles";

export interface SpringState2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface GazeRigState {
  left: SpringState2D;
  right: SpringState2D;
  headRotX: number;
  headRotY: number;
  headVelX: number;
  headVelY: number;
  blink: number;
  nextBlinkAt: number;
  blinkPhase: number;
}

export function createGazeRigState(): GazeRigState {
  return {
    left: { x: 0, y: 0, vx: 0, vy: 0 },
    right: { x: 0, y: 0, vx: 0, vy: 0 },
    headRotX: 0,
    headRotY: 0,
    headVelX: 0,
    headVelY: 0,
    blink: 0,
    nextBlinkAt: 3.8,
    blinkPhase: 0,
  };
}

function stepSpring(
  state: SpringState2D,
  targetX: number,
  targetY: number,
  dt: number,
  stiffness = 145,
  damping = 21
): void {
  const ax = (targetX - state.x) * stiffness - state.vx * damping;
  const ay = (targetY - state.y) * stiffness - state.vy * damping;
  state.vx += ax * dt;
  state.vy += ay * dt;
  state.x += state.vx * dt;
  state.y += state.vy * dt;
}

function clampToEllipticalSocket(
  dx: number,
  dy: number,
  maxRx: number,
  maxRy: number
): [number, number] {
  const norm = Math.hypot(dx / maxRx, dy / maxRy);
  if (norm <= 1.0) return [dx, dy];
  return [dx / norm, dy / norm];
}

/**
 * Computes independent 3D binocular gaze offsets for Left & Right pupils
 * from normalized face-space cursor coordinates, including natural convergence
 * when the cursor is near the face and neutral return when the cursor leaves.
 */
export function updateGazeRig(
  rig: GazeRigState,
  params: {
    pointerActive: boolean;
    /** Normalized viewport pointer [-1..1] */
    pointerX: number;
    pointerY: number;
    leftEye: EyeSocketMeta;
    rightEye: EyeSocketMeta;
    elapsedTime: number;
    delta: number;
    reducedMotion: boolean;
  }
): void {
  const dt = Math.min(params.delta, 0.04);

  let targetLeftX = 0;
  let targetLeftY = 0;
  let targetRightX = 0;
  let targetRightY = 0;
  let targetHeadYaw = 0;
  let targetHeadPitch = 0;

  if (params.pointerActive) {
    // Convert viewport pointer [-1..1] into virtual 3D cursor coordinates in front of the face plane
    const cursorWorldX = params.pointerX * 2.15;
    const cursorWorldY = params.pointerY * 1.55 + 0.38;
    // Closer Z creates subtle natural binocular vergence toward the face center
    const distFromCenter = Math.hypot(params.pointerX, params.pointerY);
    const cursorWorldZ = 1.65 + distFromCenter * 0.65;

    // Independent 3D gaze vectors from each eye socket center to the 3D cursor target
    const lCenter = params.leftEye.center;
    const rCenter = params.rightEye.center;

    const lVecX = cursorWorldX - lCenter[0];
    const lVecY = cursorWorldY - lCenter[1];
    const lVecZ = Math.max(0.45, cursorWorldZ - lCenter[2]);

    const rVecX = cursorWorldX - rCenter[0];
    const rVecY = cursorWorldY - rCenter[1];
    const rVecZ = Math.max(0.45, cursorWorldZ - rCenter[2]);

    // Calculate gaze yaw & pitch angles for each eye separately
    const lYaw = Math.atan2(lVecX, lVecZ);
    const lPitch = Math.atan2(lVecY, Math.hypot(lVecX, lVecZ));

    const rYaw = Math.atan2(rVecX, rVecZ);
    const rPitch = Math.atan2(rVecY, Math.hypot(rVecX, rVecZ));

    // Max pupil travel inside the calibrated eye sockets
    const maxHoriz = params.leftEye.rx * 0.42; // ~0.063 world units
    const maxVert = params.leftEye.ry * 0.48; // ~0.027 world units

    // Map gaze angle (~0.85 rad full range) to world-space pupil translation
    const rawLX = Math.tanh(lYaw * 1.45) * maxHoriz;
    const rawLY = Math.tanh(lPitch * 1.55) * maxVert;
    const rawRX = Math.tanh(rYaw * 1.45) * maxHoriz;
    const rawRY = Math.tanh(rPitch * 1.55) * maxVert;

    [targetLeftX, targetLeftY] = clampToEllipticalSocket(rawLX, rawLY, maxHoriz, maxVert);
    [targetRightX, targetRightY] = clampToEllipticalSocket(rawRX, rawRY, maxHoriz, maxVert);

    // Subtle independent head turn toward cursor (~5-7 deg max, secondary to eye tracking)
    targetHeadYaw = THREE_CLAMP(params.pointerX * 0.11, -0.12, 0.12);
    targetHeadPitch = THREE_CLAMP(-params.pointerY * 0.075, -0.09, 0.09);
  }

  // Subtle natural micro-saccade when active (disabled in reduced motion)
  if (!params.reducedMotion && params.pointerActive) {
    const microX = Math.sin(params.elapsedTime * 3.7) * 0.0014;
    const microY = Math.cos(params.elapsedTime * 4.3) * 0.0009;
    targetLeftX += microX;
    targetRightX += microX;
    targetLeftY += microY;
    targetRightY += microY;
  }

  // Smooth spring physics for each pupil independently
  const stiffness = params.reducedMotion ? 90 : 165;
  const damping = params.reducedMotion ? 22 : 21;
  stepSpring(rig.left, targetLeftX, targetLeftY, dt, stiffness, damping);
  stepSpring(rig.right, targetRightX, targetRightY, dt, stiffness, damping);

  // Smooth head spring (slower inertia than eyes — just like real human gaze shifts!)
  const headAccY = (targetHeadYaw - rig.headRotY) * 42 - rig.headVelY * 12;
  const headAccX = (targetHeadPitch - rig.headRotX) * 42 - rig.headVelX * 12;
  rig.headVelY += headAccY * dt;
  rig.headVelX += headAccX * dt;
  rig.headRotY += rig.headVelY * dt;
  rig.headRotX += rig.headVelX * dt;

  // Periodic natural blink (~every 4.5-6.5 seconds)
  if (!params.reducedMotion) {
    if (params.elapsedTime >= rig.nextBlinkAt && rig.blinkPhase === 0) {
      rig.blinkPhase = 0.001;
    }
    if (rig.blinkPhase > 0) {
      rig.blinkPhase += dt * 5.8; // ~170ms blink cycle
      if (rig.blinkPhase >= 1) {
        rig.blinkPhase = 0;
        rig.blink = 0;
        rig.nextBlinkAt =
          params.elapsedTime + 4.2 + ((Math.sin(params.elapsedTime * 13.7) + 1) * 1.4);
      } else {
        rig.blink = Math.sin(rig.blinkPhase * Math.PI);
      }
    }
  } else {
    rig.blink = 0;
  }
}

function THREE_CLAMP(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
