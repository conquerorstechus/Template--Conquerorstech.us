import type { SelectedService } from '@/components/marketing/checkout/service-card'
import { PLAN_CRM, QUANTITY_LINES, SEO_LEVELS, quantityPrice, type QuantityLine } from './plan-config'

export function planCatalogId(name: string): string {
  return `plan-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
}

function clampQuantity(line: QuantityLine, value: number): number {
  const steps = Math.round((value - line.min) / line.step)
  const stepped = line.min + steps * line.step
  return Math.min(line.max, Math.max(line.min, stepped))
}

export function buildPlanCartLines(
  quantities: Record<string, number | null>,
  seoLevelId: string | null,
): SelectedService[] {
  const lines: SelectedService[] = []

  for (const line of QUANTITY_LINES) {
    const quantity = quantities[line.id]
    if (quantity == null) continue
    const price = quantityPrice(line, quantity)
    const catalogId = planCatalogId(line.name)
    lines.push({
      id: catalogId,
      catalogId,
      name: line.name,
      quantity: `${quantity.toLocaleString('en-US')} ${quantity === 1 ? line.unitSingular : line.unit} / month`,
      basePrice: price,
      lineQty: 1,
      totalPrice: price,
    })
  }

  const seo = SEO_LEVELS.find((level) => level.id === seoLevelId)
  if (seo) {
    const name = `SEO — ${seo.name}`
    const catalogId = planCatalogId(name)
    lines.push({
      id: catalogId,
      catalogId,
      name,
      quantity: seo.summary,
      basePrice: seo.price,
      lineQty: 1,
      totalPrice: seo.price,
    })
  }

  if (lines.length === 0) return lines

  const catalogId = planCatalogId(PLAN_CRM.name)
  lines.push({
    id: catalogId,
    catalogId,
    name: PLAN_CRM.name,
    quantity: PLAN_CRM.detail,
    basePrice: PLAN_CRM.price,
    lineQty: 1,
    totalPrice: PLAN_CRM.price,
  })
  return lines
}

export function readPlanSelection(lines: SelectedService[]): {
  quantities: Record<string, number | null>
  seoLevelId: string | null
} {
  const quantities: Record<string, number | null> = Object.fromEntries(
    QUANTITY_LINES.map((line) => [line.id, null]),
  )
  let seoLevelId: string | null = null

  for (const line of QUANTITY_LINES) {
    const catalogId = planCatalogId(line.name)
    const match = lines.find((item) => (item.catalogId ?? item.id) === catalogId || item.name === line.name)
    if (!match?.quantity) continue
    const raw = match.quantity.match(/^([\d,]+)/)
    const parsed = raw ? Number(raw[1].replace(/,/g, '')) : line.min
    if (!Number.isFinite(parsed)) continue
    quantities[line.id] = clampQuantity(line, parsed)
  }

  for (const level of SEO_LEVELS) {
    const name = `SEO — ${level.name}`
    const catalogId = planCatalogId(name)
    const match = lines.find((item) => (item.catalogId ?? item.id) === catalogId || item.name === name)
    if (match) seoLevelId = level.id
  }

  return { quantities, seoLevelId }
}
