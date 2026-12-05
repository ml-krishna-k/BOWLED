import { Schema, model, type InferSchemaType, Types } from 'mongoose'

/**
 * Bowled for Business — corporate enquiry submission.
 *
 * Written by the public POST /api/business/enquiries route (no auth — a
 * prospective corporate customer has no account). Read and actioned by
 * admins via GET/PATCH /api/admin/business-enquiries.
 *
 * Lifecycle: new → contacted → closed. "closed" doesn't distinguish won vs
 * lost — this is deliberately not a sales pipeline (see PROJECT constraints:
 * no separate CRM). It's a queue, not a funnel.
 */
const IntentEnum = [
  'tasting',
  'pricing',
  'pilot',
  'daily-meals',
  'team-lunch',
  'coworking',
  'event',
] as const

const StatusEnum = ['new', 'contacted', 'closed'] as const

const CorporateEnquirySchema = new Schema(
  {
    intent: { type: String, enum: IntentEnum, required: true },

    company: { type: String, required: true, trim: true, maxlength: 200 },
    person: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },

    location: { type: String, required: true, trim: true, maxlength: 80 },
    volume: { type: String, required: true, trim: true, maxlength: 80 },
    notes: { type: String, default: '', trim: true, maxlength: 2000 },

    status: { type: String, enum: StatusEnum, default: 'new', index: true },

    /** Best-effort delivery outcome for the admin-notification email. Never blocks the write. */
    notifiedAt: { type: Number, default: null },
    notifyError: { type: String, default: null },

    /** Triage metadata — best-effort, missing on local dev. */
    ipAddress: { type: String, default: '' },
    userAgent: { type: String, default: '' },
  },
  { timestamps: true },
)

CorporateEnquirySchema.index({ createdAt: -1 })

export type CorporateEnquiryDoc = InferSchemaType<typeof CorporateEnquirySchema> & {
  _id: Types.ObjectId
}
export const CorporateEnquiry = model('CorporateEnquiry', CorporateEnquirySchema)
export { IntentEnum as CorporateEnquiryIntentEnum, StatusEnum as CorporateEnquiryStatusEnum }
