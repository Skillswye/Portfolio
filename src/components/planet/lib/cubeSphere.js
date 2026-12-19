// ============================================
// Welded cube-sphere, built directly (no mergeVertices pass).
// Equal-angle spacing like the game's grid (GridFacePoint in
// PlanetTerrainCore.h): u = tan(a·π/4), so cells stay close to one size.
// Seam vertices are shared by keying every vertex on its integer position on
// the cube, so displaced seams can never crack.
// Returns unit directions (xyz interleaved) and a triangle index.
// ============================================

export function buildCubeSphere(n) {
  const side = 2 * n + 1
  const ids = new Map()
  const dirs = []
  const index = []
  const QUARTER = Math.PI / 4

  // Integer cube position for face f at grid (i, j), each axis in [-n, n].
  const cubeInt = (f, A, B) =>
    f === 0 ? [n, A, B] : f === 1 ? [-n, A, B] : f === 2 ? [A, n, B] : f === 3 ? [A, -n, B] : f === 4 ? [A, B, n] : [A, B, -n]
  const facePoint = (f, u, v) =>
    f === 0 ? [1, u, v] : f === 1 ? [-1, u, v] : f === 2 ? [u, 1, v] : f === 3 ? [u, -1, v] : f === 4 ? [u, v, 1] : [u, v, -1]

  for (let f = 0; f < 6; f++) {
    const grid = new Int32Array((n + 1) * (n + 1))
    for (let j = 0; j <= n; j++) {
      for (let i = 0; i <= n; i++) {
        const A = 2 * i - n
        const B = 2 * j - n
        const [X, Y, Z] = cubeInt(f, A, B)
        const key = ((X + n) * side + (Y + n)) * side + (Z + n)
        let id = ids.get(key)
        if (id === undefined) {
          const u = Math.tan((A / n) * QUARTER)
          const v = Math.tan((B / n) * QUARTER)
          const [x, y, z] = facePoint(f, u, v)
          const l = Math.hypot(x, y, z)
          id = dirs.length / 3
          dirs.push(x / l, y / l, z / l)
          ids.set(key, id)
        }
        grid[j * (n + 1) + i] = id
      }
    }
    // Pick the winding that faces outward on this face (test the first quad).
    const a0 = grid[0], b0 = grid[1], c0 = grid[n + 2]
    const ax = dirs[a0 * 3], ay = dirs[a0 * 3 + 1], az = dirs[a0 * 3 + 2]
    const e1 = [dirs[b0 * 3] - ax, dirs[b0 * 3 + 1] - ay, dirs[b0 * 3 + 2] - az]
    const e2 = [dirs[c0 * 3] - ax, dirs[c0 * 3 + 1] - ay, dirs[c0 * 3 + 2] - az]
    const nx = e1[1] * e2[2] - e1[2] * e2[1]
    const ny = e1[2] * e2[0] - e1[0] * e2[2]
    const nz = e1[0] * e2[1] - e1[1] * e2[0]
    const outward = nx * ax + ny * ay + nz * az > 0
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const a = grid[j * (n + 1) + i]
        const b = grid[j * (n + 1) + i + 1]
        const c = grid[(j + 1) * (n + 1) + i + 1]
        const d = grid[(j + 1) * (n + 1) + i]
        if (outward) index.push(a, b, c, a, c, d)
        else index.push(a, c, b, a, d, c)
      }
    }
  }
  return { dirs: new Float32Array(dirs), index: new Uint32Array(index) }
}
