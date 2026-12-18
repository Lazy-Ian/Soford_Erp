import type { PriceTier, Product, ProductDraft } from '../api'
import { useState } from 'react'
import { tierReview } from './websiteReview'

const categories: Record<string, string> = {
  'gym-tiles': '健身房橡胶地垫',
  'rubber-rolls': '橡胶卷材',
  'outdoor-playground': '户外与游乐场',
  'artificial-grass': '人造草坪',
  'eva-mats': 'EVA 地垫',
}

function priceSummary(currency: string, min: number, max: number, tiers: PriceTier[]) {
  if (!tiers.length) return currency + ' ' + (min === max ? min : min + ' – ' + max)
  return currency + ' · ' + [...tiers].sort((a,b) => a.quantity-b.quantity)
    .map(t => '≥ ' + t.quantity + ' → ' + t.price).join(' / ')
}

export function PublicationReview({ product, draft }: { product: Product | null; draft: ProductDraft }) {
  const live = product?.websitePublication?.product
  const [compact, setCompact] = useState(false)
  if (!live) return null
  const note = live.currency === draft.currency && live.unit === draft.unit
    ? tierReview(live.tiers ?? [], draft.tieredPrices)
    : '币种或计量单位不同，请先统一口径再比较档位'
  const rows = [
    ['起订量', live.moq + ' ' + live.unit, draft.minimumOrderQuantity + ' ' + draft.unit],
    ['单价或数量档位', priceSummary(live.currency, live.priceMin, live.priceMax, live.tiers ?? []),
      priceSummary(draft.currency, draft.price, draft.price, draft.tieredPrices)],
    ['分类', categories[live.category] ?? live.category, draft.websiteCategory ? categories[draft.websiteCategory] ?? draft.websiteCategory : '按标题自动识别，需核对'],
  ]
  const images = [live.images[0], draft.images[0]].map(url => url?.replace(/^\/\//, 'https://'))
  const status = images.some(url => !url) ? '主图缺失' : images[0] === images[1] ? '地址相同' : '地址不同'
  return <section className="publication-review" aria-label="官网与草稿核对">
    <strong>官网快照</strong><strong>当前草稿</strong>
    {rows.map(([name, before, after]) => <div className="publication-row" key={name}>
      <b>{name}</b><span>{before}</span><span className={before === after || (name === '分类' && !draft.websiteCategory) ? '' : 'warn'}>{after}</span>
    </div>)}
    {note && <div className="publication-note" role="status">{note}</div>}
    <details>
      <summary>对照主图 · {status}，检查标志与边缘</summary>
      <button type="button" aria-pressed={compact} onClick={() => setCompact(!compact)}>
        手机卡片预览（最大 173px）
      </button>
      <div className={'publication-images' + (compact ? ' compact' : '')}>
        {images.map((url,i) => <figure key={i}>
          <figcaption>{i === 0 ? '官网快照' : '草稿主图'}</figcaption>
          {url ? <img src={url} alt={i === 0 ? '官网主图' : '草稿主图'} referrerPolicy="no-referrer" loading="lazy" /> : '未设置'}
        </figure>)}
      </div>
    </details>
  </section>
}
