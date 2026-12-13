import { projects } from './projects.js?v=orbit'

const $ = (selector) => document.querySelector(selector)
const github = 'https://github.com/STARDUSTLC666/'
const groups = { all: '全部', media: '影音与文稿', work: '办公与阅读', dev: '开发与桌面', hub: '插件套件' }
const repoIcons = {
  'dsh-suite': 'box',
  'dsh-blender-studio': 'model',
  'dsh-dingtalk': 'bell',
  'dsh-slack': 'chat',
  'dsh-codex-port': 'import',
  'dsh-sql': 'db',
  'dsh-docker': 'layers',
  'dsh-flakefinder': 'pulse',
  'dsh-minimal-ptc': 'terminal',
  'dsh-code-security': 'shield',
  'dsh-review': 'check',
  'deepseek-computer-use': 'cursor',
}
const create = (tag, text, className) => {
  const el = document.createElement(tag)
  if (text != null) el.textContent = text
  if (className) el.className = className
  return el
}
function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  svg.setAttribute('class', 'ico')
  svg.setAttribute('aria-hidden', 'true')
  use.setAttribute('href', '#i-' + id)
  svg.append(use)
  return svg
}
function action(text, fn, cls) {
  const btn = create('button', text, cls)
  btn.type = 'button'
  btn.addEventListener('click', fn)
  return btn
}
function external(label, href, cls) {
  const a = create('a', label, cls)
  a.href = href
  a.target = '_blank'
  a.rel = 'noreferrer noopener'
  return a
}
function store(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* Private browsing. */
  }
}

const html = document.documentElement
const dark = matchMedia('(prefers-color-scheme: dark)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const theme = $('#theme-toggle')
const motion = $('#motion-toggle')
function displayOptions() {
  const isDark = html.dataset.theme === 'dark'
  const paused = html.dataset.paused === 'true'
  theme.title = isDark ? '切换到浅色' : '切换到深色'
  motion.title = paused ? '播放网页动效' : '暂停网页动效'
  theme.setAttribute('aria-label', theme.title)
  motion.setAttribute('aria-label', motion.title)
}
let manualTheme = !!html.dataset.theme
html.dataset.theme ||= dark.matches ? 'dark' : 'light'
html.dataset.paused ||= String(reduced.matches)
theme.onclick = () => {
  manualTheme = true
  html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark'
  store('color-scheme', html.dataset.theme)
  displayOptions()
}
motion.onclick = () => {
  html.dataset.paused = String(html.dataset.paused !== 'true')
  store('stardust-motion', html.dataset.paused === 'true' ? 'off' : 'on')
  displayOptions()
}
dark.addEventListener('change', (e) => {
  if (!manualTheme) html.dataset.theme = e.matches ? 'dark' : 'light'
  displayOptions()
})
reduced.addEventListener('change', (e) => {
  html.dataset.paused = String(e.matches)
  displayOptions()
})
displayOptions()
const menu = $('#toggle-nav')
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? '收起菜单' : '展开菜单')
  $('#navlinks').classList.toggle('open', open)
  if (open) $('#navlinks a').focus({ preventScroll: true })
}
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) showMenu(false)
})
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('.nav')) showMenu(false)
})

const hero = $('.hero')
const scene = $('.scene')
new IntersectionObserver(([entry]) => {
  scene.classList.toggle('away', !entry.isIntersecting)
}).observe(hero)
document.addEventListener('visibilitychange', () => scene.classList.toggle('away-tab', document.hidden))

// A small, optional meteor shower on a tap in the illustration.
hero.addEventListener('click', (event) => {
  if (html.dataset.paused === 'true' || event.target.closest('nav,button,a') || !event.detail) return
  const bounds = scene.getBoundingClientRect()
  const y = event.clientY - bounds.top
  if (y > bounds.height * 0.72) return
  const shooting = create('div', null, 'wish')
  shooting.style.left = event.clientX - bounds.left + 'px'
  shooting.style.top = y + 'px'
  scene.querySelector('.wish')?.remove()
  scene.append(shooting)
  shooting.addEventListener('animationend', () => shooting.remove(), { once: true })
})

const gallery = $('#gallery')
const ranks = projects.filter((p) => p.stars)
function displayFeatured(rows) {
  const content = document.createDocumentFragment()
  for (const [index, p] of rows.entries()) {
    const el = $('#card').content.firstElementChild.cloneNode(true)
    el.href = '#project/' + p.id
    const img = el.querySelector('img')
    el.dataset.art = p.cover || 'code'
    if (p.cover) img.src = 'screens/' + p.cover + '.png'
    else img.replaceWith(icon(repoIcons[p.id]))
    el.querySelector('small').textContent =
      String(index + 1).padStart(2, '0') + ' / ' + (p.label || p.lang.toUpperCase())
    el.querySelector('h3').textContent = p.id
    el.querySelector('p').textContent = p.headline || p.title
    el.querySelector('.star-count b').textContent = p.count
    el.querySelector('.star-count').setAttribute('aria-label', p.count + ' 个 GitHub 星标')
    content.append(el)
  }
  gallery.replaceChildren(content)
}
displayFeatured(ranks.map((p) => ({ ...p, count: p.stars })).sort((a, b) => b.count - a.count))

const search = $('#repo-search')
const clear = $('#clear')
const repoList = $('#results')
let group = 'all'
const queryParams = () => new URL(location.href).searchParams
function loadFilters() {
  const params = queryParams()
  group = Object.hasOwn(groups, params.get('group')) ? params.get('group') : 'all'
  search.value = (params.get('q') || '').slice(0, 90)
  renderRows()
}
function changeFilters() {
  const url = new URL(location.href)
  const query = search.value.trim()
  if (query) url.searchParams.set('q', query)
  else url.searchParams.delete('q')
  if (group !== 'all') url.searchParams.set('group', group)
  else url.searchParams.delete('group')
  url.hash = 'ecosystem'
  history.replaceState(null, '', url)
  renderRows()
}
for (const [id, label] of Object.entries(groups)) {
  const button = action(label, () => {
    group = id
    changeFilters()
  })
  button.dataset.group = id
  $('#filters').append(button)
}
function renderRows() {
  const words = search.value.trim().toLowerCase().split(/\s+/)
  const found = projects.filter((p) => {
    const haystack = [p.id, p.title, p.summary, p.description, p.lang, p.pkg, p.tags, groups[p.group]]
      .join(' ')
      .toLowerCase()
    return (group === 'all' || p.group === group) && words.every((w) => haystack.includes(w))
  })
  for (const btn of $('#filters').children)
    btn.setAttribute('aria-pressed', String(btn.dataset.group === group))
  clear.hidden = !search.value
  $('#empty').hidden = found.length > 0
  $('#repo-count').textContent =
    found.length === projects.length ? `(${found.length})` : `${found.length} / ${projects.length}`
  const content = document.createDocumentFragment()
  for (const p of found) {
    const el = $('#item').content.firstElementChild.cloneNode(true)
    el.firstElementChild.href = '#project/' + p.id
    el.firstElementChild.dataset.kind = p.group
    const badge = el.querySelector('i')
    if (p.cover) {
      const img = create('img')
      img.alt = ''
      img.src = 'assets/' + p.cover + '.svg'
      badge.append(img)
    } else {
      badge.append(icon(repoIcons[p.id]))
    }
    el.querySelector('strong').append(p.title, create('code', p.id))
    el.querySelector('.abstract').textContent = p.summary
    content.append(el)
  }
  repoList.replaceChildren(content)
}
search.addEventListener('input', changeFilters)
clear.onclick = () => {
  search.value = ''
  changeFilters()
  search.focus({ preventScroll: true })
}
$('#reset').onclick = () => {
  group = 'all'
  clear.click()
}
loadFilters()

const detail = $('#detail')
const zoom = $('#zoom')
let lastTrigger = null,
  feedbackTimer
function notify(message) {
  const toast = $('.toast')
  clearTimeout(feedbackTimer)
  toast.textContent = message
  toast.hidden = false
  feedbackTimer = setTimeout(() => (toast.hidden = true), 2700)
}
async function copy(value, success) {
  try {
    await navigator.clipboard.writeText(value)
    notify(success)
  } catch {
    window.prompt('请手动复制', value)
  }
}
$('#share').onclick = () => copy(location.href, '项目链接已复制')

function installation(p) {
  const head = create('div', null, 'install')
  const tabs = create('div', null, 'selector')
  tabs.setAttribute('role', 'group')
  tabs.setAttribute('aria-label', 'DSH 安装环境')
  head.append(create('strong', '安装命令'), tabs)
  const shell = create('div', null, 'snippet')
  const command = create('code')
  const btn = action('复制', () => copy(command.textContent, '安装命令已复制'))
  btn.prepend(icon('copy'))
  shell.append(command, btn)
  const selectProfile = (key) => {
    for (const tab of tabs.children) tab.setAttribute('aria-pressed', String(tab.dataset.key === key))
    command.textContent = `dsh plugin --profile ${key} add ${p.pkg}`
  }
  for (const [key, label] of [
    ['desktop', '桌面版'],
    ['web', 'Web 版'],
  ]) {
    const tab = action(label, () => selectProfile(key))
    tab.dataset.key = key
    tabs.append(tab)
  }
  selectProfile('desktop')
  return [head, shell]
}
function preview(p) {
  const fig = create('figure')
  const img = create('img')
  img.src = 'screens/' + p.cover + '.png'
  const sheet = p.id === 'dsh-ffmpeg'
  img.alt = sheet ? 'FFmpeg 从短片《星环》提取的九格分镜总览' : p.title + '的 DeepSeek Harness 工作台'
  const enlarge = action(
    '',
    () => {
      const full = zoom.querySelector('img')
      full.src = img.src
      full.alt = img.alt
      zoom.showModal()
    },
    'screenshot',
  )
  enlarge.setAttribute('aria-label', sheet ? '放大分镜总览' : '放大工作台截图')
  enlarge.append(img, icon('expand'))
  const caption = sheet
    ? 'dsh-ffmpeg · 《星环》分镜总览'
    : p.id === 'dsh-dream'
      ? 'Dream 0.15.1 工作台 · 示例数据'
      : 'DSH Web 实际界面 · 示例数据'
  fig.append(enlarge, create('figcaption', caption))
  return fig
}
const readings = new Map()
function publicData(url) {
  if (!readings.has(url)) {
    readings.set(
      url,
      fetch(url, {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(5000),
      })
        .then((response) => {
          if (!response.ok) throw new Error(String(response.status))
          return response.json()
        })
        .catch(() => {
          readings.delete(url)
          return null
        }),
    )
  }
  return readings.get(url)
}
const repoURL = 'https://api.github.com/users/STARDUSTLC666/repos?type=owner&per_page=100'
async function refreshStars() {
  const data = await publicData(repoURL)
  if (!Array.isArray(data)) return
  const counts = new Map(data.map((r) => [r.name, r.stargazers_count]))
  if (!projects.every((p) => Number.isSafeInteger(counts.get(p.id)))) return
  const rows = projects
    .map((p) => ({ ...p, count: counts.get(p.id) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
  if (rows.every((p, i) => gallery.children[i]?.hash === '#project/' + p.id)) {
    rows.forEach((p, i) => {
      const badge = gallery.children[i].querySelector('.star-count')
      badge.querySelector('b').textContent = p.count
      badge.setAttribute('aria-label', p.count + ' 个 GitHub 星标')
    })
  } else if (!gallery.contains(document.activeElement)) displayFeatured(rows)
  else return
  $('#star-status').textContent = 'GitHub 星标'
}
refreshStars()
async function showActivity(p, scope) {
  // Use a single unauthenticated GitHub request across all dialogs.
  try {
    const repos = await publicData(repoURL)
    if (!Array.isArray(repos)) return
    const entry = repos.find((r) => r.name === p.id)
    if (!Number.isSafeInteger(entry?.stargazers_count)) return
    const stars = external(
      '★ ' + entry.stargazers_count.toLocaleString('zh-CN'),
      github + p.id + '/stargazers',
    )
    stars.setAttribute('aria-label', entry.stargazers_count + ' 个 GitHub 星标')
    scope.append(stars)
  } catch {
    /* Optional data. Offline navigation still works. */
  }
}
async function packageVersion(name, badge, scope) {
  // Fetch npm data only for a project the visitor has opened.
  const id = encodeURIComponent(name)
  try {
    const data = await publicData('https://registry.npmjs.org/' + id + '/latest')
    if (data?.name !== name || !/^\d+[.]\d+[.]\d+([+-].+)?$/.test(data.version)) return
    badge.textContent = 'npm · v' + data.version
    const stats = await publicData('https://api.npmjs.org/downloads/point/last-month/' + id)
    if (stats?.package !== name || !Number.isSafeInteger(stats.downloads)) return
    const days = (Date.parse(stats.end) - Date.parse(stats.start)) / 86400000 + 1
    if (days !== 30) return
    const count = create('span', '近 30 天下载 ' + stats.downloads.toLocaleString('zh-CN'))
    count.title = stats.start + ' – ' + stats.end
    scope.append(count)
  } catch {
    /* Keep the stable npm link. */
  }
}
function openProject(p) {
  $('#detail-repo').textContent = p.id
  const panel = $('.detail-body')
  const title = create('h2', p.title)
  title.id = 'detail-title'
  const info = create('div', null, 'scope')
  const label = !p.pkg ? '独立项目' : p.group === 'hub' ? '18 个插件' : p.included ? '套件已包含' : '单独安装'
  info.append(create('b', label), create('span', p.lang))
  if (p.pkg) {
    const npm = external('npm', 'https://www.npmjs.com/package/' + p.pkg)
    info.append(npm)
    packageVersion(p.pkg, npm, info)
  }
  showActivity(p, info)
  panel.replaceChildren(title, info, create('p', p.description))
  if (p.cover) panel.append(preview(p))
  panel.append(create('h3', '开始使用'), create('p', p.tip))
  if (p.pkg) panel.append(...installation(p))
  const actions = create('div', null, 'buttons')
  if (['dsh-remotion', 'dsh-ffmpeg', 'dsh-ppt'].includes(p.id)) {
    const slides = p.id === 'dsh-ppt'
    const sample = create('a', slides ? '翻阅分镜稿' : '观看短片', 'inline-link')
    sample.href = slides ? '#slides' : '#film'
    sample.onclick = () => {
      detail.close()
      lastTrigger = null
    }
    title.after(sample)
  }
  const repo = external('查看源码', github + p.id, 'btn solid')
  repo.prepend(icon('github'))
  repo.append(icon('external'))
  actions.append(repo)
  if (p.included) {
    const suite = create('a', '查看套件', 'btn outline')
    suite.href = '#project/dsh-suite'
    actions.append(suite)
  } else if (p.group === 'hub') {
    const list = create('details', null, 'included')
    list.append(create('summary', '套件包含的 18 个插件'))
    const links = create('div')
    for (const item of projects.filter((x) => x.included)) {
      const a = create('a', item.title)
      a.href = '#project/' + item.id
      links.append(a)
    }
    list.append(links)
    panel.append(list)
  }
  panel.append(actions)
  $('.toast').hidden = true
  if (!detail.open) detail.showModal()
  detail.scrollTop = 0
  $('#close').focus({ preventScroll: true })
}
function closeProject() {
  if (history.state?.fromGallery) return history.back()
  history.replaceState(null, '', location.pathname + location.search + '#ecosystem')
  detail.close()
  $('#ecosystem').scrollIntoView()
}
function syncProject() {
  const p = projects.find((item) => location.hash === '#project/' + item.id)
  if (zoom.open) zoom.close()
  if (p) openProject(p)
  else if (detail.open) {
    detail.close()
    lastTrigger?.focus({ preventScroll: true })
    lastTrigger = null
  }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#project/"]')
  if (!a || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return
  e.preventDefault()
  if (detail.open) history.replaceState(history.state, '', a.hash)
  else {
    lastTrigger = a
    history.pushState({ fromGallery: true }, '', a.hash)
  }
  syncProject()
})
document.addEventListener('keydown', (e) => {
  if (detail.open || zoom.open) return
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    showMenu(false)
    menu.focus()
  }
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && e.target !== search) {
    e.preventDefault()
    showMenu(false)
    search.focus({ preventScroll: true })
    $('#ecosystem').scrollIntoView()
  }
})
for (const d of [detail, zoom]) {
  const close = d === zoom ? () => zoom.close() : closeProject
  d.addEventListener('cancel', (e) => {
    e.preventDefault()
    close()
  })
  d.addEventListener('click', (e) => {
    if (e.target !== d) return
    const r = d.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close()
  })
}
$('#close').onclick = closeProject
$('#unzoom').onclick = () => zoom.close()
window.addEventListener('popstate', () => {
  const params = queryParams()
  if ((params.get('q') || '') !== search.value.trim() || (params.get('group') || 'all') !== group)
    loadFilters()
  syncProject()
})
syncProject()
