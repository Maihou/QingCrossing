export const ink = '#131313',
  paper = '#efe5c9',
  teal = '#008c87',
  red = '#f2582d',
  gold = '#ff9a56',
  blue = '#29403f'
export function sheet(w, h, draw) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  const c = a.getContext('2d')
  let seed = 87
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const rect = (x, y, w, h, col) => {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  const dot = (x, y, r, col) => {
    c.beginPath()
    c.arc(x, y, r, 0, 7)
    c.fillStyle = col
    c.fill()
  }
  const text = (str, x, y, size, col, max = w, font = 'Arial') => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = col
    c.font = '900 ' + size + 'px ' + font + ', "Microsoft YaHei",sans-serif'
    c.fillText(str, x, y, max)
  }
  draw({ c, rand, rect, dot, text, w, h })
  return a
}
export function grain() {
  return sheet(360, 360, ({ rand, rect }) => {
    for (let j = 0; j < 45000; j++)
      rect(rand() * 360, rand() * 360, rand() * 1.6, rand() * 1.35, '#2c291e59')
    for (let j = 0; j < 100; j++)
      rect(rand() * 360, rand() * 360, rand() * 14, 0.65, ink)
  }).toDataURL()
}
export function sky(width, height, mobile) {
  return sheet(width, height, ({ c, w, h, rect, rand, dot }) => {
    rect(0, 0, w, h, '#191817')
    for (let j = 0; j < (w * h) / 75; j++)
      rect(rand() * w, rand() * h, 1.4, 1.5, '#f4e8cf32')
    const radius = Math.min(w, h) * 0.13
    dot(w * 0.48, h * 0.34, radius, red)
    for (let k = 0; k < 22; k++)
      rect(
        w * 0.48 - radius,
        h * 0.34 + (k * radius) / 22,
        2 * radius,
        1 + k * 0.17,
        '#191817',
      )
    for (let x = 0; x < w; x += 22 + rand() * 60) {
      const y = h * (0.51 + rand() * 0.18)
      rect(x, y, 67, h, '#1c2221')
      for (let k = 0; k < 20; k++)
        rect(
          x + Math.floor(rand() * 6) * 9,
          y + 10 + Math.floor(rand() * 10) * 11,
          4,
          5,
          '#dac9aa22',
        )
    }
  })
}
export function front(i, name, tag, H, A) {
  return sheet(1024, H, ({ c, w, h, rect, dot, text, rand }) => {
    const body = ['#222625', '#272421', '#232322', '#262421', ink][i],
      trim = paper
    rect(0, 0, w, h, ink)
    rect(9, 9, w - 18, h - 18, body)
    for (let j = 10; j < h; j += 12) rect(10, j, w - 20, 2, '#112d2c50')
    // Upper floors, each printed with a different arrangement of window bays.
    const n = [4, 3, 7, 3, 5][i],
      b = 936 / n
    for (let j = 0; j < n; j++) {
      const x = 50 + j * b,
        y = 52,
        dh = h - 690
      rect(x, y, b - 14, dh, trim)
      rect(x + 5, y + 5, b - 24, dh - 10, ink)
      for (let r = 19; r < dh - 22; r += 61) {
        rect(x + 15, y + r, b - 45, 48, rand() > 0.68 ? paper : blue)
        rect(x + 15, y + r, b - 45, 7, ink)
        rect(x + b * 0.46, y + r, 6, 50, ink)
        if (i === 1 || i === 3)
          for (let k = 0; k < 3; k++)
            rect(x + 14, y + r + k * 9, b - 42, 4, trim)
      }
    }
    rect(0, h - 643, w, 12, ink)
    rect(0, h - 630, w, 8, trim)
    rect(0, h - 610, w, 163, ink)
    rect(12, h - 601, w - 24, 146, A)
    const typeface = i === 1 || i === 3 ? 'Georgia' : 'Arial'
    text(name, 516, h - 512, 137, '#132d2caa', 930, typeface)
    text(name, 510, h - 518, 137, paper, 930, typeface)
    rect(0, h - 447, w, 448, ink)
    for (const x of [35, 626]) {
      rect(x, h - 367, 362, 335, trim)
      rect(x + 6, h - 361, 350, 323, ink)
      rect(x + 14, h - 353, 334, 267, blue)
      for (let k = 0; k < 9; k++) rect(x + 14, h - 353 + k * 7, 334, 3, ink)
      rect(x + 157, h - 350, 8, 55, ink)
      rect(x + 133, h - 301, 56, 14, gold)
      rect(x + 18, h - 104, 328, 9, paper)
      for (let k = 0; k < 12; k++) {
        const a = rand() * 37 + 14
        rect(
          x + 22 + k * 26,
          h - 104 - a,
          20,
          a,
          [red, teal, gold, paper][k % 4],
        )
      }
      c.save()
      c.translate(x + 75, h - 354)
      c.transform(1, 0, -0.28, 1, 0, 0)
      rect(0, 0, 33, 242, '#fef6d62b')
      rect(45, 0, 8, 242, '#fef6d62b')
      c.restore()
    }
    rect(414, h - 370, 196, 355, paper)
    rect(424, h - 358, 176, 340, ink)
    rect(442, h - 339, 140, 210, body)
    rect(450, h - 322, 124, 177, blue)
    rect(455, h - 259, 114, 45, paper)
    text('OPEN', 512, h - 235, 31, ink)
    dot(570, h - 159, 8, gold)
    text(tag, 512, h - 407, 41, paper, 800)
    for (let j = 0; j < 9700; j++)
      rect(rand() * w, rand() * h, rand() * 5, rand() * 3, '#f6ebce44')
  })
}
