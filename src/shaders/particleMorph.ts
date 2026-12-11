export const particleMorphVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntroReveal;
  uniform float uOrbToFace;   // 0 = swirling cosmic orb, 1 = particle portrait
  uniform float uMorph;       // 0 = portrait, 1 = 3D human brain
  uniform float uUniverseMix; // 0 = brain/portrait, 1 = deep-space starfield
  uniform float uPortraitGhost; // 0..1 brings portrait subtly back behind About node
  uniform float uPixelRatio;
  uniform float uPointScale;

  uniform vec2 uLeftGaze;
  uniform vec2 uRightGaze;
  uniform vec3 uLeftEyeCenter;
  uniform vec3 uRightEyeCenter;
  uniform vec3 uEyeSocketBounds;
  uniform float uBlink;

  uniform vec2 uPointerWorld;
  uniform float uPointerEnergy;

  attribute vec3 aOrbPos;
  attribute vec3 aTargetBrain;
  attribute vec3 aTargetUniverse;
  attribute float aLuminance;
  attribute float aEdge;
  attribute vec3 aBrainMeta;
  attribute float aEyeRole;
  attribute float aSeed;

  varying float vAlpha;
  varying float vLuminance;
  varying float vEdge;
  varying float vOrbToFace;
  varying float vMorph;
  varying float vUniverseMix;
  varying float vPortraitGhost;
  varying float vPulse;
  varying float vRidge;
  varying float vCursorGlow;

  vec3 curlDisplacement(vec3 p, float t, float seed) {
    float nx = sin(p.y * 2.1 + t * 1.4 + seed * 6.2831) * cos(p.z * 1.9 - t * 1.1);
    float ny = sin(p.z * 2.3 - t * 1.3 + seed * 4.12) * cos(p.x * 2.0 + t * 0.9);
    float nz = cos(p.x * 2.2 + t * 1.5 - seed * 5.31) * sin(p.y * 1.8 + t * 1.2);
    return vec3(nx, ny, nz);
  }

  float almondInside(vec2 p, vec2 center, vec2 radii) {
    vec2 d = (p - center) / radii;
    float pinch = max(0.20, 1.0 - 0.60 * d.x * d.x);
    return d.x * d.x + (d.y / pinch) * (d.y / pinch);
  }

  void main() {
    // 1) Gaze-aware eye socket deformation when portrait is active
    vec3 facePos = position;
    float faceActive = uOrbToFace * (1.0 - smoothstep(0.0, 0.30, uMorph));
    float ghostFace = uPortraitGhost;
    float eyeWeight = max(faceActive * (1.0 - uUniverseMix), ghostFace);
    float eyeVisibilityMod = 1.0;

    if (eyeWeight > 0.001 && aEyeRole > 0.5) {
      if (aEyeRole > 0.5 && aEyeRole < 1.5) {
        vec2 irisCenter = uLeftEyeCenter.xy + uLeftGaze;
        float distIris = length(facePos.xy - irisCenter);
        float mask = smoothstep(uEyeSocketBounds.z * 0.78, uEyeSocketBounds.z * 1.04, distIris);
        eyeVisibilityMod *= mix(1.0, mask, eyeWeight);
      } else if (aEyeRole > 1.5 && aEyeRole < 2.5) {
        vec2 irisCenter = uRightEyeCenter.xy + uRightGaze;
        float distIris = length(facePos.xy - irisCenter);
        float mask = smoothstep(uEyeSocketBounds.z * 0.78, uEyeSocketBounds.z * 1.04, distIris);
        eyeVisibilityMod *= mix(1.0, mask, eyeWeight);
      } else if (aEyeRole > 2.5 && aEyeRole < 3.5) {
        facePos.xy += uLeftGaze * eyeWeight;
        facePos.z += 0.008 * eyeWeight;
        float inside = almondInside(facePos.xy, uLeftEyeCenter.xy, uEyeSocketBounds.xy);
        eyeVisibilityMod *= mix(1.0, 1.0 - smoothstep(0.84, 1.02, inside), eyeWeight);
      } else if (aEyeRole > 3.5 && aEyeRole < 4.5) {
        facePos.xy += uRightGaze * eyeWeight;
        facePos.z += 0.008 * eyeWeight;
        float inside = almondInside(facePos.xy, uRightEyeCenter.xy, uEyeSocketBounds.xy);
        eyeVisibilityMod *= mix(1.0, 1.0 - smoothstep(0.84, 1.02, inside), eyeWeight);
      } else if (aEyeRole > 4.5) {
        float avgGazeY = (uLeftGaze.y + uRightGaze.y) * 0.5;
        float isLeft = facePos.x < 0.0 ? 1.0 : 0.0;
        float eyeCy = isLeft > 0.5 ? uLeftEyeCenter.y : uRightEyeCenter.y;
        float isUpper = facePos.y > eyeCy ? 1.0 : 0.0;
        facePos.y += avgGazeY * 0.30 * eyeWeight;
        facePos.y = mix(facePos.y, eyeCy - 0.006, isUpper * uBlink * eyeWeight);
      }

      if (aEyeRole < 4.5 && uBlink > 0.05) {
        float isLeft = facePos.x < 0.0 ? 1.0 : 0.0;
        float eyeCy = isLeft > 0.5 ? uLeftEyeCenter.y : uRightEyeCenter.y;
        float upperThreshold = mix(eyeCy + uEyeSocketBounds.y, eyeCy - 0.008, uBlink);
        if (facePos.y > upperThreshold) {
          eyeVisibilityMod *= (1.0 - uBlink * 0.92);
        }
      }
    }

    // 2) Swirling Cosmic Orb (Landing Stage) -> Living Portrait
    float orbStagger = aSeed * 0.28;
    float localOrbToFace = smoothstep(orbStagger, 0.72 + orbStagger, uOrbToFace);
    float orbSwirlArc = sin(localOrbToFace * 3.14159265);

    // Gentle living vortex motion inside the landing orb
    vec3 orbPos = aOrbPos;
    float orbSpin = uTime * (0.28 + aSeed * 0.18);
    float oc = cos(orbSpin);
    float os = sin(orbSpin);
    orbPos.xz = mat2(oc, -os, os, oc) * orbPos.xz;
    orbPos.y += sin(uTime * 0.9 + aSeed * 15.0) * 0.04;

    vec3 stage1Pos = mix(orbPos, facePos, localOrbToFace);
    stage1Pos += curlDisplacement(stage1Pos, uTime * 0.8, aSeed) * (orbSwirlArc * 0.38);

    // 3) Portrait -> Swirling Dissolution -> 3D Human Brain
    float stagger = aSeed * 0.32;
    float localMorph = smoothstep(stagger, 0.68 + stagger, uMorph);
    float dissolveArc = sin(localMorph * 3.14159265);

    float swirlAngle = dissolveArc * (1.2 + aSeed * 1.3) * (aBrainMeta.x >= 0.0 ? 1.0 : -1.0);
    float sA = sin(swirlAngle);
    float cA = cos(swirlAngle);

    vec3 basePos = mix(stage1Pos, aTargetBrain, localMorph);
    vec3 swirledPos = vec3(
      basePos.x * cA - basePos.z * sA,
      basePos.y,
      basePos.x * sA + basePos.z * cA
    );

    vec3 turb = curlDisplacement(basePos, uTime * 0.72, aSeed);
    vec3 morphedPos = swirledPos + turb * (dissolveArc * (0.68 + aSeed * 0.52));

    // Subtle organic breathing on face & brain (frozen on eye sockets)
    float eyeIdleFreeze = aEyeRole > 0.5 ? 0.0 : 1.0;
    float faceIdle = localOrbToFace * (1.0 - localMorph) * 0.010 * eyeIdleFreeze;
    float brainIdle = localMorph * (1.0 - uUniverseMix) * 0.020;
    morphedPos.x += sin(uTime * 1.15 + aSeed * 18.0 + position.y * 2.0) * (faceIdle + brainIdle);
    morphedPos.y += cos(uTime * 0.95 + aSeed * 14.0 + position.x * 2.0) * (faceIdle + brainIdle);
    morphedPos.z += sin(uTime * 1.35 + aSeed * 21.0) * (faceIdle * 1.2 + brainIdle);

    // 4) Brain -> Deep Space Constellation Starfield
    float uniStagger = aSeed * 0.28;
    float localUniverse = smoothstep(uniStagger, 0.72 + uniStagger, uUniverseMix);
    vec3 finalPos = mix(morphedPos, aTargetUniverse, localUniverse);

    if (localUniverse > 0.001) {
      float driftAngle = uTime * 0.022 * localUniverse;
      float dCos = cos(driftAngle);
      float dSin = sin(driftAngle);
      finalPos.xz = mat2(dCos, -dSin, dSin, dCos) * finalPos.xz;
    }

    // 5) Optional Portrait Ghost behind Chinmay Agrawal node (Kerago Image 12!)
    if (uPortraitGhost > 0.001) {
      vec3 ghostPos = facePos * 0.92 + vec3(-2.75, 1.2, 0.1);
      finalPos = mix(finalPos, ghostPos, uPortraitGhost);
    }

    // 6) Real 3D Magnetic Cursor Forcefield (preserves eye sockets 100% intact for accurate gaze!)
    float cursorGlow = 0.0;
    if (aEyeRole < 0.5 && uPointerEnergy > 0.01) {
      vec2 deltaP = finalPos.xy - uPointerWorld;
      float pDist = length(deltaP);
      float fieldRadius = mix(1.05, 1.55, localMorph);
      float force = (1.0 - smoothstep(0.0, fieldRadius, pDist)) * uPointerEnergy;
      vec2 dirP = pDist > 0.0001 ? deltaP / pDist : vec2(0.0);
      float dispScale = mix(0.24, 0.06, localOrbToFace * (1.0 - localMorph));
      finalPos.xy += dirP * force * dispScale;
      finalPos.z += force * (dispScale * 1.4);
      cursorGlow = force;
    }

    // Traveling synaptic pulse across brain
    float wavePos = fract(uTime * 0.36 - aBrainMeta.y);
    float pulseWave = (1.0 - smoothstep(0.0, 0.18, abs(wavePos - 0.5))) * localMorph * (1.0 - localUniverse * 0.75);

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Subtle living shimmer + periodic holographic scanwave across face & brain
    float faceShimmer = (1.0 - localMorph) * localOrbToFace * (0.045 * sin(uTime * 1.8 + position.y * 3.2 + position.x * 2.1));
    float scanY = sin(uTime * 0.68) * 1.45;
    float scanBand = (1.0 - smoothstep(0.0, 0.34, abs(finalPos.y - scanY))) * (1.0 - localUniverse) * 0.28;

    // Crisp pinpoint sizing for high-definition photographic clarity
    float orbSize = mix(1.2, 2.3, aSeed);
    float faceSize = mix(1.55, 2.75, aLuminance * 0.72 + aEdge * 0.28) + scanBand * 0.9;
    float brainSize = mix(1.4, 2.85, aBrainMeta.z) + pulseWave * 1.4 + scanBand * 0.8;
    float uniSize = mix(0.85, 1.9, aSeed);

    float computedSize = mix(orbSize, faceSize, localOrbToFace);
    computedSize = mix(computedSize, brainSize, localMorph);
    computedSize = mix(computedSize, uniSize, localUniverse * (1.0 - uPortraitGhost));
    computedSize *= uPixelRatio * uPointScale;

    gl_PointSize = clamp(computedSize * (4.6 / max(1.0, -mvPosition.z)), 1.0, 14.0);

    float orbAlpha = mix(0.28, 0.85, aSeed);
    float faceAlpha = clamp(mix(0.30, 1.0, aLuminance * 0.84 + aEdge * 0.44) + faceShimmer + scanBand * 0.35, 0.0, 1.0) * eyeVisibilityMod;
    float brainAlpha = clamp(mix(0.32, 0.96, aBrainMeta.z * 0.8 + 0.2) + pulseWave * 0.38 + scanBand * 0.3, 0.0, 1.0);
    float uniAlpha = mix(0.14, 0.50, aSeed);

    float alpha = mix(orbAlpha, faceAlpha, localOrbToFace);
    alpha = mix(alpha, brainAlpha, localMorph);
    alpha = mix(alpha, uniAlpha, localUniverse);
    alpha = mix(alpha, faceAlpha * 0.72, uPortraitGhost);
    alpha *= uIntroReveal;

    vAlpha = clamp(alpha, 0.0, 1.0);
    vLuminance = aLuminance;
    vEdge = aEdge;
    vOrbToFace = localOrbToFace;
    vMorph = localMorph;
    vUniverseMix = localUniverse;
    vPortraitGhost = uPortraitGhost;
    vPulse = pulseWave;
    vRidge = aBrainMeta.z;
    vCursorGlow = cursorGlow;
  }
`;

export const particleMorphFragmentShader = /* glsl */ `
  uniform vec3 uPrimaryColor;
  uniform vec3 uAccentColor;
  uniform float uSilverPortrait; // 1.0 in default Kerago silver-white mode

  varying float vAlpha;
  varying float vLuminance;
  varying float vEdge;
  varying float vOrbToFace;
  varying float vMorph;
  varying float vUniverseMix;
  varying float vPortraitGhost;
  varying float vPulse;
  varying float vRidge;
  varying float vCursorGlow;

  void main() {
    if (vAlpha < 0.01) discard;

    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = 1.0 - smoothstep(0.03, 0.46, d);
    float hotCenter = 1.0 - smoothstep(0.0, 0.22, d);

    vec3 pureWhite = vec3(1.0, 1.0, 1.0);
    vec3 silverMist = vec3(0.76, 0.82, 0.92);
    vec3 iceBlueBrain = vec3(0.68, 0.78, 1.0);

    // Landing Orb: luminous cosmic white-silver dust with subtle theme rim
    vec3 orbColor = mix(uAccentColor * 0.85, pureWhite, 0.55 + vEdge * 0.3);

    // Kerago Portrait (Image 7 & 12): delicate silver-white stars with subtle blue-slate rim
    vec3 portraitBase = mix(uPrimaryColor * 0.58, silverMist, uSilverPortrait * 0.78);
    vec3 faceColor = mix(portraitBase, mix(uAccentColor, pureWhite, 0.72), smoothstep(0.18, 0.72, vLuminance));
    faceColor = mix(faceColor, pureWhite, smoothstep(0.65, 0.94, vLuminance + vEdge * 0.14));

    // Kerago Brain (Image 9): shimmering ice-silver-blue cortex + white action potentials
    vec3 brainBase = mix(uPrimaryColor * 0.85, iceBlueBrain, 0.45);
    vec3 brainColor = mix(brainBase, mix(uAccentColor, pureWhite, 0.55), vRidge * 0.8);
    brainColor = mix(brainColor, pureWhite, clamp(vPulse * 1.1, 0.0, 0.95));

    vec3 universeColor = mix(uPrimaryColor * 0.7, uAccentColor, vEdge * 0.5 + 0.35);

    vec3 color = mix(orbColor, faceColor, vOrbToFace);
    color = mix(color, brainColor, vMorph);
    color = mix(color, universeColor, vUniverseMix);
    color = mix(color, faceColor, vPortraitGhost);
    color = mix(color, mix(uAccentColor, pureWhite, 0.6), clamp(vCursorGlow * 0.85, 0.0, 0.9));
    color = mix(color, pureWhite, hotCenter * (0.38 + vPulse * 0.42 + vCursorGlow * 0.25));

    gl_FragColor = vec4(color, core * clamp(vAlpha + vCursorGlow * 0.22, 0.0, 1.0));
  }
`;

export const godRaysVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const godRaysFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimaryColor;
  uniform vec3 uAccentColor;
  uniform float uStrength;

  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - vec2(0.5)) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float angle = atan(p.y, p.x);
    // Volumetric radial light streaks like Kerago's portrait and brain backdrop
    float rays =
      0.5 + 0.5 * sin(angle * 7.0 + uTime * 0.25) * 0.5 +
      0.3 * cos(angle * 13.0 - uTime * 0.18) +
      0.2 * sin(angle * 23.0 + uTime * 0.12);
    float radialFade = exp(-r * r * 3.1) * (1.0 - smoothstep(0.55, 1.0, r));
    float intensity = radialFade * (0.52 + 0.48 * rays) * uStrength;

    vec3 col = mix(uPrimaryColor * 0.55, mix(uAccentColor, vec3(1.0), 0.5), exp(-r * 2.2));
    gl_FragColor = vec4(col, intensity * 0.22);
  }
`;
