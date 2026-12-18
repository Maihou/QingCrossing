import * as T from 'three'
import { ink, blue, teal, paper, red } from './print.js'

// Reuse one GPU buffer for a moving neighbourhood of intersections.
export function district(scene, sites) {
  const mesh = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial(),
    30000,
  )
  mesh.frustumCulled = false
  scene.add(mesh)
  const m = new T.Matrix4(),
    color = new T.Color()
  let key = '',
    n = 0
  function box(x, y, z, w, h, d, c) {
    mesh.setMatrixAt(n, m.makeScale(w, h, d).setPosition(x, y, z))
    mesh.setColorAt(n++, color.set(c))
  }
  return (x, z) => {
    const u = Math.round(x / 32),
      v = Math.round(z / 32)
    if (key === u + ',' + v) return
    key = u + ',' + v
    n = 0
    for (let a = u - 2; a <= u + 2; a++)
      for (let b = v - 2; b <= v + 2; b++) {
        const X = a * 32,
          Z = b * 32
        box(X, -0.14, Z, 32, 0.12, 32, ink)
        for (const s of [-1, 1]) {
          if (a || b) {
            for (let k = -5; k <= 5; k++) {
              box(X + k * 0.58, 0, Z + s * 3, 0.32, 0.02, 1.52, paper)
              box(X + s * 3, 0, Z + k * 0.58, 1.52, 0.02, 0.32, paper)
            }
            for (let k = 5; k < 16; k += 1.6) {
              box(X + s * k, 0, Z, 0.88, 0.02, 0.075, red)
              box(X, 0, Z + s * k, 0.075, 0.02, 0.88, red)
            }
          }
          for (const t of [-1, 1]) {
            box(X + s * 9.85, 0.04, Z + t * 9.85, 12.3, 0.2, 12.3, blue)
            box(X + s * 9.85, 0.145, Z + t * 3.76, 12.3, 0.02, 0.12, paper)
            box(X + s * 3.76, 0.145, Z + t * 9.85, 0.12, 0.02, 12.3, paper)
            for (const i of [0, 1])
              for (const j of [0, 1]) {
                const px = X + s * (6.8 + i * 6.25),
                  pz = Z + t * (7.3 + j * 6)
                if (
                  sites.some(
                    ([cx, cz]) =>
                      Math.abs(cx - px) < 5 && Math.abs(cz - 2 - pz) < 5,
                  )
                )
                  continue
                // Keep the approach to the original crossing open.
                if (!a && !b && t === 1 && j === 1) {
                  box(px, 0.19, pz, 5.5, 0.09, 3.6, ink)
                  for (let k = -2; k <= 2; k++) {
                    box(px + k, 0.25, pz, 0.04, 0.04, 3, paper)
                    box(px + k, 0.29, pz + 1.25, 0.76, 0.14, 0.14, teal)
                  }
                  continue
                }
                const seed = Math.abs(
                  Math.floor(Math.sin(px * 13 + pz * 73) * 15832),
                )
                const h = 3.3 + (seed % 6) * 0.7
                const accent = [teal, red, blue, blue][seed % 4]
                box(px, h / 2, pz, 5.66, h, 4.15, ink)
                box(px, h, pz, 5.8, 0.13, 4.35, accent)
                box(px, h + 0.09, pz, 5.52, 0.08, 4, blue)
                box(px + 0.82, h + 0.36, pz, 1.55, 0.46, 1.32, ink)
                box(px + 0.82, h + 0.6, pz, 1.48, 0.04, 1.28, accent)
                for (const side of [-1, 1]) {
                  box(px, h - 0.76, pz + side * 2.09, 5.25, 0.92, 0.05, accent)
                  for (let k = -2; k <= 2; k++) {
                    box(
                      px + k * 1.04,
                      1.12,
                      pz + side * 2.09,
                      0.88,
                      1.73,
                      0.06,
                      blue,
                    )
                    box(
                      px + k * 1.04,
                      1.55,
                      pz + side * 2.13,
                      0.75,
                      0.43,
                      0.04,
                      (seed + k) % 3 ? paper : ink,
                    )
                  }
                  for (let k = -1; k <= 1; k++)
                    box(
                      px + side * 2.84,
                      h * 0.58,
                      pz + k,
                      0.04,
                      h * 0.47,
                      0.74,
                      (seed + k) % 4 ? blue : paper,
                    )
                }
              }
          }
        }
      }
    mesh.count = n
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
  }
}
