'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/marketing/ui/button'
import { CHECKOUT_CART_STORAGE_KEY } from '@/components/marketing/checkout/checkout-cart-storage'
import { buildPlanCartLines } from '@/components/marketing/plan-builder/plan-cart'
import {
  PLAN_CRM,
  QUANTITY_LINES,
  SEO_LEVELS,
  formatMoney,
  quantityPrice,
  type QuantityLine,
} from '@/components/marketing/plan-builder/plan-config'
import { downloadProposal, type ProposalLine } from '@/components/marketing/plan-builder/proposal-html'

type QuantityState = Record<string, number | null>

function initialQuantities(): QuantityState {
  return Object.fromEntries(QUANTITY_LINES.map((line) => [line.id, null]))
}

function QuantityControl({
  line,
  quantity,
  onChange,
}: {
  line: QuantityLine
  quantity: number
  onChange: (next: number) => void
}) {
  const atMin = quantity <= line.min
  const atMax = quantity >= line.max
  return (
    <div className="inline-flex items-center rounded-full border border-gray-200 bg-white">
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center text-gray-700 disabled:text-gray-300"
        onClick={() => onChange(quantity - line.step)}
        disabled={atMin}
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
        disabled={atMax}
        aria-label={`Increase ${line.name}`}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}

export function PlanBuilder() {
  const router = useRouter()
  const [quantities, setQuantities] = useState<QuantityState>(initialQuantities)
  const [seoLevelId, setSeoLevelId] = useState<string | null>(null)
  const [businessName, setBusinessName] = useState('')
  const [contactName, setContactName] = useState('')

  const selectedSeo = SEO_LEVELS.find((level) => level.id === seoLevelId) ?? null

  const selectedLines = useMemo(() => {
    const rows: ProposalLine[] = []
    for (const line of QUANTITY_LINES) {
      const quantity = quantities[line.id]
      if (quantity == null) continue
      rows.push({
        name: line.name,
        detail: `${quantity.toLocaleString('en-US')} ${quantity === 1 ? line.unitSingular : line.unit} / month`,
        description: line.description,
        price: quantityPrice(line, quantity),
        note: line.note,
      })
    }
    if (selectedSeo) {
      rows.push({
        name: `SEO — ${selectedSeo.name}`,
        detail: selectedSeo.summary,
        description: `${selectedSeo.name} (${selectedSeo.summary}) covers the activities listed below.`,
        price: selectedSeo.price,
        activities: selectedSeo.activities,
      })
    }
    rows.push({
      name: PLAN_CRM.name,
      detail: PLAN_CRM.detail,
      description: PLAN_CRM.description,
      price: PLAN_CRM.price,
    })
    return rows
  }, [quantities, selectedSeo])

  const paidLines = selectedLines.filter((line) => line.price > 0)

  const total = selectedLines.reduce((sum, row) => sum + row.price, 0)

  function setQuantity(id: string, quantity: number | null) {
    setQuantities((current) => ({ ...current, [id]: quantity }))
  }

  function continueToCheckout() {
    if (paidLines.length === 0) return
    const lines = buildPlanCartLines(quantities, seoLevelId)
    try {
      localStorage.setItem(CHECKOUT_CART_STORAGE_KEY, JSON.stringify(lines))
    } catch {
      /* checkout still opens; the cart hook will start empty if storage is blocked */
    }
    router.push('/marketing/checkout')
  }

  function exportProposal() {
    if (paidLines.length === 0 || businessName.trim() === '') return
    downloadProposal({
      businessName,
      contactName,
      lines: selectedLines,
      total,
      preparedOn: new Date(),
    })
  }

  return (
    <section id="build-your-plan" className="scroll-mt-24 bg-[#F9FAFB] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#DC2626]">Build your plan</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">Choose only what you need</h2>
          <p className="mt-3 text-lg text-[#6B7280]">
            Each service starts around $99 a month. Turn a line on, set the amount, and CRM is included with every plan.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-4">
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
                        {line.note ? (
                          <span className="mt-1 block text-xs text-[#6B7280]">{line.note}</span>
                        ) : null}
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
                selectedSeo ? 'border-[#DC2626]' : 'border-gray-200',
              ].join(' ')}
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">SEO</h3>
                  <p className="mt-1 text-sm text-[#6B7280]">
                    Pick one level. Higher levels include more content, links, and technical work.
                  </p>
                </div>
                {selectedSeo ? (
                  <button
                    type="button"
                    className="text-sm font-medium text-[#DC2626] hover:underline"
                    onClick={() => setSeoLevelId(null)}
                  >
                    Remove SEO
                  </button>
                ) : null}
              </div>
              <div className="mt-4 grid gap-4 lg:grid-cols-3">
                {SEO_LEVELS.map((level) => {
                  const selected = level.id === seoLevelId
                  return (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => setSeoLevelId(level.id)}
                      aria-pressed={selected}
                      className={[
                        'flex h-full flex-col rounded-xl border p-4 text-left transition-colors',
                        selected
                          ? 'border-[#DC2626] bg-[#DC2626]/5'
                          : 'border-gray-200 bg-white hover:border-[#DC2626]/40',
                      ].join(' ')}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-gray-900">
                          {level.name}
                          <span className="ml-2 text-sm font-medium text-[#6B7280]">{level.summary}</span>
                        </span>
                        {selected ? <Check className="h-4 w-4 text-[#DC2626]" /> : null}
                      </span>
                      <span className="mt-1 text-lg font-bold text-gray-900">
                        {formatMoney(level.price)}
                        <span className="text-sm font-medium text-[#6B7280]">/mo</span>
                      </span>
                      <ul className="mt-3 space-y-2">
                        {level.activities.map((activity) => (
                          <li key={activity} className="flex gap-2 text-sm text-[#374151]">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                            <span>{activity}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  )
                })}
              </div>
            </article>

            <article className="rounded-2xl border border-[#262152]/20 bg-[#262152] p-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold">{PLAN_CRM.name}</h3>
                  <p className="mt-1 text-sm text-white/80">{PLAN_CRM.description}</p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-[#FFBB1B]">Included</p>
              </div>
            </article>
          </div>

          <aside className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900">Your plan</h3>
              <p className="mt-1 text-sm text-[#6B7280]">Monthly. Cancel anytime.</p>
              <div className="mt-5 space-y-3">
                {paidLines.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#6B7280]">Select a service to see your price.</p>
                ) : (
                  paidLines.map((row) => (
                    <div key={row.name} className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{row.name}</p>
                        <p className="text-xs text-[#6B7280]">{row.detail}</p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900">{formatMoney(row.price)}</p>
                    </div>
                  ))
                )}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{PLAN_CRM.name}</p>
                    <p className="text-xs text-[#6B7280]">{PLAN_CRM.detail}</p>
                  </div>
                  <p className="text-sm font-semibold text-[#15803D]">Included</p>
                </div>
              </div>
              <div className="mt-5 flex items-end justify-between border-t border-gray-200 pt-4">
                <p className="text-sm text-[#6B7280]">Monthly total</p>
                <p className="text-3xl font-bold text-gray-900">{formatMoney(total)}</p>
              </div>
              <label className="mt-5 block text-sm font-medium text-gray-900">
                Business name
                <input
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  placeholder="Who this proposal is for"
                  className="mt-1 h-10 w-full rounded-lg border border-gray-200 px-3 text-sm font-normal"
                />
              </label>
              <label className="mt-3 block text-sm font-medium text-gray-900">
                Contact name
                <input
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                  placeholder="Optional"
                  className="mt-1 h-10 w-full rounded-lg border border-gray-200 px-3 text-sm font-normal"
                />
              </label>
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="mt-4 h-11 w-full text-sm font-semibold"
                disabled={paidLines.length === 0 || businessName.trim() === ''}
                onClick={exportProposal}
              >
                Download HTML proposal
              </Button>
              <Button
                type="button"
                size="lg"
                className="mt-2 h-12 w-full bg-[#DC2626] text-base font-semibold text-white hover:bg-[#B91C1C]"
                disabled={paidLines.length === 0}
                onClick={continueToCheckout}
              >
                Continue to checkout
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
