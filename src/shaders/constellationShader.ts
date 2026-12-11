export const filamentVertexShader = /* glsl */ `
  attribute float aProgress;
  attribute float aHighlight;

  varying float vProgress;
  varying float vHighlight;

  void main() {
    vProgress = aProgress;
    vHighlight = aHighlight;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const filamentFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uPrimaryColor;
  uniform vec3 uAccentColor;

  varying float vProgress;
  varying float vHighlight;

  void main() {
    float speed = mix(0.28, 0.56, vHighlight);
    float travel = fract(vProgress - uTime * speed);
    float pulse = 1.0 - smoothstep(0.0, 0.16, abs(travel - 0.5));

    vec3 pureWhite = vec3(1.0, 1.0, 1.0);

    vec3 color = mix(uPrimaryColor * 0.68, uAccentColor, pulse * 0.8 + vHighlight * 0.4);
    color = mix(color, pureWhite, pulse * vHighlight * 0.72);

    float alpha = (0.14 + vHighlight * 0.36 + pulse * (0.28 + vHighlight * 0.4)) * uOpacity;
    gl_FragColor = vec4(color, alpha);
  }
`;

export const haloVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const haloFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uOpacity;
  uniform vec3 uColor;

  varying vec2 vUv;

  void main() {
    float d = length(vUv - vec2(0.5)) * 2.0;
    if (d > 1.0) discard;

    float ring = exp(-d * 3.8) + (1.0 - smoothstep(0.0, 0.25, abs(d - 0.55))) * 0.18 * uIntensity;
    float breathe = 0.88 + 0.12 * sin(uTime * 2.2);
    float alpha = clamp(ring * uIntensity * breathe * uOpacity, 0.0, 1.0);

    gl_FragColor = vec4(mix(uColor, vec3(1.0), exp(-d * 6.5) * 0.6), alpha);
  }
`;

export const auraVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const auraFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimaryColor;
  uniform vec3 uAccentColor;
  uniform float uStrength;

  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - vec2(0.5)) * 2.0;
    float d = length(p);
    if (d > 1.0) discard;

    float pulse = 0.92 + 0.08 * sin(uTime * 0.9);
    float glow = exp(-d * d * 3.4) * pulse * uStrength;
    vec3 col = mix(uPrimaryColor, uAccentColor, exp(-d * 2.5) * 0.5);
    gl_FragColor = vec4(col, glow * 0.16);
  }
`;
