import type { ProductDraft } from '../api'

export function websiteReview(item: ProductDraft & { hasDescription?: boolean }) {
  const checks: [string, boolean][] = [
    ['标题', !!item.title.trim()],
    ['主图', !!item.images[0]?.trim()],
    ['详情', item.hasDescription ?? !!item.description.trim()],
    ['起订量', item.minimumOrderQuantity > 0],
    ['单位', !!item.unit.trim()],
    ['交期', item.leadTimeDays > 0],
    ['价格', !!item.currency && (item.price > 0 || item.tieredPrices.some(t => t.quantity > 0 && t.price > 0))],
  ]
  const missing = checks.filter(([, ok]) => !ok).map(([name]) => name)
  const roll = /\brolls?\b/i.test(item.title)
  const conflict = roll && (item.websiteCategory
    ? item.websiteCategory !== 'rubber-rolls'
    : /grass|turf|lawn|\beva\b|tatami|taekwondo|judo|karate|martial|playground|dog ?bone|paver|brick|outdoor|track/i.test(item.title))
  const notes = [
    missing.length ? '待补充 ' + missing.join('、') : '',
    conflict ? '标题含 Roll，请核实分类' : '',
  ].filter(Boolean)
  return { score: Math.round(100 * (1 - missing.length / checks.length)), notes }
}
