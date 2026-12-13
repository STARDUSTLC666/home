// Shared by the live orbit and the Remotion composition. Coordinates are in planet radii.
const tau = 2 * Math.PI
function noiseSource() {
  let seed = 523
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const palettes = [
  ['#a6f8ff', '#457be0', '#3a297e', '#f28fbc', '#fff0c3'],
  ['#ffeec8', '#ee8560', '#792857', '#ec8965', '#ffeac9'],
  ['#b5ffef', '#2095ab', '#123e66', '#56dacf', '#f7ffdc'],
]

function radial(ctx, x, y, r, stops) {
  const fill = ctx.createRadialGradient(x, y, 0, x, y, r)
  for (const [at, c] of stops) fill.addColorStop(at, c)
  ctx.fillStyle = fill
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function flare(ctx, x, y, r, color) {
  radial(ctx, x, y, r, [
    [0, '#fff'],
    [0.05, color],
    [0.22, color + '60'],
    [1, color + '00'],
  ])
  ctx.fillStyle = '#fff8eb'
  ctx.beginPath()
  ctx.moveTo(x - r * 0.34, y)
  ctx.quadraticCurveTo(x, y - 1, x, y - r * 0.57)
  ctx.quadraticCurveTo(x, y, x + r * 0.34, y)
  ctx.quadraticCurveTo(x, y + 1, x, y + r * 0.57)
  ctx.quadraticCurveTo(x, y, x - r * 0.34, y)
  ctx.fill()
}

// Bake the atmosphere and the bands of cloud once per palette, independent of the camera.
function planetTexture(colors) {
  const map = document.createElement('canvas')
  map.width = map.height = 900
  const c = map.getContext('2d')
  const random = noiseSource()
  c.translate(450, 450)
  c.beginPath()
  c.arc(0, 0, 447, 0, tau)
  c.clip()
  radial(c, -273, -364, 1080, [
    [0, '#fffcf4'],
    [0.09, colors[0]],
    [0.25, colors[1]],
    [0.47, colors[2]],
    [0.7, '#0b0a28'],
    [1, '#020714'],
  ])
  c.globalCompositeOperation = 'soft-light'
  for (let i = 0; i < 840; i++) {
    const y = random() * 920 - 460
    const wave = 5 + 6 * Math.sin(0.024 * y)
    c.strokeStyle = random() > 0.52 ? '#ffe3cd' : '#120c37'
    c.globalAlpha = 0.035 + random() * 0.17
    c.lineWidth = 0.6 + 8 * random() ** 4
    c.beginPath()
    for (let x = -460; x < 466; x += 5) {
      const dy = wave * Math.sin(x * 0.014 + y * 0.025) + Math.sin(x * 0.034 + y * 0.052) * 3
      c.lineTo(x, y + dy + 60 * Math.cos(0.0035 * x) * (1 - (y * y) / 270000) + random() * 2)
    }
    c.stroke()
  }
  c.globalAlpha = 1
  c.globalCompositeOperation = 'source-over'
  radial(c, 178, 237, 728, [
    [0, '#030419'],
    [0.54, '#080624fa'],
    [0.76, '#120b3cad'],
    [1, '#131b4a00'],
  ])
  radial(c, 0, 0, 450, [
    [0, '#08082100'],
    [0.72, '#08082100'],
    [0.96, colors[1] + '32'],
    [0.99, colors[0] + '65'],
    [1, '#fff'],
  ])
  return map
}

export function createOrbit(canvas) {
  const c = canvas.getContext('2d', { alpha: false })
  const rand = noiseSource()
  const dust = Array.from({ length: 900 }, () => [
    rand() * 1500 - 750,
    rand() * 900 - 450,
    rand(),
    rand() * tau,
  ])
  const bands = [
    [1.23, 1.27],
    [1.35, 1.53],
    [1.56, 1.98],
    [2.08, 2.23],
    [2.32, 2.41],
    [2.56, 2.59],
    [2.69, 2.92],
  ]
  const rings = Array.from({ length: 5400 }, (_, i) => {
    const b = [0, 1, 1, 2, 2, 2, 2, 2, 3, 3, 4, 5, 6][i % 13]
    const [a, z] = bands[b]
    const r = a + (z - a) * rand()
    return {
      r,
      phase: rand() * tau,
      rate: 0.85 / Math.pow(r, 1.5),
      h: (rand() - 0.5) * 0.032,
      color: [0, 1, 0, 3, 4, 0, 1][b],
      alpha: 0.24 + rand() * 0.76,
      size: 0.5 + rand() ** 6 * 2.4,
    }
  })
  let texture, lastPalette
  return (t, { angle = -0.32, elevation = 0.34, scale = 1, x = 0, y = 0, palette = 0 } = {}) => {
    const colors = palettes[palette]
    if (palette !== lastPalette) {
      texture = planetTexture(colors)
      lastPalette = palette
    }
    c.setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0)
    c.fillStyle = '#04051a'
    c.fillRect(0, 0, 1280, 720)
    radial(c, 380 + x, 123, 670, [
      [0, colors[2] + '79'],
      [0.58, colors[1] + '24'],
      [1, '#0c063400'],
    ])
    radial(c, 1140, 693, 600, [
      [0, colors[3] + '24'],
      [1, '#17073500'],
    ])
    c.save()
    c.translate(640, 360)
    for (const [sx, sy, s, phase] of dust) {
      const px = sx + Math.sin(t * 0.18) * s * 24,
        py = sy - Math.sin(t * 0.22) * s * 32
      c.globalAlpha = 0.42 + Math.sin(phase + t * (s + 0.3)) * 0.31
      c.fillStyle = '#fff'
      c.fillRect(px, py, 0.45 + s * 1.4, 0.45 + s * 1.4)
      if (s > 0.992) flare(c, px, py, 14, colors[0])
    }
    c.globalAlpha = 1
    c.translate(x, y)
    c.rotate(angle)
    c.scale(scale, scale)
    radial(c, -30, -52, 340, [
      [0, colors[0]],
      [0.33, colors[1] + '69'],
      [1, colors[1] + '00'],
    ])
    const sn = Math.sin(elevation),
      cs = Math.cos(elevation)
    const orbit = (radius, phi, height = 0) => {
      const d = radius * Math.sin(phi),
        z = d * cs - height * sn,
        k = 9 / (9 - z)
      return [151 * k * radius * Math.cos(phi), 151 * k * (d * sn + height * cs), z, k]
    }
    const pointAt = rings.map((p) => orbit(p.r, p.phase + p.rate * t, p.h))
    for (const front of [false, true]) {
      if (front) {
        c.drawImage(texture, -152, -152, 304, 304)
        c.globalCompositeOperation = 'lighter'
        flare(c, -86, -124, 72, colors[0])
        c.globalCompositeOperation = 'source-over'
      }
      c.globalCompositeOperation = 'lighter'
      // Thin orbital arcs in perspective. The planet hides the rear half.
      for (const [lo, hi] of bands) {
        for (let r = lo; r < hi; r += 0.014) {
          c.strokeStyle = r < 2 ? colors[0] : colors[3]
          c.globalAlpha = 0.06 + 0.055 * Math.cos(390 * r)
          c.lineWidth = 1.3
          c.beginPath()
          for (let j = 0; j <= 100; j++) {
            const [u, v] = orbit(r, Math.PI * (j / 100 + (front ? 0 : 1)))
            c.lineTo(u, v)
          }
          c.stroke()
        }
      }
      let lastColor = -1
      for (let i = 0; i < rings.length; i++) {
        const [u, v, z, k] = pointAt[i]
        if (z >= 0 !== front) continue
        const p = rings[i]
        if (p.color !== lastColor) c.fillStyle = colors[(lastColor = p.color)]
        const w = p.size * k
        c.globalAlpha = p.alpha * (0.74 + 0.26 * Math.cos(t * 2 + p.phase))
        c.fillRect(u, v, w, w)
      }
      c.globalAlpha = 1
      for (const [r, start, tint] of [
        [2.56, 1.1, 3],
        [1.96, 3.64, 0],
        [2.95, 5.12, 4],
      ]) {
        const phi = start + (1.4 * t) / r ** 1.5
        const [u, v, z, k] = orbit(r, phi)
        if (z >= 0 !== front) continue
        flare(c, u, v, 26 * k, colors[tint])
        for (let n = 1; n < 32; n++) {
          const [a, b] = orbit(r, phi - n * 0.009)
          c.globalAlpha = 1 - n / 32
          c.fillStyle = colors[tint]
          c.fillRect(a, b, 2 * k, 1.3 * k)
        }
        c.globalAlpha = 1
      }
      c.globalCompositeOperation = 'source-over'
    }
    c.restore()
  }
}
