import { createOrbit } from './orbit.js'

const $ = (selector) => document.querySelector(selector)
const root = document.documentElement
const modes = [...document.querySelectorAll('[data-mode]')]
const player = $('#film video')
const play = $('#play-film')
player.onclick = () => {
  if (!player.controls) play.click()
}
play.onclick = async () => {
  try {
    player.controls = true
    await player.play()
    player.focus({ preventScroll: true })
  } catch (error) {
    if (error.name === 'AbortError' && player.paused) return
    play.hidden = true
    $('#film .notes p').textContent = '浏览器无法播放这段短片，可以下载 MP4 在本机观看。'
  }
}
player.addEventListener('play', () => {
  play.hidden = true
})
player.addEventListener('ended', () => {
  player.controls = false
  play.hidden = false
  player.load()
})

const stories = [
  $('#page-story').textContent,
  '00–03 秒。先只露出行星的一角，让观众看见大气层边缘的光。',
  '03–06 秒。拉远镜头，抬高视角。近处的粒子越过星球，远处的粒子被球体挡住。',
  '06–09 秒。内圈转得快，外圈转得慢。七条环带上的光点慢慢错开。',
  '09–12 秒。星球移到右侧，左边留给片名。最后一个音落下时，画面渐暗。',
]
const slide = $('#enlarge-slide img')
let page = 0
function turnPage(delta) {
  page = Math.max(0, Math.min(stories.length - 1, page + delta))
  slide.src = 'examples/slide-' + (page + 1) + '.jpg'
  slide.alt = '星环分镜稿，第 ' + (page + 1) + ' 页'
  $('#page-story').textContent = stories[page]
  $('#page-number').textContent = page + 1 + ' / ' + stories.length
  $('#back-page').disabled = page === 0
  $('#next-page').disabled = page === stories.length - 1
  if ($('#zoom').open) {
    $('#zoom img').src = slide.src
    $('#zoom img').alt = slide.alt
  }
}
$('#back-page').onclick = () => turnPage(-1)
$('#next-page').onclick = () => turnPage(1)
$('#enlarge-slide').onclick = () => {
  const full = $('#zoom img')
  full.src = slide.src
  full.alt = slide.alt
  $('#zoom').showModal()
}
document.addEventListener('keydown', (e) => {
  if ($('#slides').hidden || $('#detail').open || !e.target.closest('#showcase, #zoom')) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    turnPage(e.key === 'ArrowLeft' ? -1 : 1)
  }
})

const canvas = $('#orbit canvas')
const slider = $('#angle')
const button = $('#orbit-toggle')
const tints = [...document.querySelectorAll('.tints button')]
let draw,
  last = 0,
  clock = 0,
  frame,
  visible = false,
  palette = 0
let paused = root.dataset.paused === 'true'
function paint() {
  draw ||= createOrbit(canvas)
  draw(clock, { angle: (Number(slider.value) * Math.PI) / 180, palette, elevation: 0.39 })
}
function step(time) {
  if (!last || time - last >= 1000 / 31) {
    if (last) clock += Math.min(time - last, 80) / 1000
    last = time
    paint()
  }
  frame = requestAnimationFrame(step)
}
function update() {
  cancelAnimationFrame(frame)
  last = 0
  button.setAttribute('aria-label', paused ? '继续旋转' : '暂停旋转')
  button.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause')
  if (document.hidden || document.querySelector('dialog[open]')) {
    if (!player.paused) player.pause()
    return
  }
  if (!visible || $('#orbit').hidden) return
  if (paused) paint()
  else frame = requestAnimationFrame(step)
}
button.onclick = () => {
  paused = !paused
  update()
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  update()
}).observe(canvas)
new MutationObserver(() => {
  paused = root.dataset.paused === 'true'
  update()
}).observe(root, { attributes: true, attributeFilter: ['data-paused'] })
for (const dialog of document.querySelectorAll('dialog')) {
  new MutationObserver(update).observe(dialog, { attributes: true, attributeFilter: ['open'] })
}
document.addEventListener('visibilitychange', update)
tints.forEach((button, index) => {
  button.onclick = () => {
    palette = index
    tints.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)))
    paint()
  }
})
slider.oninput = () => {
  $('#degrees').textContent = slider.value + '°'
  paint()
}
let drag
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  canvas.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, angle: Number(slider.value) }
}
canvas.onpointermove = (e) => {
  if (!drag || !canvas.hasPointerCapture(e.pointerId)) return
  slider.value = String(Math.round(drag.angle + ((e.clientX - drag.x) * 150) / canvas.clientWidth))
  slider.oninput()
}
canvas.onlostpointercapture = () => {
  drag = null
}

function choose(mode) {
  if (mode !== 'film') player.pause()
  for (const tab of modes) {
    const active = tab.dataset.mode === mode
    tab.setAttribute('aria-pressed', String(active))
    document.getElementById(tab.dataset.mode).hidden = !active
  }
  update()
}
for (const tab of modes) {
  tab.onclick = () => {
    choose(tab.dataset.mode)
    history.replaceState(null, '', '#' + tab.dataset.mode)
    // A tap while the anchor is still scrolling can leave only the tab bar in view.
    const panel = $('#showcase')
    const top = panel.getBoundingClientRect().top
    if (top < 0 || top > Math.max(32, innerHeight - panel.offsetHeight)) {
      panel.scrollIntoView({ behavior: 'instant' })
    }
  }
}
function syncMode() {
  const hash = location.hash.slice(1)
  if (modes.some((tab) => tab.dataset.mode === hash)) {
    choose(hash)
    $('#showcase').scrollIntoView({ behavior: 'instant' })
  }
}
window.addEventListener('hashchange', syncMode)
syncMode()
