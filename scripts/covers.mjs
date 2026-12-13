import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
const output = fileURLToPath(new URL('../assets/', import.meta.url))
fs.mkdirSync(output, { recursive: true })
function write(name, text) {
  fs.writeFileSync(output + name + '.svg', text)
}
const line = (d, color, width = 1, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}"/>`
// Reproducible thumbnails for the searchable index.
const palettes = {
  ppt: ['#ffe3ce', '#ffab88', '#e75034', '#9b2d2b'],
  email: ['#dff4ff', '#88bfff', '#427bea', '#253f9f'],
  remotion: ['#e3dbff', '#b5a1fb', '#8159db', '#4930ac'],
  calendar: ['#d6f8ed', '#89d3c3', '#22a290', '#135e68'],
  cite: ['#dee9ff', '#acbcfa', '#566add', '#323581'],
  voice: ['#ffe4f3', '#f1a4bd', '#ee477c', '#aa315e'],
  rss: ['#fff0cb', '#ffca72', '#f29323', '#ad4f05'],
  hyperframes: ['#d2eeff', '#86c9dc', '#339eb5', '#155378'],
  ffmpeg: ['#d8faf0', '#7dd3bd', '#198e78', '#0b584e'],
  dream: ['#ffe4f1', '#eca3d3', '#aa4eab', '#56337d'],
}
const box = (x, y, w, h, r, color, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" ${extra}/>`
const path = (d, c, extra = '') => `<path d="${d}" fill="${c}" ${extra}/>`
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const bars = (x, y, widths, gap = 20, height = 7, color = '#c6d5ef') =>
  widths.map((w, i) => box(x, y + gap * i, w, height, height / 2, color)).join('')
const grad = (id, a, b, dir = '1') =>
  `<linearGradient id="${id}" x2="${dir}" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const glint = (x, y, s, c = 'white') =>
  `<g transform="translate(${x} ${y}) scale(${s})">${path('M-14 0Q-1 -1 0 -17Q1 -1 14 0Q1 1 0 17Q-1 1-14 0', c)}</g>`
const tilt = (d, content, cx = 320, cy = 192) => `<g transform="rotate(${d} ${cx} ${cy})">${content}</g>`
const art = 'url(#art)',
  paper = 'url(#paper)',
  soft = 'url(#soft)',
  ink = '#1a204a',
  white = '#fffdf8'
function cover(id, content) {
  const [a, b, c, d] = palettes[id]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="384" viewBox="0 0 640 384">
  <defs>
    ${grad('base', a, b)}${grad('art', c, d)}${grad('soft', a, c)}${grad('paper', '#fff', '#f1f5ff')}
    <filter id="shadow" x="-65%" y="-55%" width="230%" height="250%">
      <feDropShadow dx="0" dy="22" stdDeviation="16" flood-color="${d}" flood-opacity=".29"/>
      <feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="${d}" flood-opacity=".14"/>
    </filter>
    <pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.4" fill="${c}" opacity=".24"/>
    </pattern>
    <clipPath id="crop">${box(0, 0, 640, 384, 23, 'white')}</clipPath>
  </defs>
  <g clip-path="url(#crop)">
    ${box(0, 0, 640, 384, 0, 'url(#base)')}
    <circle cx="575" cy="398" r="265" fill="${c}" opacity=".1"/>
    <circle cx="5" cy="-56" r="273" fill="white" opacity=".18"/>
    ${box(0, 0, 640, 384, 0, 'url(#grid)')}
    <g fill="none" stroke="#fff" stroke-width="1.6" opacity=".68" transform="rotate(-13 320 192)">
      <ellipse cx="320" cy="192" rx="270" ry="108"/>
      <ellipse cx="320" cy="192" rx="325" ry="146" stroke-dasharray="5 9"/>
    </g>
    ${glint(99, 99, 1.18)}${glint(545, 260, 0.91)}${dot(114, 287, 5, white)}${dot(506, 52, 5, white)}
    <g filter="url(#shadow)">${content(c, d, b)}</g>
  </g>
</svg>\n`
}
function ppt(c, d, b) {
  return (
    tilt(10, box(178, 87, 303, 214, 14, '#c55042')) +
    tilt(3, box(170, 79, 310, 216, 14, '#ffba89', 'stroke="#fff1d7" stroke-width="4"')) +
    tilt(
      -8,
      `${box(149, 79, 318, 211, 13, paper)}
      <defs><clipPath id="slide">${box(159, 89, 298, 191, 8, 'white')}</clipPath>
      ${grad('sunset', '#ff7553', '#ffdeb4', '0')}</defs>
      <g clip-path="url(#slide)">${box(156, 88, 305, 198, 5, 'url(#sunset)')}
      ${dot(365, 183, 53, '#fff1be')}
      ${path('M148 243L254 167L322 220L368 195L460 259V300H148Z', '#e66040')}
      ${path('M150 255L249 214L321 241L409 184L480 228V285H150Z', '#aa3d3a')}
      ${path('M140 256Q244 212 335 251T469 245V286H140Z', '#5c2e4b')}
      ${bars(185, 116, [99, 64], 19, 10, '#fffde9')}${glint(395, 123, 0.7)}
      </g>
      ${box(374, 224, 112, 77, 12, white)}${box(394, 259, 14, 26, 4, b)}${box(423, 249, 14, 36, 4, '#ff905b')}${box(452, 237, 14, 48, 4, c)}`,
    )
  )
}
function email(c, d, b) {
  return (
    tilt(
      7,
      `
    ${path('M181 147L295 56Q310 43 325 56L450 147V264H181Z', art)}
    ${tilt(-15, box(209, 88, 200, 177, 10, paper) + bars(236, 117, [53, 139, 130, 92], 20, 6) + box(350, 102, 44, 38, 4, '#ffad73') + glint(372, 121, 0.8))}
    ${path('M180 145L315 218L450 145V281Q450 298 433 298H197Q180 298 180 281Z', art)}
    ${path('M180 146L317 225L185 291Q180 288 180 277Z', '#628ff5')}
    ${path('M181 289L303 203Q314 195 325 203L448 289Q445 299 431 299H196Q185 299 181 289Z', soft)}
    ${line('M187 287L303 203Q314 195 325 203L443 287', '#eef6ff', 3)}
    ${dot(315, 209, 24, '#315bc6')}${glint(315, 208, 1.05)}
  `,
    ) +
    tilt(
      -6,
      `${path('M394 126L533 76L488 182L458 149L435 179L437 142Z', white)}
    ${path('M437 142L533 76L458 149L435 179Z', '#94c4ff')}
    ${path('M458 149L435 179L469 160Z', d)}`,
    )
  )
}
function remotion(c, d) {
  return tilt(
    -6,
    `
    ${box(177, 114, 280, 191, 15, ink)}
    ${box(177, 113, 280, 37, 4, '#312e63')}
    ${repeat(5, (i) => path('M' + (206 + i * 53) + ' 114h25l-22 36h-25Z', paper))}
    ${tilt(-9, box(174, 79, 285, 34, 7, ink) + repeat(5, (i) => path('M' + (184 + i * 54) + ' 79h25l23 34h-25Z', paper)), 177, 111)}
    ${dot(192, 109, 15, '#686392')}${dot(192, 109, 7, white)}
    ${box(188, 162, 258, 132, 9, art)}
    ${path('M301 195Q292 190 292 201V257Q292 268 302 262L352 233Q361 228 351 223Z', paper)}
    ${box(395, 248, 96, 58, 14, white)}
    ${repeat(9, (i) => {
      const h = [13, 25, 17, 34, 18, 29, 24, 12, 7][i]
      return box(411 + i * 7.5, 277 - h / 2, 4.3, h, 2, c)
    })}`,
  )
}
function calendar(c, d, b) {
  return tilt(
    -6,
    `
    ${box(191, 77, 258, 226, 24, d)}${box(191, 70, 258, 223, 22, paper)}
    ${path('M191 91Q191 70 213 70H427Q449 70 449 92V135H191Z', art)}
    ${[244, 396].map((x) => dot(x, 90, 14, d) + box(x - 7, 51, 14, 46, 7, ink)).join('')}
    ${repeat(15, (i) => box(219 + (i % 5) * 42, 156 + Math.floor(i / 5) * 39, 29, 24, 6, i === 6 ? c : i === 1 || i === 8 ? b : '#dbe6f0'))}
    ${dot(432, 256, 55, d)}${dot(432, 252, 55, c)}${dot(432, 252, 44, white)}
    ${line('M432 225V252L455 264', d, 8)}`,
  )
}
function cite(c, d, b) {
  return (
    tilt(
      -9,
      box(198, 71, 230, 237, 13, art) +
        box(211, 68, 224, 232, 12, paper) +
        box(238, 99, 91, 13, 5, c) +
        bars(238, 140, [167, 154, 122, 166, 119, 134, 96], 16, 6) +
        path('M362 67h43v87l-21-19-22 19Z', '#ffc363'),
    ) +
    tilt(
      -9,
      line('M418 255l46 63', ink, 21) +
        dot(384, 221, 69, ink) +
        dot(384, 221, 58, '#cfebff') +
        path(
          'M346 242V219Q346 201 365 194L371 203Q357 209 357 219H373V242ZM389 242V219Q389 201 408 194L414 203Q400 209 400 219H416V242Z',
          d,
        ),
    )
  )
}
function voice(c, d, b) {
  return `${box(194, 135, 252, 120, 60, art)}
    ${repeat(25, (i) => {
      const h = [
        8, 34, 47, 26, 12, 65, 34, 12, 8, 9, 15, 18, 9, 35, 14, 9, 12, 28, 58, 74, 28, 45, 15, 23, 8,
      ][i]
      return box(210 + i * 9, 196 - h / 2, 4, h, 2, white)
    })}
    ${box(263, 57, 114, 196, 57, white)}
    ${box(274, 68, 92, 165, 46, '#ffb0c4')}
    ${repeat(6, (i) => box(295, 97 + i * 17, 50, 7, 4, d))}
    ${line('M247 176v23a73 73 0 0 0 146 0v-23', ink, 14)}
    ${box(313, 273, 14, 41, 3, ink)}${box(258, 307, 124, 12, 6, ink)}`
}
function rss(c, d, b) {
  return (
    tilt(
      8,
      box(211, 86, 234, 217, 16, d) +
        box(218, 78, 220, 213, 15, paper) +
        bars(330, 115, [79, 79, 79, 54], 16, 6),
    ) +
    tilt(
      -8,
      box(170, 90, 227, 194, 13, paper) +
        box(188, 109, 108, 77, 6, c) +
        dot(211, 164, 7, white) +
        line('M206 143A28 28 0 0 1 234 171M206 124A47 47 0 0 1 253 171', white, 8) +
        bars(315, 116, [61, 48, 54, 31], 18, 8, ink) +
        bars(192, 208, [176, 168, 148, 112], 14, 6),
    ) +
    dot(449, 249, 46, art) +
    glint(449, 249, 1.7)
  )
}
function hyperframes(c, d, b) {
  return tilt(
    -5,
    box(165, 86, 304, 206, 15, ink) +
      box(165, 86, 304, 35, 11, paper) +
      [c, b, d].map((fill, i) => dot(189 + i * 19, 104, 5, fill)).join('') +
      line('M263 156l-48 44 48 44M368 156l48 44-48 44M338 148l-45 104', b, 13) +
      box(392, 234, 90, 70, 14, art) +
      path('M426 250l31 18-31 18Z', white),
  )
}
function ffmpeg(c, d, b) {
  return tilt(
    -6,
    box(151, 86, 334, 212, 24, ink) +
      box(166, 103, 304, 54, 9, art) +
      box(166, 168, 144, 47, 8, '#55cca6') +
      box(319, 168, 151, 47, 8, paper) +
      box(166, 226, 304, 52, 8, '#27445a') +
      repeat(38, (i) => {
        const h = 5 + 30 * Math.abs(Math.sin(i * 0.72) * Math.cos(i / 4))
        return box(180 + i * 7.4, 252 - h / 2, 4, h, 2, b)
      }) +
      repeat(7, (i) => box(180 + i * 40, 115, 30, 29, 4, b)) +
      box(287, 88, 5, 199, 2, '#ffcb74') +
      path('M273 82h33v14l-16 14-17-14Z', '#ffcb74') +
      dot(455, 248, 58, paper) +
      path('M425 220l30 28-30 28v-17l12-11-12-11ZM453 220l30 28-30 28v-17l12-11-12-11Z', c),
  )
}
function dream(c, d, b) {
  return tilt(
    -6,
    box(181, 126, 260, 184, 18, d) +
      box(181, 110, 260, 190, 18, paper) +
      box(181, 91, 260, 194, 18, art) +
      box(210, 91, 9, 194, 0, '#ffffff54') +
      path('M352 232h43v87l-21-18-22 18Z', '#ffc484') +
      path('M339 118a65 65 0 1 0 52 90 59 59 0 0 1-52-90Z', '#ffde96') +
      glint(385, 151, 1.45) +
      glint(270, 129, 0.64) +
      glint(470, 74, 1.9) +
      dot(419, 124, 5, white),
  )
}
const illustrations = { ppt, email, remotion, calendar, cite, voice, rss, hyperframes, ffmpeg, dream }

for (const [id, draw] of Object.entries(illustrations)) write(id, cover(id, draw))
