import { Router } from 'express'
import { CorporateEnquiry, type CorporateEnquiryDoc } from '../models/CorporateEnquiry.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'
import { HttpError } from '../middleware/error.js'
import { parseBody } from '../lib/validate.js'
import { corporateEnquirySchema, updateCorporateEnquiryStatusSchema } from '../lib/schemas.js'
import { corporateEnquiryIpLimiter } from '../middleware/rateLimit.js'
import { sendCorporateEnquiryNotification } from '../lib/mailer.js'

const router = Router()

/**
 * POST /api/business/enquiries — public, no auth (a prospective corporate
 * customer has no account on this site, and we're deliberately not
 * building one — see PROJECT constraints: no separate CRM/auth system).
 *
 * Spam defence is two layers: an IP rate limit, and a honeypot field
 * (`website`) that's hidden from real users in the form but visible to
 * blind bots that fill in every input. Either one triggering a rejection
 * returns the same shape so it's not exploitable as a probe.
 */
router.post('/enquiries', corporateEnquiryIpLimiter, async (req, res) => {
  const body = parseBody(corporateEnquirySchema, req)

  if (body.website) {
    // Honeypot tripped. Report success anyway — telling a bot it failed
    // just teaches it to leave the field blank next time.
    res.status(201).json({ ok: true })
    return
  }

  const enquiry = await CorporateEnquiry.create({
    intent: body.intent,
    company: body.company,
    person: body.person,
    email: body.email,
    phone: body.phone,
    location: body.location,
    volume: body.volume,
    notes: body.notes ?? '',
    ipAddress: req.ip ?? '',
    userAgent: req.get('user-agent')?.slice(0, 300) ?? '',
  })

  // Best-effort notification — never blocks or fails the submission. The
  // enquiry is already safely in Mongo by the time this runs.
  const result = await sendCorporateEnquiryNotification({
    enquiryId: String(enquiry._id),
    intent: enquiry.intent,
    company: enquiry.company,
    person: enquiry.person,
    email: enquiry.email,
    phone: enquiry.phone,
    location: enquiry.location,
    volume: enquiry.volume,
    notes: enquiry.notes ?? '',
    submittedAt: enquiry.get('createdAt') as Date,
  })
  enquiry.notifiedAt = result.sent ? Date.now() : null
  enquiry.notifyError = result.sent ? null : result.error ?? 'Unknown error'
  await enquiry.save()

  res.status(201).json({ ok: true, id: String(enquiry._id) })
})

/* ---------- Admin ---------- */

const adminRouter = Router()
adminRouter.use(requireAuth, requireAdmin)

/** GET /api/admin/business-enquiries — newest first, capped at 200. */
adminRouter.get('/business-enquiries', async (_req, res) => {
  const enquiries = await CorporateEnquiry.find().sort({ createdAt: -1 }).limit(200)
  res.json({ enquiries: enquiries.map(serializeCorporateEnquiry) })
})

/** PATCH /api/admin/business-enquiries/:id  { status } */
adminRouter.patch('/business-enquiries/:id', async (req, res) => {
  const { status } = parseBody(updateCorporateEnquiryStatusSchema, req)
  const enquiry = await CorporateEnquiry.findById(req.params.id)
  if (!enquiry) throw new HttpError(404, 'Enquiry not found')
  enquiry.status = status
  await enquiry.save()
  res.json({ enquiry: serializeCorporateEnquiry(enquiry) })
})

function serializeCorporateEnquiry(e: CorporateEnquiryDoc) {
  return {
    id: String(e._id),
    intent: e.intent,
    company: e.company,
    person: e.person,
    email: e.email,
    phone: e.phone,
    location: e.location,
    volume: e.volume,
    notes: e.notes ?? '',
    status: e.status,
    notifiedAt: e.notifiedAt ?? null,
    notifyError: e.notifyError ?? null,
    createdAt: (e as unknown as { createdAt: Date }).createdAt?.getTime?.() ?? Date.now(),
  }
}

export { adminRouter as businessAdminRouter }
export default router
