'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from 'lucide-react'
import { OrderSummary } from '@/components/marketing/checkout/order-summary'
import { usePersistedCheckoutCart } from '@/hooks/marketing/use-persisted-checkout-cart'
import { buildPlanCartLines, planCatalogId, readPlanSelection } from '@/components/marketing/plan-builder/plan-cart'
import {
  PLAN_CRM,
  QUANTITY_LINES,
  SEO_LEVELS,
  formatMoney,
  quantityPrice,
  type QuantityLine,
} from '@/components/marketing/plan-builder/plan-config'

function QuantityControl({
  line,
  quantity,
  onChange,
}: {
  line: QuantityLine
  quantity: number
  onChange: (next: number) => void
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-gray-200 bg-white">
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center text-gray-700 disabled:text-gray-300"
        onClick={() => onChange(quantity - line.step)}
        disabled={quantity <= line.min}
        aria-label={`Decrease ${line.name}`}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-[7.5rem] text-center text-sm font-semibold text-gray-900">
        {quantity.toLocaleString('en-US')} / month
      </span>
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center text-gray-700 disabled:text-gray-300"
        onClick={() => onChange(quantity + line.step)}
        disabled={quantity >= line.max}
        aria-label={`Increase ${line.name}`}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}

export function CheckoutPageContent() {
  const router = useRouter()
  const { lines, setLines, hydrated } = usePersistedCheckoutCart()
  const [quantities, setQuantities] = useState<Record<string, number | null>>(() =>
    Object.fromEntries(QUANTITY_LINES.map((line) => [line.id, null])),
  )
  const [seoLevelId, setSeoLevelId] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!hydrated || ready) return
    const selection = readPlanSelection(lines)
    setQuantities(selection.quantities)
    setSeoLevelId(selection.seoLevelId)
    setReady(true)
  }, [hydrated, ready, lines])

  useEffect(() => {
    if (!ready) return
    setLines(buildPlanCartLines(quantities, seoLevelId))
  }, [ready, quantities, seoLevelId, setLines])

  const selectedSeo = SEO_LEVELS.find((level) => level.id === seoLevelId) ?? null
  const paidTotal = lines.reduce((sum, line) => sum + line.basePrice * (line.lineQty ?? 1), 0)
  const canContinue = lines.some((line) => line.basePrice > 0)

  function setQuantity(id: string, quantity: number | null) {
    setQuantities((current) => ({ ...current, [id]: quantity }))
  }

  function removeLine(id: string) {
    const quantityLine = QUANTITY_LINES.find((line) => planCatalogId(line.name) === id)
    if (quantityLine) {
      setQuantity(quantityLine.id, null)
      return
    }
    const seo = SEO_LEVELS.find((level) => planCatalogId(`SEO — ${level.name}`) === id)
    if (seo) setSeoLevelId(null)
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="px-4 pb-28 pt-10 sm:px-6 lg:px-8 lg:pb-20">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/marketing#build-your-plan"
            className="mb-8 inline-flex items-center gap-2 text-[#DC2626] transition-colors hover:text-[#B91C1C]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to your plan
          </Link>

          <div className="mb-8 max-w-3xl">
            <h1 className="mb-2 text-4xl font-bold text-gray-900">Checkout</h1>
            <p className="text-lg text-[#6B7280]">
              This is the plan from the builder. Change a line if you need to, then continue. Monthly, cancel anytime.
            </p>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {QUANTITY_LINES.map((line) => {
                const quantity = quantities[line.id]
                const selected = quantity != null
                const price = selected ? quantityPrice(line, quantity) : line.basePrice
                return (
                  <article
                    key={line.id}
                    className={[
                      'rounded-2xl border bg-white p-5 shadow-sm',
                      selected ? 'border-[#DC2626]' : 'border-gray-200',
                    ].join(' ')}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <label className="flex min-w-0 flex-1 cursor-pointer gap-3">
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 accent-[#DC2626]"
                          checked={selected}
                          onChange={(event) => setQuantity(line.id, event.target.checked ? line.min : null)}
                        />
                        <span>
                          <span className="block font-semibold text-gray-900">{line.name}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-[#6B7280]">{line.description}</span>
                          {line.note ? <span className="mt-1 block text-xs text-[#6B7280]">{line.note}</span> : null}
                        </span>
                      </label>
                      <div className="flex flex-col items-start gap-3 sm:items-end">
                        <p className="text-lg font-bold text-gray-900">
                          {formatMoney(price)}
                          <span className="text-sm font-medium text-[#6B7280]">/mo</span>
                        </p>
                        {selected ? (
                          <QuantityControl
                            line={line}
                            quantity={quantity}
                            onChange={(next) => setQuantity(line.id, next)}
                          />
                        ) : (
                          <p className="text-xs font-medium uppercase tracking-wide text-[#6B7280]">
                            From {line.min.toLocaleString('en-US')} {line.min === 1 ? line.unitSingular : line.unit}/mo
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}

              <article
                className={[
                  'rounded-2xl border bg-white p-5 shadow-sm',
                  seoLevelId ? 'border-[#DC2626]' : 'border-gray-200',
                ].join(' ')}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-semibold text-gray-900">SEO</h2>
                    <p className="mt-1 text-sm text-[#6B7280]">Pick one level.</p>
                  </div>
                  {seoLevelId ? (
                    <button
                      type="button"
                      className="text-sm font-medium text-[#DC2626] hover:underline"
                      onClick={() => setSeoLevelId(null)}
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  {SEO_LEVELS.map((level) => {
                    const selected = level.id === seoLevelId
                    return (
                      <button
                        key={level.id}
                        type="button"
                        onClick={() => setSeoLevelId(level.id)}
                        aria-pressed={selected}
                        className={[
                          'rounded-xl border p-4 text-left',
                          selected ? 'border-[#DC2626] bg-[#DC2626]/5' : 'border-gray-200 hover:border-[#DC2626]/40',
                        ].join(' ')}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-gray-900">{level.name}</span>
                          {selected ? <Check className="h-4 w-4 text-[#DC2626]" /> : null}
                        </span>
                        <span className="mt-1 block text-sm text-[#6B7280]">{level.summary}</span>
                        <span className="mt-2 block text-lg font-bold text-gray-900">
                          {formatMoney(level.price)}
                          <span className="text-sm font-medium text-[#6B7280]">/mo</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
                {selectedSeo ? (
                  <ul className="mt-4 space-y-2">
                    {selectedSeo.activities.map((activity) => (
                      <li key={activity} className="flex gap-2 text-sm text-[#374151]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                        <span>{activity}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>

              <article className="rounded-2xl border border-[#262152]/20 bg-[#262152] p-5 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-semibold">{PLAN_CRM.name}</h2>
                    <p className="mt-1 text-sm text-white/80">{PLAN_CRM.description}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-[#FFBB1B]">Included</p>
                </div>
              </article>
            </div>

            <div className="lg:col-span-1">
              <div className="lg:sticky lg:top-24">
                <OrderSummary selectedServices={lines} onRemoveService={removeLine} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {canContinue ? (
        <button
          type="button"
          onClick={() => router.push('/marketing/checkout/review-payment')}
          className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-between gap-4 bg-[#DC2626] px-4 py-3 text-white shadow-[0_-6px_20px_rgba(15,23,42,0.18)] lg:hidden"
        >
          <span className="text-lg font-bold">{formatMoney(paidTotal)}/mo</span>
          <span className="inline-flex items-center gap-2 font-semibold">
            Continue
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      ) : null}
    </main>
  )
}
