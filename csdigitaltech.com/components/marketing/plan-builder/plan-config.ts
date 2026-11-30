import planData from '@/data/marketing/plan.json'

export type QuantityLine = {
  id: string
  name: string
  description: string
  unit: string
  unitSingular: string
  min: number
  max: number
  step: number
  /** Price at the minimum quantity. */
  basePrice: number
  /** Added for each step above the minimum. */
  extraStepPrice: number
  note?: string
}

export type SeoLevel = {
  id: string
  name: string
  price: number
  summary: string
  activities: string[]
}

export type PlanCrm = {
  name: string
  detail: string
  description: string
  price: number
}

export const QUANTITY_LINES: QuantityLine[] = planData.lines
export const SEO_LEVELS: SeoLevel[] = planData.seo
export const PLAN_CRM: PlanCrm = planData.crm

export function quantityPrice(line: QuantityLine, quantity: number): number {
  const steps = Math.max(0, (quantity - line.min) / line.step)
  return line.basePrice + steps * line.extraStepPrice
}

export function formatMoney(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`
}
