// ============================================
// GLSL ES 3.0 twin of noise.js — the game's "PL" noise (pcg3d hash,
// [-1,1]^3 gradients). uint maths wraps mod 2^32 exactly like Math.imul.
//
// The seed is a global, not a uniform, so each shader can set its own
// (the planet uses the planet seed, a moon uses 7 + style*13, the aurora 11,
// the rings seed + 77 — all as in the game). Set gSeed at the top of main().
// ============================================

export const noiseGLSL = /* glsl */ `
uint gSeed;

uvec3 pcg3(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}

vec3 grd(ivec3 i, uint salt) {
  uvec3 h = pcg3(uvec3(i) + uvec3(gSeed * 7919u + salt * 131u, gSeed * 104729u + salt * 71u, gSeed * 1299709u + salt * 37u));
  return vec3(h >> 16u) / 32767.5 - 1.0;
}

float gn(vec3 x, uint salt) {
  vec3 i = floor(x);
  vec3 f = x - i;
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  ivec3 ii = ivec3(i);
  float n000 = dot(grd(ii, salt), f);
  float n100 = dot(grd(ii + ivec3(1, 0, 0), salt), f - vec3(1, 0, 0));
  float n010 = dot(grd(ii + ivec3(0, 1, 0), salt), f - vec3(0, 1, 0));
  float n110 = dot(grd(ii + ivec3(1, 1, 0), salt), f - vec3(1, 1, 0));
  float n001 = dot(grd(ii + ivec3(0, 0, 1), salt), f - vec3(0, 0, 1));
  float n101 = dot(grd(ii + ivec3(1, 0, 1), salt), f - vec3(1, 0, 1));
  float n011 = dot(grd(ii + ivec3(0, 1, 1), salt), f - vec3(0, 1, 1));
  float n111 = dot(grd(ii + ivec3(1, 1, 1), salt), f - vec3(1, 1, 1));
  return mix(mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
             mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y), u.z);
}

float fbm(vec3 p, int n, uint salt) {
  float s = 0.0, a = 1.0, fr = 1.0;
  for (int k = 0; k < 8; k++) {
    if (k >= n) break;
    s += a * gn(p * fr, salt + uint(k) * 17u);
    fr *= 2.03; a *= 0.5;
  }
  return s;
}

float ridged(vec3 p, int n, uint salt) {
  float s = 0.0, a = 0.5, fr = 1.0, w = 1.0;
  for (int k = 0; k < 8; k++) {
    if (k >= n) break;
    float v = clamp(1.0 - abs(gn(p * fr, salt + uint(k) * 17u)) * 3.2, 0.0, 1.0);
    v *= v; s += v * a * w;
    w = clamp(v * 1.5 + 0.25, 0.0, 1.0);
    fr *= 2.07; a *= 0.5;
  }
  return s;
}

float probit(float p) {
  p = clamp(p, 0.0005, 0.9995);
  return 4.91 * (pow(p, 0.14) - pow(1.0 - p, 0.14));
}

// Hue rotation about the grey axis, as the game's "XX" snippet (Hue 0..1 = 0..360°)
vec3 hueShift(vec3 c, float hue) {
  float ha = hue * 6.28318; float hc = cos(ha); float hs = sin(ha);
  vec3 hk = vec3(0.57735);
  return clamp(c * hc + cross(hk, c) * hs + hk * dot(hk, c) * (1.0 - hc), 0.0, 1.0);
}
`
