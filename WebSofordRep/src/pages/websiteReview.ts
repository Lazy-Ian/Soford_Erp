import type { PriceTier, ProductDraft } from '../api'

export function tierReview(snapshot: PriceTier[], draft: PriceTier[]) {
  if (!snapshot.length && draft.length) return '官网快照未列出阶梯明细，请按报价单核对草稿档位'
  if (snapshot.length && !draft.length) return '草稿未保留官网阶梯明细，请确认是否采用单价'
  const before = new Map(snapshot.map(t => [t.quantity, t.price]))
  const after = new Map(draft.map(t => [t.quantity, t.price]))
  const groups: [string, number[]][] = [
    ['草稿新增档位', [...after.keys()].filter(q => !before.has(q))],
    ['草稿缺少档位', [...before.keys()].filter(q => !after.has(q))],
    ['同档单价不同', [...before.keys()].filter(q => after.has(q) && before.get(q) !== after.get(q))],
  ]
  return groups.filter(([, values]) => values.length)
    .map(([name, values]) => name + ' ≥ ' + values.sort((a,b) => a-b).join('、≥ ')).join('；')
}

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
  const widthConflict = Object.values(item.attributes ?? {}).some(v => /\d\s*m\s*\.\s*\d+\.\d+\s*m\b/i.test(v || ''))
  const rows = (text?: string) => (text || '').split('\n').filter(line => line.trim()).map(line => line.split('|').map(s => s.trim()))
  const options = rows(item.websiteOptions)
  const titles = new Set(rows(item.websiteTranslations).filter(([, field, text]) => field === 'Title' && text).map(([lang]) => lang))
  const missingTitles = ['zh','es','pt','fr','de','ru','ar'].filter(lang => !titles.has(lang))
  const tiers = item.tieredPrices.filter(t => t.quantity > 0 && t.price > 0)
  const sorted = [...tiers].sort((a,b) => a.quantity - b.quantity)
  const pricingNotes = [
    tiers.length !== item.tieredPrices.length || tiers.some(t => !Number.isInteger(t.quantity)) ? '请检查阶梯数量和单价，数量须为正整数，价格须大于零' : '',
    sorted.some((t,i) => i > 0 && t.price > sorted[i-1].price) ? '较高数量档的单价反而上升，请核对' : '',
    new Set(tiers.map(t => t.quantity)).size !== tiers.length ? '阶梯起订数量重复' : '',
    sorted.length && sorted[0].quantity > item.minimumOrderQuantity ? '首档价格未覆盖起订量，请确认报价范围' : '',
    !Number.isInteger(item.minimumOrderQuantity) || item.minimumOrderQuantity <= 0 ? '起订量须为正整数' : '',
  ].filter(Boolean)
  const notes = [
    ...pricingNotes,
    new Set(item.images.map(url => url.trim())).size !== item.images.length ? '图片地址重复，请核对主图与规格图' : '',
    missing.length ? '待补充 ' + missing.join('、') : '',
    conflict ? '标题含 Roll，请核实分类' : '',
    widthConflict ? '宽度分隔符异常，请核对原始规格' : '',
    options.some(([name, image, extra]) => !name || extra != null || !/^\+?\d+$/.test(image) || +image < 1 || +image > Math.min(6,item.images.length)) ? '规格名称或对应图片序号无效' : '',
    new Set(options.map(([name]) => name)).size !== options.length ? '规格名称重复' : '',
  ].filter(Boolean)
  return { score: Math.round(100 * (1 - missing.length / checks.length)), notes, pricingNotes, widthConflict, conflict, missingTitles, optionCount: options.length, tierCount: tiers.length }
}

// Website option numbers are one-based. Preserve the image, even when URLs repeat.
export function rearrangeImages(item: ProductDraft, index: number, target: number | null) {
  const order = item.images.map((_, i) => i)
  if (target === null) order.splice(index, 1)
  else [order[index], order[target]] = [order[target], order[index]]
  const websiteOptions = item.websiteOptions?.split('\n').map(line => {
    const parts = line.split('|')
    if (parts.length !== 2 || !/^\+?\d+$/.test(parts[1].trim())) return line
    const old = Number(parts[1]) - 1
    if (old < 0 || old >= item.images.length) return line
    const next = order.indexOf(old)
    if (next === old) return line
    return parts[0] + '|' + (next < 0 ? '' : ' ' + (next + 1))
  }).join('\n')
  return { ...item, images: order.map(i => item.images[i]), websiteOptions }
}
