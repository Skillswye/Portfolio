import { useEffect, useRef } from 'react'
import { BufferGeometry, BufferAttribute } from 'three'

/**
 * The export worker, started lazily on the first export (most visitors never
 * press the button) and terminated on unmount. Returns buildForExport(sp,
 * segments) → Promise<BufferGeometry> with position, normal, color, index.
 */
export function useExport() {
  const workerRef = useRef(null)
  const jobs = useRef(new Map())
  const idRef = useRef(0)

  useEffect(
    () => () => {
      workerRef.current?.terminate()
      workerRef.current = null
    },
    []
  )

  function worker() {
    if (!workerRef.current) {
      const w = new Worker(new URL('./planet.worker.js', import.meta.url), { type: 'module' })
      w.onmessage = (e) => {
        const { id, positions, normals, colors, index } = e.data
        const job = jobs.current.get(id)
        jobs.current.delete(id)
        if (!job) return
        const g = new BufferGeometry()
        g.setAttribute('position', new BufferAttribute(positions, 3))
        g.setAttribute('normal', new BufferAttribute(normals, 3))
        g.setAttribute('color', new BufferAttribute(colors, 3))
        g.setIndex(new BufferAttribute(index, 1))
        job.resolve(g)
      }
      w.onerror = (err) => {
        for (const job of jobs.current.values()) job.reject(err)
        jobs.current.clear()
      }
      workerRef.current = w
    }
    return workerRef.current
  }

  return function buildForExport(sp, segments) {
    const id = ++idRef.current
    return new Promise((resolve, reject) => {
      jobs.current.set(id, { resolve, reject })
      worker().postMessage({ id, segments, sp })
    })
  }
}
