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
  const widthConflict = Object.values(item.attributes ?? {}).some(v => v?.trim() === '1m,1.22m .1.25m')
  const rows = (text?: string) => (text || '').split('\n').filter(line => line.trim()).map(line => line.split('|').map(s => s.trim()))
  const options = rows(item.websiteOptions)
  const titles = new Set(rows(item.websiteTranslations).filter(([, field, text]) => field === 'Title' && text).map(([lang]) => lang))
  const missingTitles = ['zh','es','pt','fr','de','ru','ar'].filter(lang => !titles.has(lang))
  const tiers = item.tieredPrices.filter(t => t.quantity > 0 && t.price > 0)
  const notes = [
    missing.length ? '待补充 ' + missing.join('、') : '',
    conflict ? '标题含 Roll，请核实分类' : '',
    widthConflict ? '宽度分隔符异常，请核对原始规格' : '',
    options.some(([name, image, extra]) => !name || extra != null || !/^\d+$/.test(image) || +image < 1 || +image > Math.min(6,item.images.length)) ? '规格名称或对应图片序号无效' : '',
    new Set(options.map(([name]) => name)).size !== options.length ? '规格名称重复' : '',
    new Set(tiers.map(t => t.quantity)).size !== tiers.length ? '阶梯起订数量重复' : '',
    tiers.length && Math.min(...tiers.map(t => t.quantity)) > item.minimumOrderQuantity ? '首档价格未覆盖起订量，请确认报价范围' : '',
  ].filter(Boolean)
  return { score: Math.round(100 * (1 - missing.length / checks.length)), notes, widthConflict, conflict, missingTitles, optionCount: options.length, tierCount: tiers.length }
}
