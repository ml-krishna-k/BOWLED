import { z } from 'zod'

const phoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number')

const dateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')

const slotSchema = z.enum(['breakfast', 'lunch', 'dinner'])

const planIdSchema = z.enum(['solo', 'squad', 'floor'])
const billingCycleSchema = z.enum([
  'weekly',
  'weekly-no-sun',
  'weekly-no-weekend',
  'monthly-31',
  'monthly-no-sun',
  'monthly-no-weekend',
  'dinner-weekly',
  'dinner-monthly',
])
const subStatusSchema = z.enum(['active', 'paused', 'churned'])

/* ---------- Auth (Google OAuth) ---------- */

/**
 * Body for POST /api/auth/google.
 * `credential` is the Google ID token (a JWT) returned by GIS in the
 * browser. The server verifies it against Google's public keys.
 */
export const googleAuthSchema = z.object({
  credential: z.string().trim().min(20).max(4096),
})

/* ---------- Me ---------- */

export const updateMeSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    phone: phoneSchema.optional().or(z.literal('')),
    address: z
      .object({
        line1: z.string().trim().max(200).optional(),
        area: z.string().trim().max(80).optional(),
        city: z.literal('Chennai').optional(),
      })
      .partial()
      .optional(),
    pgName: z.string().trim().max(120).optional(),
    allergens: z.array(z.string().trim().max(60)).max(20).optional(),
    parentReport: z.boolean().optional(),
    notifications: z.boolean().optional(),
  })
  .strict()

/* ---------- Subscription ---------- */

export const createSubscriptionSchema = z.object({
  planId: planIdSchema,
  billingCycleId: billingCycleSchema.optional(),
  groupSize: z.number().int().min(1).max(50).optional(),
  groupCode: z.string().trim().min(3).max(40).optional(),
})

export const updateSubscriptionSchema = z.object({
  billingCycleId: billingCycleSchema.optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' })

export const scanSchema = z.object({
  slot: slotSchema.optional(),
  mealName: z.string().trim().max(120).optional(),
})

export const pauseSchema = z.object({
  fromIso: z.string().trim().min(8),
  toIso: z.string().trim().min(8),
})

export const skipMealSchema = z.object({
  date: dateSchema,
  slot: slotSchema,
})

export const skipDaySchema = z.object({
  date: dateSchema,
})

/* ---------- Payments (manual UPI) ---------- */

/**
 * UTR is the bank's "Unique Transaction Reference" for a UPI payment.
 * Typical formats: 12-digit numeric, or 12–22 alphanumeric (banks vary).
 */
export const utrSchema = z
  .string()
  .trim()
  .min(8, 'UTR is too short')
  .max(32, 'UTR is too long')
  .regex(/^[A-Za-z0-9]+$/, 'UTR can only contain letters and numbers')

export const submitPaymentSchema = z.object({
  utr: utrSchema,
  // Cloudinary secure_url returned from /api/upload/image.
  screenshotUrl: z.string().trim().url().max(600),
})

export const reviewPaymentSchema = z.object({
  /** Optional rejection reason. Required-by-convention when rejecting. */
  reason: z.string().trim().max(400).optional(),
})

/* ---------- Admin ---------- */

export const updateSubscriberStatusSchema = z.object({
  status: subStatusSchema,
})

/* ---------- Group code ---------- */

/** Loose validator — accepts anything 3–40 chars to avoid breaking on legacy seeds. */
export const groupCodeParamSchema = z.object({
  code: z.string().trim().min(3).max(40),
})

/* ---------- Image upload ---------- */

export const uploadImageSchema = z.object({
  // data URI: data:image/{jpeg|png|webp|gif};base64,...
  data: z
    .string()
    .regex(/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/, 'Expected a base64 image data URI')
    .max(8 * 1024 * 1024, 'Image too large (max ~6MB)'),
  folder: z.string().trim().max(120).optional(),
})

/* ---------- Bowled for Business — corporate enquiry ---------- */

const corporateEnquiryIntentSchema = z.enum([
  'tasting',
  'pricing',
  'pilot',
  'daily-meals',
  'team-lunch',
  'coworking',
  'event',
])

export const corporateEnquirySchema = z.object({
  intent: corporateEnquiryIntentSchema,
  company: z.string().trim().min(2, 'Company name is too short').max(200),
  person: z.string().trim().min(2, 'Name is too short').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email').max(200),
  phone: phoneSchema,
  location: z.string().trim().min(2, 'Location is too short').max(80),
  volume: z.string().trim().min(2, 'Select an expected volume').max(80),
  notes: z.string().trim().max(2000).optional().or(z.literal('')),
  // Honeypot — a real user never fills this in (it's visually hidden in the
  // form). Any non-empty value here means a bot filled every field blindly.
  website: z.string().max(200).optional().or(z.literal('')),
})

export const updateCorporateEnquiryStatusSchema = z.object({
  status: z.enum(['new', 'contacted', 'closed']),
})

/* ---------- Menu override ---------- */

export const dayIdxSchema = z.coerce.number().int().min(0).max(6)

export const menuOverrideSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(500).optional(),
  calories: z.number().int().min(0).max(5000).optional(),
  rating: z.number().min(0).max(5).optional(),
  isVeg: z.boolean().optional(),
  loved: z.boolean().optional(),
  tags: z.array(z.string().trim().max(40)).max(20).optional(),
  imageUrl: z.string().url().max(500).optional().or(z.literal('')),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' })
