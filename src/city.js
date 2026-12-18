import { district } from './district.js'
import { weather } from './weather.js'
import * as T from 'three'
import { ink, paper, teal, blue, red, gold, front, sheet } from './print.js'
import qUrl from './q.svg?url'
export const sites = [
  [-6.8, -5.3, 5.1, 4.75],
  [6.8, -5.3, 6.2, 4.75],
  [6.8, 9.3, 4.75, 0],
  [-6.8, 9.3, 4.75, 0],
  [-13.35, 8.6, 4.6, 0],
]
const boxGeo = new T.BoxGeometry(),
  flat = new T.PlaneGeometry()
export function build(scene, products, refresh) {
  const updates = [weather(scene)],
    batches = new Map(),
    targets = []
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  function mesh(parent, geo, color, x, y, z) {
    const mat = new T.MeshBasicMaterial(
      typeof color === 'string' ? { color } : { map: color, alphaTest: 0.35 },
    )
    const obj = new T.Mesh(geo, mat)
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  function block(parent, x, y, z, w, h, d, color, angle = 0) {
    if (!batches.has(parent)) batches.set(parent, [])
    const o = new T.Object3D()
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    o.rotation.z = angle
    o.updateMatrix()
    batches.get(parent).push([o.matrix, color])
  }
  function panel(p, x, y, z, w, h, art) {
    const map = art.isTexture ? art : new T.CanvasTexture(art)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const o = mesh(p, flat, map, x, y, z)
    o.scale.set(w, h, 1)
    return o
  }
  function disc(p, x, y, z, r, color) {
    return mesh(p, new T.CircleGeometry(r, 48), color, x, y, z)
  }
  const face = new T.TextureLoader().load(qUrl, refresh)
  const accents = [teal, red, teal, red, teal]
  for (const [i, [x, z, h, base]] of sites.entries()) {
    const shop = group(scene, x, base + 0.15, z),
      a = accents[i],
      w = 5.75
    shop.userData.shop = i
    if (base) {
      block(shop, 0, -base / 2, -2, w, base, 4, ink)
      for (let k = -2; k <= 2; k++) {
        block(shop, k * 1.1, -base / 2, 0, 1, base - 0.3, 0.04, blue)
        for (let j = 1; j <= 5; j++)
          block(
            shop,
            k * 1.1,
            -j * 0.8,
            0.04,
            0.84,
            0.54,
            0.02,
            (k + j) % 4 ? ink : paper,
          )
      }
    }
    block(shop, 0, h / 2, -2, w, h, 4, ink)
    block(shop, 0, h / 2, -2, w + 0.02, h - 0.18, 3.88, blue)
    for (const sign of [-1, 1]) {
      for (let y = 0.55; y < h - 0.7; y += 1.22)
        for (let k = 0; k < 4; k++) {
          block(
            shop,
            sign * (w / 2 + 0.018),
            y,
            -0.54 - k * 0.92,
            0.03,
            0.94,
            0.68,
            ink,
          )
          block(
            shop,
            sign * (w / 2 + 0.04),
            y,
            -0.54 - k * 0.92,
            0.02,
            0.56,
            0.52,
            k % 3 ? blue : gold,
          )
        }
    }
    const product = products[i]
    panel(
      shop,
      0,
      h * 0.5,
      0.018,
      w,
      h,
      front(i, product.name, product.tag, h * 178, a),
    )
    const target = mesh(shop, boxGeo, ink, 0, h * 0.5, -1.98)
    const roof = [1.5, 2.1, 0, 0, 1.95][i]
    target.material.visible = false
    target.position.y += roof / 2
    target.scale.set(w, h + roof, 4.12)
    targets.push(target)
    block(shop, 0, h, -2, w + 0.22, 0.22, 4.26, ink)
    block(shop, 0, h + 0.03, 0.14, w + 0.2, 0.062, 0.04, paper)
    block(shop, 0, h + 0.13, -2, w, 0.06, 4, blue)
    block(shop, 0, 3.5, 0.11, w + 0.08, 0.15, 0.33, ink)
    for (let j = 0; j < 19; j++) {
      const col = j % 2 ? paper : a
      block(shop, (j - 9) * 0.3, 2.47, 0.36, 0.301, 0.12, 0.78, col)
      block(shop, (j - 9) * 0.3, 2.35, 0.75, 0.301, 0.17, 0.05, col)
    }
    block(shop, 0, 0.04, 0.31, 1.36, 0.08, 0.62, paper)
    const symbol = group(shop, 0, h + 0.18, -1.15)
    if (i === 2 || i === 3) {
      symbol.position.x = (i === 2 ? 1 : -1) * 2.22
      symbol.scale.setScalar(0.32)
    }
    const back = panel(
      shop,
      0,
      h / 2,
      -4.02,
      w,
      h,
      front(i, product.name, product.tag, h * 178, a),
    )
    back.rotation.y = Math.PI
    // Rooftop silhouettes: filing cabinet, printworks, broadcast tower, camera, arcade.
    if (i === 0) {
      for (let k = 0; k < 3; k++) {
        block(symbol, -0.56 + k * 0.13, 0.21 + k * 0.43, 0, 3.4, 0.42, 1.4, ink)
        block(
          symbol,
          -0.56 + k * 0.13,
          0.21 + k * 0.43,
          0.71,
          3.29,
          0.34,
          0.03,
          k === 1 ? teal : paper,
        )
        block(
          symbol,
          -0.56 + k * 0.13,
          0.21 + k * 0.43,
          0.74,
          0.66,
          0.09,
          0.02,
          ink,
        )
      }
      block(symbol, 1.9, 0.53, 0, 0.08, 1.2, 0.1, ink)
      block(symbol, 2.28, 1, 0.02, 0.77, 0.46, 0.1, red)
    } else if (i === 1) {
      for (let k = 0; k < 3; k++) {
        block(symbol, -1.9 + k * 1.7, 0.45, 0, 1.5, 0.8, 1.3, ink)
        block(symbol, -1.9 + k * 1.7, 0.9, 0.04, 1.76, 0.13, 1.4, ink, 0.35)
        for (let j = -1; j <= 1; j++)
          block(
            symbol,
            -1.9 + k * 1.7 + j * 0.42,
            0.46,
            0.66,
            0.36,
            0.47,
            0.03,
            paper,
          )
      }
      block(symbol, 1.75, 1, -1, 0.51, 2, 1, ink)
      block(symbol, 1.75, 1.76, -1, 0.62, 0.2, 1, red)
    } else if (i === 2) {
      for (const s of [-1, 1])
        block(symbol, 0.47 * s, 1.55, 0, 0.1, 3.2, 0.1, ink, s * 0.28)
      for (let k = 0; k < 6; k++)
        block(symbol, 0, k * 0.48, 0, 1.95 - k * 0.29, 0.071, 0.1, ink)
      block(symbol, 0, 3.22, 0, 0.072, 1.55, 0.1, ink)
      disc(symbol, 0, 4, 0.1, 0.14, red)
      for (const side of [-1, 1])
        for (let j = 0; j < 3; j++) {
          const r = 0.55 + j * 0.34
          const wave = mesh(
            symbol,
            new T.RingGeometry(
              r,
              r + 0.085,
              32,
              1,
              (side > 0 ? 0 : Math.PI) - 0.8,
              1.6,
            ),
            red,
            0,
            3.99,
            0.04,
          )
          updates.push(
            (t, f) =>
              (wave.visible = t === 0 || f === i || (t * 1.4) % 3.5 > j),
          )
        }
    } else if (i === 3) {
      block(symbol, 0, 0.89, 0, 3.28, 1.79, 1.2, ink)
      block(symbol, 0, 1, 0.6, 3.3, 0.98, 0.04, teal)
      block(symbol, -0.8, 1.88, 0, 0.99, 0.3, 0.8, ink)
      block(symbol, 1.12, 1.48, 0.65, 0.57, 0.34, 0.1, paper)
      ;[ink, paper, ink, blue, paper].forEach((c, k) =>
        disc(
          symbol,
          0,
          0.96,
          0.74 + k * 0.04,
          [0.95, 0.83, 0.75, 0.57, 0.17][k],
          c,
        ),
      )
    } else {
      for (let k = 0; k < 2; k++)
        block(symbol, k * 2 - 1, 0.43, 0, 0.1, 1, 0.1, ink)
      block(symbol, 0, 1.1, 0, 4.45, 1.45, 0.26, ink)
      panel(
        symbol,
        0,
        1.1,
        0.14,
        4.38,
        1.38,
        sheet(640, 200, ({ rect, dot, text }) => {
          rect(0, 0, 640, 200, red)
          for (let x = 15; x < 640; x += 25)
            for (const y of [15, 185]) dot(x, y, 6, paper)
          text('ARCADE', 320, 110, 123, paper)
        }),
      )
    }
    const mover = group(shop, -1.67, 1.12, 0.11)
    const files = []
    if (!i)
      for (let k = 0; k < 3; k++) {
        const file = group(mover, 0, (k - 1) * 0.21, 0)
        block(file, 0, 0, 0, 0.9, 0.16, 0.05, [paper, gold, teal][k])
        files.push(file)
      }
    if (i === 1) {
      block(mover, 0, 0, 0, 0.72, 0.83, 0.05, paper)
      for (let j = 0; j < 5; j++)
        block(mover, 0, 0.24 - j * 0.13, 0.04, 0.53, 0.052, 0.02, j ? ink : red)
    }
    if (i === 2)
      for (let k = -3; k <= 3; k++)
        block(mover, k * 0.17, 0, 0, 0.1, 0.88 - 0.2 * Math.abs(k), 0.1, gold)
    if (i === 3) panel(mover, 0, 0, 0.04, 1.1, 1.1, face)
    if (i === 4) {
      disc(mover, 0, 0, 0, 0.46, red)
      disc(mover, 0, 0, 0.02, 0.36, gold)
    }
    const door = group(shop, 0, 0.98, 0.08)
    block(door, 0, 0, 0, 0.95, 1.87, 0.03, ink)
    block(door, 0, 0, 0.03, 0.8, 1.82, 0.03, gold)
    const lamp = group(shop, 1.72, 1.08, 0.09)
    block(lamp, 0, 0, 0, 1.64, 0.83, 0.02, gold)
    panel(
      shop,
      1.72,
      1.1,
      0.14,
      1.25,
      0.82,
      sheet(300, 200, ({ text }) => text('0' + (i + 1), 150, 106, 176, paper)),
    )
    updates.push((t, f, entry) => {
      lamp.visible = f === i
      door.scale.x = entry === i ? 1 : 0.00001
      const u = f === i ? Math.sin(t * 5) : 0
      files.forEach(
        (file, k) =>
          (file.position.x = (k - 1) * 0.24 * (f === i ? (1 + u) * 0.5 : 1)),
      )
      if (i === 1) mover.position.y = 1.12 + u * 0.19
      if (i === 2) mover.scale.y = 1 + u * 0.38
      if (i === 3) {
        mover.rotation.z = 0.25 * u
        mover.scale.setScalar(1 + 0.15 * u)
      }
      if (i === 4) {
        mover.position.y = 1.12 + 0.27 * u
        mover.scale.y = 0.12 + 0.88 * Math.abs(Math.cos(u * 3))
      }
    })
  }
  // Ink on asphalt and broken reflections.
  const road = panel(
    scene,
    0,
    -0.04,
    0,
    76,
    58,
    sheet(3072, 2048, ({ rect, rand, w, h }) => {
      rect(0, 0, w, h, ink)
      for (let j = 0; j < 21000; j++)
        rect(
          rand() * w,
          rand() * h,
          rand() * 32,
          rand() * 2,
          rand() < 0.06 ? '#f7e6b884' : blue,
        )
      for (let i = 0; i < 5; i++)
        for (let k = 0; k < 130; k++) {
          const x = w / 2 + sites[i][0] * 40 + (rand() - 0.5) * 185
          rect(
            x,
            h / 2 + sites[i][1] * 35 + 65 + rand() * 260,
            rand() * 38,
            rand() * 4,
            [teal, red, paper][k % 3] + '88',
          )
        }
    }),
  )
  road.rotation.x = -Math.PI / 2
  block(scene, 0, -0.12, 1, 230, 0.1, 58, ink)
  for (const side of [-1, 1]) {
    for (let k = -5; k <= 5; k++) {
      block(scene, k * 0.58, 0, side * 3, 0.32, 0.02, 1.52, paper)
      block(scene, side * 3, 0, k * 0.58, 1.52, 0.02, 0.32, paper)
    }
    for (let k = 5; k < 16; k += 1.6) {
      block(scene, side * k, 0, 0, 0.88, 0.02, 0.075, red)
      block(scene, 0, 0, side * k, 0.075, 0.02, 0.88, red)
    }
    block(scene, side * 4.1, 0, 0, 0.09, 0.02, 6.5, paper)
    block(scene, 0, 0, side * 4.1, 6.5, 0.02, 0.09, paper)
    const x = side * 3.53
    block(scene, x, 2.54, 3.8, 0.08, 5.1, 0.08, ink)
    block(scene, x, 4.95, 3.8, 1.9, 0.1, 0.11, ink)
    for (let k = -1; k < 2; k++)
      block(scene, x + k * 0.76, 5.12, 5.4, 0.1, 0.4, 0.1, ink)
    block(scene, x, 2.69, 3.8, 0.55, 1.4, 0.25, ink)
    for (let k = -1; k < 2; k++) {
      const light = disc(scene, x, 2.69 + k * 0.42, 3.95, 0.165, blue)
      updates.push((t) =>
        light.material.color.set(
          k === (t % 12 < 6 ? 1 : t % 12 < 11 ? -1 : 0)
            ? [teal, gold, red][k + 1]
            : blue,
        ),
      )
    }
    for (let k = 0; k < 3; k++) {
      const curve = new T.QuadraticBezierCurve3(
        new T.Vector3(x, 5.26 - k * 0.13, 3.8),
        new T.Vector3(side * 15, 3.8 - k * 0.22, 3.8),
        new T.Vector3(side * 21, 8, 3.8),
      )
      mesh(scene, new T.TubeGeometry(curve, 22, 0.014, 4), blue, 0, 0, 0)
    }
  }
  block(scene, 0, 3.82, -10.45, 160, 0.36, 1.8, ink)
  for (let k = -7; k <= 7; k++)
    if (k) block(scene, k * 4.8, 1.91, -10.45, 0.38, 3.82, 0.6, blue)
  panel(
    scene,
    0,
    3.68,
    -9.5,
    8,
    0.74,
    sheet(1200, 110, ({ rect, text }) => {
      rect(0, 0, 1200, 110, paper)
      text('QingCrossing', 600, 58, 92, ink)
    }),
  )
  const train = group(scene, 0, 4.04, -10.45)
  for (let i = -3; i <= 3; i++) {
    block(train, i * 5, 0.56, 0, 4.92, 1.12, 1, ink)
    block(train, i * 5, 0.57, 0.52, 4.82, 0.9, 0.03, paper)
    block(train, i * 5, 0.23, 0.54, 4.82, 0.19, 0.03, red)
    for (let j = -4; j <= 4; j++)
      block(train, i * 5 + j * 0.51, 0.69, 0.54, 0.43, 0.45, 0.04, teal)
  }
  const car = group(scene, 0, 0, 1.35)
  block(car, 0, 0.35, 0, 2.35, 0.45, 0.96, red)
  block(car, -0.12, 0.78, 0, 1.43, 0.46, 0.9, red)
  for (const k of [-1, 1]) {
    block(car, k * 0.34 - 0.12, 0.78, 0.46, 0.59, 0.32, 0.04, ink)
    disc(car, k * 0.76, 0.18, 0.5, 0.215, ink)
    disc(car, k * 0.76, 0.18, 0.53, 0.1, paper)
  }
  block(car, 1.1, 0.4, 0.51, 0.15, 0.14, 0.04, gold)
  const q = group(scene, 0, 0.5, 3)
  panel(q, 0, 0, 0, 1.1, 1.1, face)
  block(q, 0.25, 0.61, -0.02, 0.058, 0.68, 0.05, ink)
  mesh(q, new T.CircleGeometry(0.81, 32, 0, Math.PI), red, 0, 0.78, 0).scale.y =
    0.56
  updates.push((t) => {
    train.position.x = ((t * 3 + 35) % 76) - 38
    const u = t % 12
    car.position.x = u < 6 ? Math.min(-5, -29 + u * 8) : -5 + (u - 6) * 6
    q.position.x = -3
    q.position.z =
      (Math.min(1, u / 6) * 8 - 4) * (Math.floor(t / 12) % 2 ? -1 : 1)
    q.position.y = 0.54 + Math.abs(Math.sin(t * 6)) * 0.105
  })
  for (const [parent, items] of batches) {
    const obj = new T.InstancedMesh(
      boxGeo,
      new T.MeshBasicMaterial(),
      items.length,
    )
    items.forEach(([matrix, col], i) => {
      obj.setMatrixAt(i, matrix)
      obj.setColorAt(i, new T.Color(col))
    })
    parent.add(obj)
  }
  return {
    stream: district(scene, sites),
    targets,
    tick: (...args) => updates.forEach((fn) => fn(...args)),
  }
}
