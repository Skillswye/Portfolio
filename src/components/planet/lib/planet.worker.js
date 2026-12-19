// ============================================
// Export worker. The screen displaces and colours the planet on the GPU
// (surface.glsl.js); only the OBJ export needs the surface on the CPU, so
// that is all this worker does: one message in (kind + knobs + segments),
// one welded, displaced, vertex-coloured mesh out.
// ============================================

import { BufferGeometry, BufferAttribute } from 'three'
import { buildCubeSphere } from './cubeSphere.js'
import { buildTerrain } from './terrain.js'

const sphereCache = new Map()

self.onmessage = (e) => {
  const { id, segments, sp } = e.data
  let base = sphereCache.get(segments)
  if (!base) {
    base = buildCubeSphere(segments)
    sphereCache.set(segments, base)
  }
  const { positions, colors } = buildTerrain(base.dirs, sp)

  // Normals from the displaced, welded mesh — no seams.
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(positions, 3))
  g.setIndex(new BufferAttribute(base.index, 1))
  g.computeVertexNormals()
  const normals = g.getAttribute('normal').array
  const index = base.index.slice()

  self.postMessage({ id, positions, normals, colors, index }, [positions.buffer, normals.buffer, colors.buffer, index.buffer])
}
