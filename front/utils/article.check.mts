// node utils/article.check.mts — self-check for the article helpers
import assert from 'node:assert/strict'
import { urling, figureNumbers, youtubeId } from './article.ts'

assert.equal(urling('see https://a.org/x.'), 'see <a href="https://a.org/x" target="_blank">https://a.org/x</a>.')
// Word hyperlink in a caption: untouched apart from the new tab (this used to nest a link inside the href)
assert.equal(
  urling('by <a href="https://www.instagram.com/x/" rel="noreferrer">@x</a>, @y'),
  'by <a target="_blank" href="https://www.instagram.com/x/" rel="noreferrer">@x</a>, @y'
)
assert.equal(urling('<a href="https://a.org">https://a.org</a>'), '<a target="_blank" href="https://a.org">https://a.org</a>')
assert.equal(urling('<a href="#footnote-ref-2">↑</a>'), '<a href="#footnote-ref-2">↑</a>')
assert.equal(urling('<li>https://a.org</li>'), '<li><a href="https://a.org" target="_blank">https://a.org</a></li>')
assert.equal(urling(), '')

const one = { type: 'image' }, g1 = {}, g2 = {}, two = { type: 'image' }
const n = figureNumbers([one, { type: 'text' }, { type: 'gallery', content: { images: [g1, g2] } }, two])
assert.deepEqual([n.get(one), n.get(g1), n.get(g2), n.get(two)], [1, 2, 3, 4])

assert.equal(youtubeId('https://www.youtube.com/watch?v=J7339fEwXoU'), 'J7339fEwXoU')
assert.equal(youtubeId('https://youtu.be/J7339fEwXoU?t=3'), 'J7339fEwXoU')
assert.equal(youtubeId('https://vimeo.com/1'), undefined)
console.log('ok')
