export const particleFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec3 uColor;
  uniform float uTension;

  varying float vTrailAlpha;
  varying float vDepth;
  varying float vIntensity;
  varying float vTrailIndex;

  void main() {
    vec2 uv = gl_PointCoord * 2.0 - 1.0;
    float radius = length(uv);
    if (radius > 1.0) {
      discard;
    }

    float glow = pow(1.0 - radius, 2.4);
    float core = smoothstep(0.3, 0.0, radius);
    float halo = smoothstep(1.0, 0.0, radius) * 0.6;

    float depthGlow = clamp(1.0 - vDepth * 0.0015, 0.25, 1.1);
    float intensity = mix(0.8, 1.4, vIntensity);
    float trailFade = vTrailAlpha * mix(0.45, 1.0, 1.0 - vTrailIndex);

    vec3 finalColor = uColor * (glow * depthGlow * intensity + halo * 0.35) + vec3(0.1, 0.18, 0.4) * core;
    float alpha = clamp(glow * intensity * trailFade, 0.0, 1.0);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;
