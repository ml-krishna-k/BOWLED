import nodemailer, { type Transporter } from 'nodemailer'
import { config, isMailerEnabled } from '../config.js'

/**
 * SMTP notification mailer — currently used for exactly one thing: telling
 * the business inbox a new corporate enquiry just landed.
 *
 * Deliberately not a queue, not a templating engine, not a transactional
 * email provider integration. Nodemailer talking to any standard SMTP
 * account (Gmail App Password, a free-tier relay, anything) is the plain,
 * dependency-light, free/open-source option that satisfies "email
 * notifications" without adding a paid service or a new moving part.
 *
 * A send failure here must NEVER fail the enquiry submission — the enquiry
 * is already safely in Mongo by the time this is called. Every call site
 * treats this as best-effort.
 */

let _transporter: Transporter | null = null

function transporter(): Transporter {
  if (_transporter) return _transporter
  _transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: { user: config.smtp.user, pass: config.smtp.pass },
  })
  return _transporter
}

export interface CorporateEnquiryNotification {
  enquiryId: string
  intent: string
  company: string
  person: string
  email: string
  phone: string
  location: string
  volume: string
  notes: string
  submittedAt: Date
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Best-effort notification. Returns `{ sent: true }` on success, or
 * `{ sent: false, error }` on failure / when SMTP isn't configured —
 * callers log the result onto the enquiry doc but never throw.
 */
export async function sendCorporateEnquiryNotification(
  n: CorporateEnquiryNotification,
): Promise<{ sent: boolean; error?: string }> {
  if (!isMailerEnabled()) {
    return { sent: false, error: 'SMTP not configured' }
  }

  const subject = `New corporate enquiry — ${n.company} (${n.intent})`
  const text = [
    `New Bowled for Business enquiry — #${n.enquiryId}`,
    '',
    `Intent: ${n.intent}`,
    `Company: ${n.company}`,
    `Contact: ${n.person}`,
    `Email: ${n.email}`,
    `Phone: ${n.phone}`,
    `Location: ${n.location}`,
    `Volume: ${n.volume}`,
    '',
    'Notes:',
    n.notes || '(none provided)',
    '',
    `Submitted: ${n.submittedAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`,
  ].join('\n')

  const html = `
    <div style="font-family:system-ui,sans-serif;color:#1f1a12;max-width:560px">
      <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#6e6354;margin:0 0 12px">
        New Bowled for Business enquiry
      </p>
      <h2 style="margin:0 0 16px;font-size:20px">${escapeHtml(n.company)}</h2>
      <table style="width:100%;font-size:14px;border-collapse:collapse">
        ${[
          ['Intent', n.intent],
          ['Contact', n.person],
          ['Email', n.email],
          ['Phone', n.phone],
          ['Location', n.location],
          ['Volume', n.volume],
        ]
          .map(
            ([k, v]) =>
              `<tr><td style="padding:4px 12px 4px 0;color:#6e6354">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`,
          )
          .join('')}
      </table>
      <p style="margin:16px 0 4px;color:#6e6354;font-size:12px;text-transform:uppercase;letter-spacing:0.08em">Notes</p>
      <p style="margin:0;font-size:14px;white-space:pre-wrap">${escapeHtml(n.notes || '(none provided)')}</p>
      <p style="margin-top:20px;font-size:12px;color:#8b7e6f">
        Enquiry #${n.enquiryId} · ${n.submittedAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
      </p>
    </div>
  `.trim()

  try {
    await transporter().sendMail({
      from: `"Bowled for Business" <${config.smtp.user}>`,
      to: config.smtp.notifyTo,
      replyTo: n.email,
      subject,
      text,
      html,
    })
    return { sent: true }
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : String(err) }
  }
}
