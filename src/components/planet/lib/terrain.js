// ============================================
// CPU twin of surface.glsl.js, for the OBJ export only (the screen never
// uses it). Height = the game's WPO, colour = the game's colour rules, per
// vertex. Same formulas, same order — if one changes, change the other.
// Gas giants have no solid surface and are not exported (as in the game).
// ============================================

import { createNoise, probit, smoothstep as ss, clamp01, step } from './noise.js'
import { SURFACE } from '../palette.js'

const T = SURFACE.terran
const D = SURFACE.desert
const I = SURFACE.ice
const L = SURFACE.lava

/**
 * @param {Float32Array} dirs  unit directions (three.js space), xyz interleaved
 * @param {object} sp          shaderParams(): kind, seed, k0, k1, relief, cscale
 */
export function buildTerrain(dirs, sp) {
  const n = createNoise(sp.seed)
  const { gn, fbm, ridged } = n
  const cs = sp.cscale
  const relief = sp.relief
  const [a, b, c, e] = sp.k0
  const [f, g] = sp.k1
  const count = dirs.length / 3
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const seedF = sp.seed

  const craters = (px, py, pz, dens, salt) => {
    const cx = Math.floor(px), cy = Math.floor(py), cz = Math.floor(pz)
    const r = n.cell01(cx, cy, cz, salt)
    if (r[2] > dens) return 0
    const tt = Math.hypot(px - (cx + 0.5 + (r[0] - 0.5) * 0.36), py - (cy + 0.5 + (r[1] - 0.5) * 0.36), pz - (cz + 0.5 + (r[2] - 0.5) * 0.36)) / (0.16 + 0.2 * r[0])
    const bowl = tt < 1 ? tt * tt - 1 : 0
    return bowl * 0.7 + Math.exp(-(tt - 1) * (tt - 1) * 18) * 0.35
  }

  for (let i = 0; i < count; i++) {
    // three.js (Y up) -> game (Z up): d.zxy
    const tx = dirs[i * 3], ty = dirs[i * 3 + 1], tz = dirs[i * 3 + 2]
    const dx = tz, dy = tx, dz = ty
    const px = dx * cs, py = dy * cs, pz = dz * cs
    let off = 0
    let col

    if (sp.kind === 0) {
      // ---- terran ----
      const land = fbm(px, py, pz, 5, 1) / 0.235 - probit(a)
      let H, M = 0, hl = 0, lk = 0
      if (land < 0) H = land * 0.3
      else {
        const lf = ss(0, 0.4, land)
        const mMask = ss(-0.35, 0.35, fbm(px * 1.7, py * 1.7, pz * 1.7, 3, 40) / 0.225 - probit(1 - b)) * step(0.001, b)
        M = mMask * (0.3 + 0.85 * ridged(px * 2.2, py * 2.2, pz * 2.2, 3, 80)) * lf
        const hMask = ss(-0.3, 0.3, fbm(px * 2.3, py * 2.3, pz * 2.3, 2, 120) / 0.22 - probit(1 - c)) * step(0.001, c)
        hl = hMask * clamp01(0.5 + fbm(px * 5, py * 5, pz * 5, 2, 160) * 2.2) * lf * (1 - mMask)
        H = (1 - Math.exp(-land * 1.2)) * 0.12 + M + hl * 0.22
        lk = ss(-0.15, 0.15, fbm(px * 2.9, py * 2.9, pz * 2.9, 3, 200) / 0.225 - probit(1 - e)) * ss(0.2, 0.55, land) * (1 - mMask) * step(0.001, e)
        H = H + (-0.08 - H) * lk
      }
      off = Math.max(H, 0) * relief
      const Hn = Math.max(H, 0)
      const dn = gn(px * 13, py * 13, pz * 13, 300)
      const Tm = 1 - Math.abs(dz) + gn(px * 3, py * 3, pz * 3, 320) * 0.22 + dn * 0.05 - Hn * 0.3
      const forest = f, desert = g, snow = sp.k1[2]
      if (H < 0) {
        if (land > 0) col = T.lake
        else { const dp = land + dn * 0.12; col = dp < -1.3 ? T.deep : dp < -0.6 ? T.mid : dp < -0.15 ? T.shal : T.coast }
        if (Tm < snow * 0.75 && snow > 0.001) col = T.ice
      } else {
        const mo = fbm(px * 1.9, py * 1.9, pz * 1.9, 3, 340) / 0.225 + dn * 0.35
        const dth = probit(desert), fth = probit(1 - forest)
        col = mo < dth + 0.5 && Tm > 0.4 ? T.sav : T.grass
        if (Tm < snow + 0.1) col = T.tun
        if (hl > 0.3 + dn * 0.2) col = T.hill
        if (mo > fth && forest > 0.001) { col = mo > fth + 0.9 ? T.for2 : T.for; if (Tm < snow + 0.22) col = T.taiga }
        if (mo < dth && Tm > 0.38 && desert > 0.001) col = dn > 0.05 ? T.des2 : T.des
        if (land < 0.09 + dn * 0.06 && lk < 0.02) col = T.sand
        if (M > 0.2 + dn * 0.12) col = T.rock
        if (M > 0.62 + dn * 0.12) col = T.rock2
        if (M > 0.8 + dn * 0.1) col = T.snow
        if (Tm < snow && snow > 0.001) col = T.snow
      }
    } else if (sp.kind === 2) {
      // ---- desert ----
      const dune = a, canyon = b, crater = c, mesa = e
      const base = fbm(px, py, pz, 4, 1) / 0.235
      const mMask = ss(-0.3, 0.3, fbm(px * 1.5, py * 1.5, pz * 1.5, 3, 40) / 0.225 - probit(1 - mesa)) * step(0.001, mesa)
      const M = mMask * (0.45 + 0.6 * ridged(px * 2, py * 2, pz * 2, 3, 80))
      const cv = clamp01(1 - Math.abs(gn(px * 1.25, py * 1.25, pz * 1.25, 120) + 0.35 * gn(px * 3.1, py * 3.1, pz * 3.1, 121)) * 3.4)
      const w = canyon * 0.5
      const cn = ss(1 - w, 1 - w * 0.45, cv) * step(0.001, canyon)
      const cr = craters(px * 3.1, py * 3.1, pz * 3.1, crater, 7) * 0.9 + craters(px * 6.7, py * 6.7, pz * 6.7, crater, 9) * 0.4
      const dMask = ss(-0.3, 0.3, fbm(px * 1.3, py * 1.3, pz * 1.3, 2, 160) / 0.22 - probit(1 - dune)) * step(0.001, dune) * (1 - mMask) * (1 - cn)
      const du = dMask * (0.5 + 0.5 * Math.sin((px * 9 + py * 5 + pz * 7) * 2.2 + gn(px * 2, py * 2, pz * 2, 170) * 5))
      let H = 0.35 + base * 0.07 + M * 0.75 + du * 0.05 + cr * 0.22 * (1 - cn)
      H = H + (0.02 - H) * cn
      off = H * relief
      const dn = gn(px * 13, py * 13, pz * 13, 300)
      const v = fbm(px * 1.7, py * 1.7, pz * 1.7, 3, 340) / 0.225 + dn * 0.3
      col = v > 0.6 ? D.light : v > -0.5 ? D.sand : D.sand2
      if (v < -1.2) col = D.dark
      if (dMask > 0.45 + dn * 0.2) col = dn > 0 ? D.dune : D.dune2
      if (M > 0.3 + dn * 0.1) col = D.rock
      if (M > 0.8 + dn * 0.1) col = D.rock2
      if (cr < -0.12) col = D.dark
      if (cr > 0.12) col = D.rim
      if (cn > 0.5) col = D.cany
      else if (cn > 0.1) col = D.rock2
    } else if (sp.kind === 3) {
      // ---- ice ----
      const sea = a, crack = b, mtn = c, rockPct = e
      const land = fbm(px, py, pz, 5, 1) / 0.235 - probit(sea)
      const lf = ss(0, 0.4, land)
      const mMask = ss(-0.35, 0.35, fbm(px * 1.7, py * 1.7, pz * 1.7, 3, 40) / 0.225 - probit(1 - mtn)) * step(0.001, mtn)
      const M = mMask * (0.3 + 0.85 * ridged(px * 2.4, py * 2.4, pz * 2.4, 3, 80)) * lf
      const cv = clamp01(1 - Math.abs(gn(px * 2.6, py * 2.6, pz * 2.6, 120) + 0.4 * gn(px * 6.3, py * 6.3, pz * 6.3, 121)) * 3.6)
      const w = crack * 0.5
      const ck = ss(1 - w, 1 - w * 0.4, cv) * step(0.001, crack) * (1 - mMask)
      const drift = clamp01(fbm(px * 4, py * 4, pz * 4, 2, 160) * 1.5 + 0.5)
      let H = land > 0 ? (1 - Math.exp(-land * 1.2)) * 0.16 + M + drift * 0.05 * lf : 0.012 * drift
      H = H + (-0.03 - H) * ck
      off = H * relief
      const dn = gn(px * 13, py * 13, pz * 13, 300)
      const rk = fbm(px * 2.1, py * 2.1, pz * 2.1, 3, 340) / 0.225 + dn * 0.3
      const isRock = rockPct > 0.001 && rk > probit(1 - rockPct)
      if (land <= 0) { const dp = land + dn * 0.15; col = dp < -1.2 ? I.s3 : dp < -0.5 ? I.s2 : I.s1 }
      else {
        col = land < 0.25 + dn * 0.1 ? I.sheet : I.snow
        if (fbm(px * 2.6, py * 2.6, pz * 2.6, 2, 360) / 0.22 > 0.9 && M < 0.2) col = I.glac
        if (isRock && land > 0.15) col = I.rock
        if (M > 0.25 + dn * 0.1) col = isRock ? I.rock2 : I.shade
        if (M > 0.7 + dn * 0.1) col = I.snow
      }
      if (ck > 0.5) col = I.ck
      else if (ck > 0.12) col = I.ck2
    } else {
      // ---- lava ----
      const sea = a, crack = b, vcnt = c
      const land = fbm(px, py, pz, 5, 1) / 0.235 - probit(sea)
      const lf = ss(0, 0.35, land)
      // volcano()
      let vh = 0, vm = 0, vt = 9, strm = 0
      const nv = Math.round(vcnt)
      if (nv >= 1) {
        const tl = ((seedF * 33.3) % 360) * (Math.PI / 180)
        const ct = Math.cos(tl), st = Math.sin(tl)
        for (let k = 0; k < 6 && k < nv; k++) {
          const z = 1 - (2 * k + 1) / nv
          const r = Math.sqrt(clamp01(1 - z * z))
          const ph = ((k * 137.508 + seedF * 77.7) % 360) * (Math.PI / 180)
          let vx = r * Math.cos(ph), vy = r * Math.sin(ph), vz = z
          ;[vy, vz] = [vy * ct - vz * st, vy * st + vz * ct]
          const s = 0.8 + 0.4 * (((k * 0.618 + 0.3) % 1 + 1) % 1)
          const tt = Math.hypot(dx - vx, dy - vy, dz - vz) / (0.17 * s)
          if (tt < 1) {
            const dv = dx * vx + dy * vy + dz * vz
            let wx = dx - vx * dv + 1e-5, wy = dy - vy * dv + 2e-5, wz = dz - vz * dv + 3e-5
            const wl = Math.hypot(wx, wy, wz)
            wx /= wl; wy /= wl; wz /= wl
            const tr = 0.32, rimH = 0.135 * s
            let hh
            if (tt > tr) {
              const u = (tt - tr) / (1 - tr)
              const gul = gn(wx * 3.2 + k * 7.3, wy * 3.2 + k * 7.3, wz * 3.2 + k * 7.3, 61)
              hh = rimH * (0.7 * (1 - u) * (1 - u) + 0.3 * (1 - u)) * (1 + 0.3 * gul * Math.sin(u * 3.14159))
            } else hh = rimH * (1 - 0.5 * ss(tr, tr * 0.5, tt))
            const sn = gn(wx * 1.3 + k * 5.1, wy * 1.3 + tt * 0.6, wz * 1.3, 63)
            const sn2 = gn(wx * 1.7 + k * 9.3, wy * 1.7 + tt * 0.5, wz * 1.7 + 3, 64)
            strm = Math.max(ss(0.07, 0.02, Math.abs(sn)), ss(0.05, 0.015, Math.abs(sn2)) * step(0, sn)) * ss(0.98, 0.5, tt) * step(tr * 0.95, tt)
            vh = hh; vm = ss(1, 0.8, tt); vt = tt
          }
        }
      }
      const rgh = ridged(px * 3, py * 3, pz * 3, 3, 80)
      const cv = clamp01(1 - Math.abs(gn(px * 2.2, py * 2.2, pz * 2.2, 120) + 0.4 * gn(px * 5.5, py * 5.5, pz * 5.5, 121)) * 3.6)
      const w = crack * 0.5
      const ck = ss(1 - w, 1 - w * 0.4, cv) * step(0.001, crack) * lf * (1 - vm)
      let H = land > 0 ? (1 - Math.exp(-land * 1.3)) * 0.22 + rgh * 0.3 * lf : 0
      H = H * (1 - ck * 0.9)
      off = H * relief + (0.012 + vh - H * relief) * vm
      const dn = gn(px * 13, py * 13, pz * 13, 300)
      if (land <= 0 && vm < 0.35) {
        // Static frame of the flowing lava (time 0)
        const fl = fbm(px * 2.4, py * 2.4, pz * 2.4, 3, 300) / 0.225 + dn * 0.25 + ss(-0.35, 0, land) * 0.6
        col = fl > 0.9 ? L.h1 : fl > 0 ? L.h2 : fl > -0.9 ? L.h3 : L.h4
      } else {
        col = H < 0.12 + dn * 0.03 ? L.k1 : H < 0.3 + dn * 0.05 ? L.k2 : H < 0.6 ? L.k3 : L.k4
        if (land < 0.14 + dn * 0.05 && vm < 0.35) col = L.shore
        if (ck > 0.5) col = L.ck
        else if (ck > 0.12) col = L.ck2
        if (vm >= 0.35) {
          const hn = vh / 0.135
          col = hn < 0.22 + dn * 0.05 ? L.k2 : hn < 0.55 + dn * 0.06 ? L.k3 : L.k4
          if (strm > 0.55) col = L.ck
          else if (strm > 0.2) col = L.ck2
          if (vt < 0.19) col = L.cal
          else if (vt < 0.285) col = L.cal2
          else if (vt < 0.36) col = L.rimDark
        }
      }
    }

    const r = 1 + off
    positions[i * 3] = tx * r
    positions[i * 3 + 1] = ty * r
    positions[i * 3 + 2] = tz * r
    colors[i * 3] = col[0]
    colors[i * 3 + 1] = col[1]
    colors[i * 3 + 2] = col[2]
  }
  return { positions, colors }
}
