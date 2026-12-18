import test from 'node:test'
import assert from 'node:assert/strict'
import { rearrangeImages, websiteReview, tierReview } from '../src/pages/websiteReview.ts'

test('missing tiers are distinct from changed prices', () => {
  const a = { quantity: 100, price: 8 }, b = { quantity: 500, price: 7 }
  assert.match(tierReview([], [a]), /未列出/)
  assert.match(tierReview([a], []), /未保留/)
  assert.equal(tierReview([a,b], [b,a]), '')
  assert.equal(tierReview([a,b], [{ ...a, price: 9 }, { quantity: 200, price: 8 }]),
    '草稿新增档位 ≥ 200；草稿缺少档位 ≥ 500；同档单价不同 ≥ 100')
})

const item = {
  title: 'Rubber roll', images: ['a','b','c'], websiteOptions: 'Red | 1\nBlue | 2\nGreen | 3',
  minimumOrderQuantity: 10, currency: 'USD', price: 5, tieredPrices: [],
  description: 'Flooring', unit: 'Square Meter', leadTimeDays: 7,
}

test('moving a photo preserves option associations and does not mutate the draft', () => {
  const next = rearrangeImages(item, 1, 0)
  assert.deepEqual(next.images, ['b','a','c'])
  assert.equal(next.websiteOptions, 'Red | 2\nBlue | 1\nGreen | 3')
  assert.deepEqual(rearrangeImages(next, 0, 1), item)
  assert.equal(item.images[0], 'a')
})

test('removed photo never silently points at its successor', () => {
  const next = rearrangeImages(item, 1, null)
  assert.equal(next.websiteOptions, 'Red | 1\nBlue |\nGreen | 2')
  assert.ok(websiteReview(next).notes.some(s => s.includes('序号无效')))
})

test('promoting a non-adjacent image swaps only its own and the cover references', () => {
  const next = rearrangeImages(item, 2, 0)
  assert.deepEqual(next.images, ['c','b','a'])
  assert.equal(next.websiteOptions, 'Red | 3\nBlue | 2\nGreen | 1')
})

test('price review sorts thresholds and catches missing coverage and increasing prices', () => {
  const check = tieredPrices => websiteReview({ ...item, tieredPrices }).pricingNotes
  assert.deepEqual(check([{quantity:20, price:3},{quantity:10, price:4}]), [])
  assert.equal(check([{quantity:20, price:3},{quantity:40, price:4}]).length, 2)
  assert.equal(check([{quantity:10, price:0}]).length, 1)
  assert.equal(check([{quantity:10, price:3},{quantity:10, price:3}]).length, 1)
})

test('width warnings distinguish malformed separators from normal decimals', () => {
  const check = Width => websiteReview({ ...item, attributes:{ Width } }).widthConflict
  assert.equal(check('1m,1.22m .1.25m'), true)
  assert.equal(check('1.22 M . 1.25 m'), true)
  assert.equal(check('1m, 1.22m, 1.25m'), false)
})
