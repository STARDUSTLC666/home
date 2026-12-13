import fs from 'node:fs'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
const dir = new URL('../', import.meta.url)
const read = (name) => fs.readFileSync(new URL(name, dir), 'utf8')
const { projects } = await import(
  'data:text/javascript;base64,' + Buffer.from(read('projects.js')).toString('base64')
)
const html = read('index.html')
const ids = new Set(projects.map((p) => p.id))
assert.equal(ids.size, projects.length)
const suite = projects.filter((p) => p.included)
assert.equal(suite.length, 18, 'Review suite membership before changing its size')
for (const p of projects) {
  assert.match(p.id, /^[a-z0-9-]+$/)
  assert.ok(['work', 'media', 'dev', 'hub'].includes(p.group))
  for (const item of [p.title, p.summary, p.description, p.tip, p.tags, p.lang]) assert.ok(item?.trim())
  if (p.pkg) assert.match(p.pkg, /^(?:@stardustlc[/])?[a-z0-9-]+$/)
  if (p.cover) {
    assert.equal(p.id, 'dsh-' + p.cover)
    assert.ok(read('assets/' + p.cover + '.svg').includes('<svg'))
    const image = fileURLToPath(new URL('screens/' + p.cover + '.png', dir))
    assert.ok(fs.statSync(image).size > 0)
  }
}
for (const [, href] of html.matchAll(/href="(#[^"]+)"/g)) {
  if (href.startsWith('#project/')) assert(ids.has(href.slice(9)), href)
  else assert(html.includes('id="' + href.slice(1) + '"'), href)
}
for (const [, url] of html.matchAll(
  /(?:href|src|poster)="((?:assets\/|examples\/|style\.css|app\.js|showcase\.js)[^"]*)"/g,
))
  assert(fs.statSync(new URL(url, dir)).isFile(), url)
const top = projects.filter((p) => p.stars)
assert.equal(top.length, 6)
for (const p of top) {
  assert(Number.isInteger(p.stars) && p.stars > 0)
  assert(read('assets/' + p.id.slice(4) + '.svg').includes('<svg'))
}
for (let page = 1; page <= 5; page++) {
  assert(fs.statSync(new URL('examples/slide-' + page + '.jpg', dir)).size > 0)
}
for (const [file, offset, signature] of [
  ['orbit.mp4', 4, 'ftyp'],
  ['orbit.pptx', 0, 'PK'],
]) {
  const buf = fs.readFileSync(new URL('examples/' + file, dir))
  assert.equal(buf.toString('ascii', offset, offset + signature.length), signature)
}
console.log(
  'Checked',
  projects.length,
  'projects,',
  suite.length,
  'included plugins and',
  projects.filter((p) => p.cover).length,
  'illustrations and screenshots.',
)
