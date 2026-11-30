import { formatMoney } from './plan-config'

export type ProposalLine = {
  name: string
  detail: string
  description: string
  price: number
  note?: string
  activities?: string[]
}

export type ProposalInput = {
  businessName: string
  contactName: string
  lines: ProposalLine[]
  total: number
  preparedOn: Date
}

const COMPANY = {
  name: 'Cornerstone Digital Technologies',
  address: '19046 Bruce B. Downs Blvd. #1376, Tampa, Florida 33647',
  phone: '+1 (813) 563-0060',
  email: 'info@csdigitaltech.com',
  site: 'https://csdigitaltech.com',
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function proposalFileName(businessName: string): string {
  const slug = businessName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `cornerstone-proposal-${slug || 'draft'}.html`
}

export function buildProposalHtml(input: ProposalInput): string {
  const business = input.businessName.trim() || 'Your business'
  const contact = input.contactName.trim()
  const prepared = formatDate(input.preparedOn)
  const validThrough = formatDate(addDays(input.preparedOn, 30))

  const rows = input.lines
    .map(
      (line) => `
        <tr>
          <td>
            <strong>${escapeHtml(line.name)}</strong>
            <div class="muted">${escapeHtml(line.detail)}</div>
          </td>
          <td class="num">${line.price === 0 ? 'Included' : `${escapeHtml(formatMoney(line.price))}/mo`}</td>
        </tr>`,
    )
    .join('')

  const details = input.lines
    .map((line) => {
      const activities = line.activities?.length
        ? `<ul>${line.activities.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
        : ''
      const note = line.note ? `<p class="note">${escapeHtml(line.note)}</p>` : ''
      return `
        <article>
          <h3>${escapeHtml(line.name)}</h3>
          <p>${escapeHtml(line.description)}</p>
          <p class="meta">${escapeHtml(line.detail)} · ${line.price === 0 ? 'Included' : `${escapeHtml(formatMoney(line.price))} per month`}</p>
          ${activities}
          ${note}
        </article>`
    })
    .join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Marketing Proposal — ${escapeHtml(business)}</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: #f4f5f7;
      color: #1f2937;
      font-family: "Segoe UI", Helvetica, Arial, sans-serif;
      line-height: 1.5;
    }
    .sheet {
      max-width: 820px;
      margin: 32px auto;
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      overflow: hidden;
    }
    header {
      background: #262152;
      color: #fff;
      padding: 36px 40px 28px;
    }
    .eyebrow {
      margin: 0;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      font-size: 12px;
      color: #ffbb1b;
      font-weight: 700;
    }
    h1 { margin: 8px 0 0; font-size: 32px; line-height: 1.2; }
    .prepared { margin: 18px 0 0; color: rgba(255,255,255,0.86); }
    .meta-row { display: flex; gap: 28px; margin-top: 22px; font-size: 14px; }
    .meta-row span { display: block; color: rgba(255,255,255,0.65); font-size: 12px; }
    main { padding: 32px 40px 40px; }
    h2 { margin: 28px 0 12px; font-size: 18px; color: #262152; }
    p { margin: 0 0 12px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 12px 0; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
    th { font-size: 12px; letter-spacing: 0.04em; text-transform: uppercase; color: #6b7280; }
    .num { text-align: right; white-space: nowrap; font-weight: 700; }
    .muted { color: #6b7280; font-size: 13px; font-weight: 400; }
    tfoot td { border-bottom: 0; font-size: 18px; padding-top: 16px; }
    article { padding: 14px 0; border-bottom: 1px solid #f3f4f6; }
    article h3 { margin: 0 0 4px; font-size: 16px; }
    .meta { color: #6b7280; font-size: 13px; }
    ul { margin: 8px 0 0; padding-left: 18px; }
    li { margin: 4px 0; }
    .note { font-size: 13px; color: #6b7280; }
    .terms { background: #f9fafb; border-radius: 12px; padding: 16px 18px; }
    .terms li { margin: 6px 0; }
    footer {
      background: #f9fafb;
      padding: 20px 40px 28px;
      color: #4b5563;
      font-size: 14px;
    }
    a { color: #262152; }
    @media print {
      body { background: #fff; }
      .sheet { margin: 0; border: 0; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <header>
      <p class="eyebrow">${escapeHtml(COMPANY.name)}</p>
      <h1>Digital marketing proposal</h1>
      <p class="prepared">Prepared for <strong>${escapeHtml(business)}</strong>${contact ? `, ${escapeHtml(contact)}` : ''}</p>
      <div class="meta-row">
        <div><span>Prepared</span>${escapeHtml(prepared)}</div>
        <div><span>Valid through</span>${escapeHtml(validThrough)}</div>
        <div><span>Billing</span>Monthly</div>
      </div>
    </header>
    <main>
      <p>
        This proposal covers the monthly marketing work ${escapeHtml(COMPANY.name)} will run for
        ${escapeHtml(business)}. Each line below is the scope and fee for that service.
        CRM is included with the plan.
      </p>
      <h2>Investment</h2>
      <table>
        <thead>
          <tr><th>Service</th><th class="num">Monthly fee</th></tr>
        </thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr>
            <td>Monthly total</td>
            <td class="num">${escapeHtml(formatMoney(input.total))}/mo</td>
          </tr>
        </tfoot>
      </table>
      <h2>Scope</h2>
      ${details}
      <h2>Terms</h2>
      <div class="terms">
        <ul>
          <li>Fees are billed monthly. There is no long-term contract, and the plan can be cancelled anytime.</li>
          <li>CRM is included on this plan at no extra fee. Leads from ads, forms, and outreach are kept in one place.</li>
          <li>Meta and Google ad spend is paid directly to those platforms and is not part of the management fee.</li>
          <li>Work starts after this proposal is confirmed.</li>
          <li>This proposal is valid through ${escapeHtml(validThrough)}.</li>
        </ul>
      </div>
    </main>
    <footer>
      <strong>Next step.</strong> Reply to confirm this plan and we will schedule kickoff.<br>
      ${escapeHtml(COMPANY.name)} · ${escapeHtml(COMPANY.address)}<br>
      <a href="tel:+18135630060">${escapeHtml(COMPANY.phone)}</a> ·
      <a href="mailto:${COMPANY.email}">${escapeHtml(COMPANY.email)}</a> ·
      <a href="${COMPANY.site}">${escapeHtml(COMPANY.site)}</a>
    </footer>
  </div>
</body>
</html>
`
}

export function downloadProposal(input: ProposalInput) {
  const html = buildProposalHtml(input)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = proposalFileName(input.businessName)
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
