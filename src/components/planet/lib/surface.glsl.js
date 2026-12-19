// ============================================
// USim planet surface — GLSL port of the game's five terrain materials:
// M_Planet (terran), M_Planet_Gas, M_Planet_Desert, M_Planet_Ice,
// M_Planet_Lava. Same formulas, same order of colour rules, same constants.
//
// As in the game, height is evaluated twice: per vertex for the displacement
// (the game's WPO), and per pixel for colour and for the normal, which comes
// from screen derivatives of the displaced position (the game's
// cross(ddx(P), ddy(P))). That is why relief stays sharp at any zoom.
//
// Directions are converted to the game's Z-up space with toUE() before any
// noise is sampled, so latitude bands and volcano positions match.
// Left out on purpose: the simulation overlays (Scar, Terra, Life textures),
// which only exist while the game is running, and the dust storm, which the
// game's own colour pass multiplies by 0.
// The CPU twin for the OBJ export is terrain.js — keep the two in step.
// ============================================

import { noiseGLSL } from './noise.glsl.js'
import { glslColors } from '../palette.js'

export const KIND = { terran: 0, gas: 1, desert: 2, ice: 3, lava: 4 }

export const surfaceGLSL = /* glsl */ `
${noiseGLSL}
${glslColors('terran')}
${glslColors('desert')}
${glslColors('ice')}
${glslColors('lava')}
${glslColors('gas')}

uniform int uKind;
uniform uint uSeed;
uniform float uSeedF;
uniform float uCScale;
uniform float uRelief;
uniform float uTime;
// Knobs, packed per kind (see params.js):
// terran (Ocean, Mountains, Hills, Lakes) (Forest, Desert, Snow, -)
// gas    (Bands, Turbulence, Storms, Hue) (Contrast, Flow, -, -)
// desert (Dunes, Canyons, Craters, Highlands)
// ice    (Frozen sea, Cracks, Ice mountains, Rock)
// lava   (Lava sea, Cracks, Volcano count, Glow)
uniform vec4 uK0;
uniform vec4 uK1;

// smoothstep as HLSL/C++ evaluate it: reversed edges allowed, equal edges a step.
float sstep(float e0, float e1, float x) {
  if (e0 == e1) return x >= e0 ? 1.0 : 0.0;
  float t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

// three.js (Y up) -> game (Z up). A rotation, not a mirror.
vec3 toUE(vec3 d) { return d.zxy; }

// ---------------- terran ----------------
float terranH(vec3 d, out vec4 aux) {
  vec3 p = d * uCScale;
  float c = fbm(p, 5, 1u) / 0.235;
  float land = c - probit(uK0.x);
  aux = vec4(land, 0.0, 0.0, 0.0);
  if (land < 0.0) return land * 0.3; // every land term below is 0 here
  float lf = sstep(0.0, 0.4, land);
  float mm = fbm(p * 1.7, 3, 40u) / 0.225;
  float mMask = sstep(-0.35, 0.35, mm - probit(1.0 - uK0.y)) * step(0.001, uK0.y);
  float M = mMask * (0.3 + 0.85 * ridged(p * 2.2, 3, 80u)) * lf;
  float hm = fbm(p * 2.3, 2, 120u) / 0.22;
  float hMask = sstep(-0.3, 0.3, hm - probit(1.0 - uK0.z)) * step(0.001, uK0.z);
  float hl = hMask * clamp(0.5 + fbm(p * 5.0, 2, 160u) * 2.2, 0.0, 1.0) * lf * (1.0 - mMask);
  float eb = 1.0 - exp(-max(land, 0.0) * 1.2);
  float H = eb * 0.12 + M + hl * 0.22;
  float ln = fbm(p * 2.9, 3, 200u) / 0.225;
  float lk = sstep(-0.15, 0.15, ln - probit(1.0 - uK0.w)) * sstep(0.2, 0.55, land) * (1.0 - mMask) * step(0.001, uK0.w);
  H = mix(H, -0.08, lk);
  aux = vec4(land, M, hl, lk);
  return H;
}

void terranShade(vec3 d, float H, vec4 aux, out vec3 col, out float rough, out bool flatN) {
  float land = aux.x; float M = aux.y; float hl = aux.z; float lk = aux.w;
  float forest = uK1.x; float desert = uK1.y; float snow = uK1.z;
  float Hn = max(H, 0.0);
  vec3 p = d * uCScale;
  float dn = gn(p * 13.0, 300u);
  float T = (1.0 - abs(d.z)) + gn(p * 3.0, 320u) * 0.22 + dn * 0.05 - Hn * 0.3;
  rough = 0.9; flatN = false;
  if (H < 0.0) {
    flatN = true; rough = 0.3;
    if (land > 0.0) { col = C_terran_lake; }
    else { float dp = land + dn * 0.12; col = (dp < -1.3) ? C_terran_deep : ((dp < -0.6) ? C_terran_mid : ((dp < -0.15) ? C_terran_shal : C_terran_coast)); }
    if (T < snow * 0.75 && snow > 0.001) { col = C_terran_ice; rough = 0.6; }
    return;
  }
  float mo = fbm(p * 1.9, 3, 340u) / 0.225 + dn * 0.35;
  float dth = probit(desert); float fth = probit(1.0 - forest);
  col = (mo < dth + 0.5 && T > 0.4) ? C_terran_sav : C_terran_grass;
  if (T < snow + 0.1) col = C_terran_tun;
  if (hl > 0.3 + dn * 0.2) col = C_terran_hill;
  if (mo > fth && forest > 0.001) { col = (mo > fth + 0.9) ? C_terran_for2 : C_terran_for; if (T < snow + 0.22) col = C_terran_taiga; }
  if (mo < dth && T > 0.38 && desert > 0.001) { col = (dn > 0.05) ? C_terran_des2 : C_terran_des; }
  if (land < 0.09 + dn * 0.06 && lk < 0.02) col = C_terran_sand;
  if (M > 0.2 + dn * 0.12) col = C_terran_rock;
  if (M > 0.62 + dn * 0.12) col = C_terran_rock2;
  if (M > 0.8 + dn * 0.1) col = C_terran_snow;
  if (T < snow && snow > 0.001) { col = C_terran_snow; rough = 0.55; }
}

// ---------------- desert ----------------
float craters(vec3 p, float dens, uint salt) {
  vec3 c = floor(p);
  uvec3 h = pcg3(uvec3(ivec3(c)) + uvec3(salt * 13u + gSeed * 31u, salt * 7u + gSeed * 17u, salt * 3u + gSeed * 5u));
  vec3 r = vec3(h >> 16u) / 65535.0;
  if (r.z > dens) return 0.0;
  vec3 ctr = c + 0.5 + (r - 0.5) * 0.36;
  float rad = 0.16 + 0.2 * r.x;
  float tt = length(p - ctr) / rad;
  float bowl = (tt < 1.0) ? (tt * tt - 1.0) : 0.0;
  float rim = exp(-(tt - 1.0) * (tt - 1.0) * 18.0) * 0.35;
  return bowl * 0.7 + rim;
}

float desertH(vec3 d, out vec4 aux) {
  float dune = uK0.x; float canyon = uK0.y; float crater = uK0.z; float mesa = uK0.w;
  vec3 p = d * uCScale;
  float base = fbm(p, 4, 1u) / 0.235;
  float mm = fbm(p * 1.5, 3, 40u) / 0.225;
  float mMask = sstep(-0.3, 0.3, mm - probit(1.0 - mesa)) * step(0.001, mesa);
  float M = mMask * (0.45 + 0.6 * ridged(p * 2.0, 3, 80u));
  float cv = clamp(1.0 - abs(gn(p * 1.25, 120u) + 0.35 * gn(p * 3.1, 121u)) * 3.4, 0.0, 1.0);
  float w = canyon * 0.5;
  float cn = sstep(1.0 - w, 1.0 - w * 0.45, cv) * step(0.001, canyon);
  float cr = craters(p * 3.1, crater, 7u) * 0.9 + craters(p * 6.7, crater, 9u) * 0.4;
  float dm = fbm(p * 1.3, 2, 160u) / 0.22;
  float dMask = sstep(-0.3, 0.3, dm - probit(1.0 - dune)) * step(0.001, dune) * (1.0 - mMask) * (1.0 - cn);
  float du = dMask * (0.5 + 0.5 * sin(dot(p, vec3(9.0, 5.0, 7.0)) * 2.2 + gn(p * 2.0, 170u) * 5.0));
  float H = 0.35 + base * 0.07 + M * 0.75 + du * 0.05 + cr * 0.22 * (1.0 - cn);
  H = mix(H, 0.02, cn);
  aux = vec4(cn, M, dMask, cr);
  return H;
}

void desertShade(vec3 d, vec4 aux, out vec3 col) {
  vec3 p = d * uCScale;
  float dn = gn(p * 13.0, 300u);
  float v = fbm(p * 1.7, 3, 340u) / 0.225 + dn * 0.3;
  col = (v > 0.6) ? C_desert_light : ((v > -0.5) ? C_desert_sand : C_desert_sand2);
  if (v < -1.2) col = C_desert_dark;
  if (aux.z > 0.45 + dn * 0.2) col = (dn > 0.0) ? C_desert_dune : C_desert_dune2;
  if (aux.y > 0.3 + dn * 0.1) col = C_desert_rock;
  if (aux.y > 0.8 + dn * 0.1) col = C_desert_rock2;
  if (aux.w < -0.12) col = C_desert_dark;
  if (aux.w > 0.12) col = C_desert_rim;
  if (aux.x > 0.5) col = C_desert_cany; else if (aux.x > 0.1) col = C_desert_rock2;
}

// ---------------- ice ----------------
float iceH(vec3 d, out vec4 aux) {
  float sea = uK0.x; float crack = uK0.y; float mtn = uK0.z;
  vec3 p = d * uCScale;
  float c = fbm(p, 5, 1u) / 0.235;
  float land = c - probit(sea);
  float lf = sstep(0.0, 0.4, land);
  float mm = fbm(p * 1.7, 3, 40u) / 0.225;
  float mMask = sstep(-0.35, 0.35, mm - probit(1.0 - mtn)) * step(0.001, mtn);
  float M = mMask * (0.3 + 0.85 * ridged(p * 2.4, 3, 80u)) * lf;
  float cv = clamp(1.0 - abs(gn(p * 2.6, 120u) + 0.4 * gn(p * 6.3, 121u)) * 3.6, 0.0, 1.0);
  float w = crack * 0.5;
  float ck = sstep(1.0 - w, 1.0 - w * 0.4, cv) * step(0.001, crack) * (1.0 - mMask);
  float drift = clamp(fbm(p * 4.0, 2, 160u) * 1.5 + 0.5, 0.0, 1.0);
  float H = (land > 0.0) ? ((1.0 - exp(-land * 1.2)) * 0.16 + M + drift * 0.05 * lf) : (0.012 * drift);
  H = mix(H, -0.03, ck);
  aux = vec4(land, M, ck, mMask);
  return H;
}

void iceShade(vec3 d, vec4 aux, out vec3 col, out float rough) {
  float rockPct = uK0.w;
  float land = aux.x; float M = aux.y; float ck = aux.z;
  vec3 p = d * uCScale;
  float dn = gn(p * 13.0, 300u);
  float rk = fbm(p * 2.1, 3, 340u) / 0.225 + dn * 0.3;
  bool isRock = (rockPct > 0.001) && (rk > probit(1.0 - rockPct));
  if (land <= 0.0) {
    float dp = land + dn * 0.15;
    col = (dp < -1.2) ? C_ice_s3 : ((dp < -0.5) ? C_ice_s2 : C_ice_s1); rough = 0.25;
  } else {
    col = (land < 0.25 + dn * 0.1) ? C_ice_sheet : C_ice_snow; rough = 0.7;
    float gv = fbm(p * 2.6, 2, 360u) / 0.22;
    if (gv > 0.9 && M < 0.2) { col = C_ice_glac; rough = 0.3; }
    if (isRock && land > 0.15) { col = C_ice_rock; rough = 0.9; }
    if (M > 0.25 + dn * 0.1) { col = isRock ? C_ice_rock2 : C_ice_shade; rough = 0.8; }
    if (M > 0.7 + dn * 0.1) { col = C_ice_snow; }
  }
  if (ck > 0.5) { col = C_ice_ck; rough = 0.12; } else if (ck > 0.12) { col = C_ice_ck2; rough = 0.2; }
}

// ---------------- lava ----------------
// vi = (footprint mask, normalised distance from the vent, lava-stream mask)
float volcano(vec3 d, out vec3 vi) {
  vi = vec3(0.0, 9.0, 0.0); float h = 0.0;
  int n = int(uK0.z + 0.5); if (n < 1) return 0.0;
  float tl = radians(mod(uSeedF * 33.3, 360.0)); float ct = cos(tl); float st = sin(tl);
  for (int i = 0; i < 6; i++) {
    if (i >= n) break;
    float fi = float(i);
    float z = 1.0 - (2.0 * fi + 1.0) / float(n);
    float r = sqrt(clamp(1.0 - z * z, 0.0, 1.0));
    float ph = radians(mod(fi * 137.508 + uSeedF * 77.7, 360.0));
    vec3 v = vec3(r * cos(ph), r * sin(ph), z);
    v = vec3(v.x, v.y * ct - v.z * st, v.y * st + v.z * ct);
    float s = 0.8 + 0.4 * fract(fi * 0.618 + 0.3);
    float tt = length(d - v) / (0.17 * s);
    if (tt < 1.0) {
      vec3 w = normalize(d - v * dot(d, v) + vec3(1e-5, 2e-5, 3e-5));
      float tr = 0.32; float rimH = 0.135 * s; float hh;
      if (tt > tr) {
        float u = (tt - tr) / (1.0 - tr); float gul = gn(w * 3.2 + fi * 7.3, 61u);
        hh = rimH * (0.7 * (1.0 - u) * (1.0 - u) + 0.3 * (1.0 - u)) * (1.0 + 0.3 * gul * sin(u * 3.14159));
      } else {
        hh = rimH * (1.0 - 0.5 * sstep(tr, tr * 0.5, tt));
      }
      float sn = gn(w * 1.3 + vec3(fi * 5.1, tt * 0.6, 0.0), 63u);
      float sn2 = gn(w * 1.7 + vec3(fi * 9.3, tt * 0.5, 3.0), 64u);
      float strm = max(sstep(0.07, 0.02, abs(sn)), sstep(0.05, 0.015, abs(sn2)) * step(0.0, sn)) * sstep(0.98, 0.5, tt) * step(tr * 0.95, tt);
      h = hh; vi = vec3(sstep(1.0, 0.8, tt), tt, strm);
    }
  }
  return h;
}

// Returns the displacement itself (relief already applied), like the game's PT.height.
float lavaD(vec3 d, out vec4 aux, out vec3 vi) {
  float sea = uK0.x; float crack = uK0.y;
  vec3 p = d * uCScale;
  float c = fbm(p, 5, 1u) / 0.235;
  float land = c - probit(sea);
  float lf = sstep(0.0, 0.35, land);
  float vh = volcano(d, vi);
  float rgh = ridged(p * 3.0, 3, 80u);
  float cv = clamp(1.0 - abs(gn(p * 2.2, 120u) + 0.4 * gn(p * 5.5, 121u)) * 3.6, 0.0, 1.0);
  float w = crack * 0.5;
  float ck = sstep(1.0 - w, 1.0 - w * 0.4, cv) * step(0.001, crack) * lf * (1.0 - vi.x);
  float H = (land > 0.0) ? ((1.0 - exp(-land * 1.3)) * 0.22 + rgh * 0.3 * lf) : 0.0;
  H = mix(H, 0.0, ck * 0.9);
  aux = vec4(land, H, ck, vh);
  return mix(H * uRelief, 0.012 + vh, vi.x);
}

void lavaShade(vec3 d, vec4 aux, vec3 vi, out vec3 col, out float rough, out vec3 em, out bool flatN) {
  float glow = uK0.w;
  vec3 p = d * uCScale;
  float dn = gn(p * 13.0, 300u);
  float land = aux.x; float H = aux.y; float ck = aux.z; float vh = aux.w; float vm = vi.x; float vt = vi.y;
  float g = glow * (0.85 + 0.15 * sin(uTime * 1.3 + dn * 7.0));
  em = vec3(0.0); flatN = false;
  if (land <= 0.0 && vm < 0.35) {
    float fl = fbm(p * 2.4 + vec3(0.0, 0.0, uTime * 0.02), 3, 300u) / 0.225 + dn * 0.25 + sstep(-0.35, 0.0, land) * 0.6;
    if (fl > 0.9) { col = C_lava_h1; em = C_lava_h1 * 4.0 * g; }
    else if (fl > 0.0) { col = C_lava_h2; em = C_lava_h2 * 3.2 * g; }
    else if (fl > -0.9) { col = C_lava_h3; em = C_lava_h3 * 2.2 * g; }
    else { col = C_lava_h4; em = C_lava_h3 * 0.25 * g; }
    rough = 0.4; flatN = true;
    return;
  }
  col = (H < 0.12 + dn * 0.03) ? C_lava_k1 : ((H < 0.3 + dn * 0.05) ? C_lava_k2 : ((H < 0.6) ? C_lava_k3 : C_lava_k4));
  rough = 0.95;
  if (land < 0.14 + dn * 0.05 && vm < 0.35) { col = C_lava_shore; em = C_lava_h3 * 0.5 * g; }
  if (ck > 0.5) { col = C_lava_ck; em = C_lava_ck * 3.0 * g; } else if (ck > 0.12) { col = C_lava_ck2; em = C_lava_ck2 * 1.5 * g; }
  if (vm >= 0.35) {
    float hn = vh / 0.135;
    col = (hn < 0.22 + dn * 0.05) ? C_lava_k2 : ((hn < 0.55 + dn * 0.06) ? C_lava_k3 : C_lava_k4); em = vec3(0.0);
    if (vi.z > 0.55) { col = C_lava_ck; em = C_lava_ck * 3.0 * g; } else if (vi.z > 0.2) { col = C_lava_ck2; em = C_lava_ck2 * 1.5 * g; }
    if (vt < 0.19) { col = C_lava_cal; em = C_lava_cal * 4.5 * g; }
    else if (vt < 0.285) { col = C_lava_cal2; em = C_lava_cal2 * 1.8 * g; }
    else if (vt < 0.36) { col = C_lava_rimDark; em = vec3(0.0); }
  }
}

// ---------------- gas giant ----------------
vec3 gasShade(vec3 d) {
  float bands = uK0.x; float turb = uK0.y; float storm = uK0.z; float hue = uK0.w;
  float contrast = uK1.x; float flow = uK1.y;
  float lat = d.z; float y = lat * bands * 0.5;
  float sh = cos(y * 3.14159);
  float ph = fract(uTime * flow * 0.02); float ph2 = fract(ph + 0.5);
  float a0 = sh * (ph - 0.5) * 1.4; float a1 = sh * (ph2 - 0.5) * 1.4;
  vec3 q0 = vec3(d.x * cos(a0) - d.y * sin(a0), d.x * sin(a0) + d.y * cos(a0), d.z);
  vec3 q1 = vec3(d.x * cos(a1) - d.y * sin(a1), d.x * sin(a1) + d.y * cos(a1), d.z);
  vec3 sc = vec3(2.2, 2.2, 5.0); vec3 sf = vec3(5.0, 5.0, 26.0);
  float bl = abs(2.0 * ph - 1.0);
  float w = mix(fbm(q0 * sc, 3, 10u), fbm(q1 * sc, 3, 10u), bl) / 0.225;
  float fine = mix(gn(q0 * sf, 50u), gn(q1 * sf, 50u), bl);
  float v = y + w * turb * 0.55;
  float b = sin(v * 3.14159) * 0.5 + 0.5;
  b += sin(v * 2.63 * 3.14159 + 1.7) * 0.18 + fine * 0.9 * (0.3 + turb);
  b = mix(0.5, b, 0.35 + contrast * 0.9);
  float s = clamp(b, 0.0, 1.0) * 3.999; float si = floor(s); float sg = sstep(0.3, 0.7, s - si);
  vec3 lo = si < 0.5 ? C_gas_p0 : (si < 1.5 ? C_gas_p1 : (si < 2.5 ? C_gas_p2 : C_gas_p3));
  vec3 hi = si < 0.5 ? C_gas_p1 : (si < 1.5 ? C_gas_p2 : (si < 2.5 ? C_gas_p3 : C_gas_p4));
  vec3 col = mix(lo, hi, sg);
  col = mix(col, col * vec3(0.62, 0.70, 0.85), sstep(0.72, 0.95, abs(lat)));
  vec3 pp = d * 2.6; vec3 c = floor(pp);
  uvec3 h = pcg3(uvec3(ivec3(c)) + uvec3(gSeed * 31u + 5u, gSeed * 17u + 9u, gSeed * 5u + 3u));
  vec3 r = vec3(h >> 16u) / 65535.0;
  if (r.z < storm * 0.8) {
    vec3 dv = pp - (c + 0.5 + (r - 0.5) * 0.3); dv.z *= 2.3;
    float tt = length(dv) / (0.12 + 0.2 * r.x * (0.4 + storm));
    if (tt < 1.0) {
      vec3 stc = (r.y > 0.45) ? C_gas_stormRed : C_gas_stormPale;
      stc *= mix(1.2, 0.8, tt) * (0.92 + 0.08 * sin(tt * 16.0));
      col = mix(stc, col, sstep(0.7, 1.0, tt));
    }
  }
  return hueShift(col, hue);
}

// ---------------- entry points ----------------
/** Displacement along the unit direction, in planet radii (the game's WPO). */
float surfaceOffset(vec3 d) {
  vec4 aux; vec3 vi;
  if (uKind == 0) return max(terranH(d, aux), 0.0) * uRelief;
  if (uKind == 2) return desertH(d, aux) * uRelief;
  if (uKind == 3) return iceH(d, aux) * uRelief;
  if (uKind == 4) return lavaD(d, aux, vi);
  return 0.0; // gas giant: no surface
}

/** Everything the pixel needs. offset is the displacement used for the normal. */
void surfaceShade(vec3 d, out vec3 col, out float rough, out vec3 em, out float offset, out bool flatN) {
  vec4 aux; vec3 vi;
  em = vec3(0.0); flatN = false; rough = 0.9; offset = 0.0;
  if (uKind == 0) {
    float H = terranH(d, aux);
    terranShade(d, H, aux, col, rough, flatN);
    offset = max(H, 0.0) * uRelief;
  } else if (uKind == 2) {
    float H = desertH(d, aux);
    desertShade(d, aux, col);
    em = col * 0.045;
    offset = H * uRelief;
  } else if (uKind == 3) {
    float H = iceH(d, aux);
    iceShade(d, aux, col, rough);
    em = col * 0.045;
    offset = H * uRelief;
  } else if (uKind == 4) {
    offset = lavaD(d, aux, vi);
    lavaShade(d, aux, vi, col, rough, em, flatN);
    em += col * 0.045;
  } else {
    col = gasShade(d);
    rough = 0.8; flatN = true;
    em = col * 0.05;
  }
}
`
