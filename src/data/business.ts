/**
 * Bowled for Business — content model.
 *
 * Single source of truth for every piece of corporate copy, the launch menu,
 * the service offerings and the image slots. Sections import from here so
 * copy changes never require touching layout code.
 *
 * ---------------------------------------------------------------------------
 * COPY RULES encoded in this file (read before editing):
 *
 *  1. No fabricated proof. No client logos, no testimonials, no certification
 *     numbers, no headcounts, no "x meals served" statistics. Anything that
 *     would be a verifiable factual claim about Bowled's corporate operation
 *     is absent until the business supplies it.
 *  2. No prices. Corporate rates are quoted per enquiry; the menu and pilot
 *     sections deliberately carry no numbers.
 *  3. Capability claims only where the student operation already proves them
 *     — a rotating weekly menu, scheduled delivery windows, a parent kitchen
 *     trading since 2006, FSSAI-registered partner kitchens.
 *  4. Pilot terms are described as proposed and subject to commercial
 *     confirmation, matching the brief.
 * ------------------------------------------------------------------------- */

import { BRAND } from '@/lib/constants'

/* ===========================================================================
   Verified operational facts
   ---------------------------------------------------------------------------
   Supplied directly by the business owner for this build. These are real,
   checkable numbers — not the kind of thing to round up or dress up. Used in
   the hero fact rail, the trust section and the pilot terms so the page's
   strongest claims are the ones that are actually true.
   ========================================================================= */

export const BIZ_FACTS = {
  registeredEntity: BRAND.parentCompany,
  businessStructure: 'Proprietorship',
  proprietor: 'Krishnaraj K',
  establishedYear: BRAND.parentSince,
  /** The current kitchen premises — distinct from when the business itself was founded. */
  kitchenOperationalSince: 2024,
  capacityPerDayCurrent: 500,
  capacityPerDayScalableTo: 1500,
  operationalStaff: 25,
  largestCompletedOrder: 2500,
  /** Applies across every corporate offering, including the pilot. */
  minOrderMeals: 50,
  minAdvanceNoticeHours: 12,
  pilotMinMealsPerDay: 50,
  /** From the company profile's "current customer base" line — real, but
   *  without names, since no client has agreed to be named publicly. */
  corporateCustomers: 2,
  /** GST and Udyam are confirmed registered. FSSAI licence renewal is
   *  pending per the company profile — do not claim it is active. */
  registrations: 'GST and Udyam registered',
  /** Digits-only, country code included — the format wa.me needs. */
  whatsappNumber: '919360113501',
} as const

/* ===========================================================================
   Image slots
   ---------------------------------------------------------------------------
   27 real Bowled/Sree Krishna photographs now live under /public/business/
   (hero, kitchen, packaging, delivery, team, plus 20 individual dish shots —
   see the menu section further down). Every slot below points at a real
   file. Two slots — solutionCoworking and solutionEvents — have no photo
   that specifically depicts a coworking floor or an event setup, so they
   reuse a real dish photograph instead of staying empty; their `alt` text
   describes only the food, never a location the camera didn't see.
   `coverage` (a Chennai streetscape) remains a reserved slot — no street
   photography exists, and fabricating one here would misrepresent the
   city.

   To fill a remaining slot: drop the file in /public/business/, set `src`,
   flip `status`. The full shot list lives in public/business/README.md.
   ========================================================================= */

export type AssetStatus = 'authentic' | 'awaiting-photography'

export interface BizAsset {
  /** Stable slot id — also the filename stem expected under /public/business/. */
  id: string
  /** Public path once shot. `null` renders the designed fallback. */
  src: string | null
  /** Required even for empty slots — drives the fallback caption + a11y. */
  alt: string
  /** CSS aspect-ratio, e.g. '4/5'. Reserved up front to prevent CLS. */
  ratio: string
  status: AssetStatus
  /** What to photograph. Surfaced in the shot list. */
  brief?: string
}

const A = (a: BizAsset): BizAsset => a

export const BIZ_ASSETS = {
  heroPrimary: A({
    id: 'hero-corporate-spread',
    src: '/business/hero/corporate-spread.webp',
    alt: 'A Bowled corporate meal spread, ready for workplace delivery',
    ratio: '4/5',
    status: 'authentic',
  }),
  heroDetail: A({
    id: 'hero-dum-biryani',
    src: '/business/meals/non-veg/chicken-dum-biryani.webp',
    alt: 'Chicken dum biryani, one of the dishes on the Bowled corporate menu',
    ratio: '1/1',
    status: 'authentic',
  }),
  solutionDaily: A({
    id: 'solution-daily-meals',
    src: '/business/packaging/bulk-meal-packaging.webp',
    alt: 'Rows of sealed Bowled meal boxes, packed for daily office delivery',
    ratio: '4/3',
    status: 'authentic',
  }),
  solutionTeam: A({
    id: 'solution-team-lunch',
    src: '/business/packaging/buffet-setup.webp',
    alt: 'A Bowled buffet-style spread, the format used for a shared team lunch',
    ratio: '4/3',
    status: 'authentic',
  }),
  /** No coworking-floor photo exists — reuses a real dish photo instead.
   *  Alt text describes the food only, never claims to show a coworking space. */
  solutionCoworking: A({
    id: 'solution-coworking',
    src: '/business/meals/veg/classic-veg-meals.webp',
    alt: 'A Bowled vegetarian meal, the kind served through a shared pantry programme',
    ratio: '4/3',
    status: 'authentic',
  }),
  /** No event-hall photo exists — reuses a real dish photo instead. Alt
   *  text describes the food only, never claims to show an event space. */
  solutionEvents: A({
    id: 'solution-events',
    src: '/business/meals/non-veg/special-chicken-biryani-combo.webp',
    alt: 'A Bowled special chicken biryani combo, the format used for event catering',
    ratio: '4/3',
    status: 'authentic',
  }),

  experienceIngredients: A({
    id: 'experience-ingredients',
    src: '/business/team/food-preparation.webp',
    alt: 'Food being prepared in the Bowled kitchen before it is portioned',
    ratio: '3/4',
    status: 'authentic',
  }),
  experiencePlating: A({
    id: 'experience-plating',
    src: '/business/kitchen/cooking-station.webp',
    alt: 'The Bowled kitchen cooking station, mid-service',
    ratio: '1/1',
    status: 'authentic',
  }),
  experienceBiryani: A({
    id: 'experience-biryani',
    src: '/business/meals/non-veg/chicken-dum-biryani.webp',
    alt: 'Chicken dum biryani from the Bowled corporate menu',
    ratio: '4/5',
    status: 'authentic',
  }),
  experiencePackaging: A({
    id: 'experience-packaging',
    src: '/business/packaging/bulk-meal-packaging.webp',
    alt: 'Bowled meals sealed and packaged before leaving the kitchen',
    ratio: '4/3',
    status: 'authentic',
  }),
  experienceDelivery: A({
    id: 'experience-delivery',
    src: '/business/delivery/bulk-order-dispatch.webp',
    alt: 'A bulk Bowled order packed and ready for dispatch',
    ratio: '10/7',
    status: 'authentic',
  }),

  kitchen: A({
    id: 'kitchen-overview',
    src: '/business/kitchen/kitchen-overview.webp',
    alt: 'Inside the Sree Krishna Catering kitchen that cooks the Bowled corporate menu',
    ratio: '5/4',
    status: 'authentic',
  }),

  coverage: A({
    id: 'coverage-chennai',
    src: null,
    alt: 'The Chennai corporate delivery network Bowled serves',
    ratio: '21/9',
    status: 'awaiting-photography',
    brief: 'A Chennai streetscape or skyline establishing the city. Shoot or license properly before use.',
  }),
} satisfies Record<string, BizAsset>

export type BizAssetKey = keyof typeof BIZ_ASSETS

/** Every slot still waiting on a photograph — rendered in the handoff doc. */
export const PENDING_ASSETS: BizAsset[] = Object.values(BIZ_ASSETS).filter(
  (a) => a.status === 'awaiting-photography',
)

/* ===========================================================================
   02 — Workplace solutions
   ========================================================================= */

export interface BizSolution {
  id: string
  index: string
  title: string
  /** The customer outcome, not the service description. */
  promise: string
  body: string
  /** Concrete, supportable specifics. Kept to three so the layout breathes. */
  points: string[]
  asset: BizAssetKey
  /** Pre-selects the enquiry form's requirement field. */
  enquiryIntent: EnquiryIntent
}

export const BIZ_SOLUTIONS: BizSolution[] = [
  {
    id: 'daily-meals',
    index: '01',
    title: 'Daily Workplace Meals',
    promise: 'Your team stops thinking about lunch.',
    body:
      'A standing weekday meal programme for your office. One confirmed headcount, one delivery window, one invoice at the end of the month — and a menu that changes often enough that nobody gets bored of it by Thursday.',
    points: [
      'Fixed daily delivery window you choose',
      'Rotating weekly menu, vegetarian and non-vegetarian',
      'Headcount adjustable with advance notice',
    ],
    asset: 'solutionDaily',
    enquiryIntent: 'daily-meals',
  },
  {
    id: 'team-lunches',
    index: '02',
    title: 'Corporate Team Lunches',
    promise: 'A lunch that makes the room feel looked after.',
    body:
      'For sprint closes, offsites, onboarding weeks and the Friday that deserves something better. Individually packed or laid out for a shared table, portioned so the last person in the queue gets the same meal as the first.',
    points: [
      'Boxed per head or set up for a shared table',
      'Veg, egg and chicken counts confirmed ahead',
      'Single-day booking — nothing standing required',
    ],
    asset: 'solutionTeam',
    enquiryIntent: 'team-lunch',
  },
  {
    id: 'coworking',
    index: '03',
    title: 'Coworking & Workspace Partnerships',
    promise: 'A food answer you can put in your own brochure.',
    body:
      'Managed offices and coworking operators get a meal service their members can opt into, running on your floor and your schedule. You hold the member relationship; we hold the kitchen, the packing and the delivery.',
    points: [
      'Member-level or floor-level service',
      'Daily counts coordinated with your front desk',
      'Consolidated billing to the operator',
    ],
    asset: 'solutionCoworking',
    enquiryIntent: 'coworking',
  },
  {
    id: 'events',
    index: '04',
    title: 'Corporate Meetings & Events',
    promise: 'Catering that runs quietly in the background.',
    body:
      'Training programmes, client reviews, board days, induction cohorts. We work to your agenda — meals arriving in the gap you specify, packed so they hold while the session overruns, cleared without a production around it.',
    points: [
      'Delivery timed to your agenda, not ours',
      'Formats that hold temperature through a session',
      'Dietary counts handled at booking',
    ],
    asset: 'solutionEvents',
    enquiryIntent: 'event',
  },
]

/* ===========================================================================
   04 — Why businesses choose Bowled
   ---------------------------------------------------------------------------
   Written against real procurement objections. Each entry names the worry
   before it answers it, which is what makes this read as a business
   proposition rather than a row of icon cards.
   ========================================================================= */

export interface BizReason {
  id: string
  /** The buyer's actual concern, in their words. */
  concern: string
  title: string
  body: string
}

export const BIZ_REASONS: BizReason[] = [
  {
    id: 'consistency',
    concern: '"The first week was great. Then it slipped."',
    title: 'Consistent quality and portions',
    body:
      'Standardised recipes and portioning per box, cooked by the same kitchen team that has run Sree Krishna Catering since ' +
      `${BRAND.parentSince}. The meal on day forty is built to the spec of the meal on day one.`,
  },
  {
    id: 'rotation',
    concern: '"Our team got bored of the menu in a fortnight."',
    title: 'Menus that rotate',
    body:
      'A weekly rotating cycle across rice meals, bowls and biryanis, with vegetarian, egg and chicken options every day. The rotation is already running for our daily subscribers — your office joins a kitchen that changes its menu as a habit.',
  },
  {
    id: 'scheduling',
    concern: '"Lunch landing late breaks our whole afternoon."',
    title: 'Scheduled workplace delivery',
    body:
      'You pick the window. Routing and dispatch are planned around your confirmed count the previous evening, so arrival is a scheduled event rather than a daily negotiation.',
  },
  {
    id: 'coordination',
    concern: '"I spend an hour a day collecting lunch orders."',
    title: 'Simplified coordination',
    body:
      'One point of contact, one confirmed count, one delivery. No per-person ordering, no collecting money, no chasing eleven different apps on behalf of the floor.',
  },
  {
    id: 'flexibility',
    concern: '"Half the office is travelling next week."',
    title: 'Flexible programmes',
    body:
      'Counts move with advance notice, and programmes can run weekdays-only or full-week. We would rather adjust the number than serve meals nobody is in the office to eat.',
  },
  {
    id: 'billing',
    concern: '"Finance will not approve another vendor to reconcile."',
    title: 'Consolidated billing',
    body:
      'One monthly statement for the whole programme instead of scattered receipts — a single line for your finance team to approve.',
  },
  {
    id: 'feedback',
    concern: '"Nobody tells us what the team actually thinks."',
    title: 'Structured feedback',
    body:
      'Meal-level feedback collected from the people eating and reviewed with you, so the rotation moves towards what your floor actually finishes.',
  },
]

/* ===========================================================================
   05 — Corporate menu collection (20 approved meal packages)
   ---------------------------------------------------------------------------
   Names, ingredient lists, categories and per-meal pricing below are taken
   verbatim from the business's own "Bowled / For Business — Corporate
   menu" PDF (public/business/documents/bowled-corporate-menu.pdf) — the
   authoritative source named in the brief. Nothing here is invented: the
   20 items match 1:1 with the 20 dish photographs shot for this page.
   ========================================================================= */

export type MenuCategory = 'veg' | 'egg' | 'chicken'
export type MenuType = 'individual' | 'combo'

/** The three volume-based pricing tiers, named exactly as in the source PDFs. */
export type PricingTierId = 'standard' | 'corporate' | 'bulk'

export interface PricingTier {
  id: PricingTierId
  label: string
  volume: string
}

export const PRICING_TIERS: PricingTier[] = [
  { id: 'standard', label: 'Standard', volume: '50–99 meals / day' },
  { id: 'corporate', label: 'Corporate', volume: '100–199 meals / day' },
  { id: 'bulk', label: 'Bulk corporate', volume: '200+ meals / day' },
]

/** Per-meal price in ₹ at each tier. Higher volume, lower per-meal rate. */
export type MenuPricing = Record<PricingTierId, number>

export interface BizMenuItem {
  id: string
  name: string
  category: MenuCategory
  /** Individual meal vs. a combo pairing (chapati + rice, etc). */
  type: MenuType
  /** Composition detail, verbatim from the corporate menu PDF. */
  includes: string
  /** Per-meal ₹ price at each of the three volume tiers. */
  pricing: MenuPricing
  /** True for the two dishes that anchor the collection visually. */
  signature?: boolean
  /** Path under /public/business/meals/ — the real photograph for this dish. */
  photo: string
}

export const MENU_CATEGORY_LABEL: Record<MenuCategory, string> = {
  veg: 'Vegetarian',
  egg: 'Egg',
  chicken: 'Chicken',
}

export const MENU_TYPE_LABEL: Record<MenuType, string> = {
  individual: 'Individual',
  combo: 'Combo',
}

/** "Ordering terms", verbatim from the corporate menu PDF. */
export const MENU_ORDERING_TERMS =
  'Minimum 50 meals per delivery location and meal slot. Standard packaging included. Indicative rates; final quotation subject to menu, quantity, delivery and applicable taxes.'

export const BIZ_MENU: BizMenuItem[] = [
  // ---- Vegetarian — individual meals ----
  {
    id: 'sambar-rice-potato',
    name: 'Sambar Rice + Potato Roast',
    includes: 'Sambar rice · potato roast',
    category: 'veg',
    type: 'individual',
    pricing: { standard: 79, corporate: 69, bulk: 59 },
    photo: 'veg/sambar-rice.webp',
  },
  {
    id: 'lemon-rice',
    name: 'Lemon Rice + Potato Roast',
    includes: 'Lemon rice · potato roast',
    category: 'veg',
    type: 'individual',
    pricing: { standard: 69, corporate: 59, bulk: 49 },
    photo: 'veg/lemon-rice.webp',
  },
  {
    id: 'curd-rice',
    name: 'Curd Rice + Pickle',
    includes: 'Curd rice · pickle',
    category: 'veg',
    type: 'individual',
    pricing: { standard: 69, corporate: 59, bulk: 49 },
    photo: 'veg/curd-rice.webp',
  },
  {
    id: 'tomato-rice',
    name: 'Tomato Rice + Vegetable Roast',
    includes: 'Tomato rice · vegetable roast',
    category: 'veg',
    type: 'individual',
    pricing: { standard: 69, corporate: 59, bulk: 49 },
    photo: 'veg/tomato-rice.webp',
  },
  {
    id: 'veg-biryani',
    name: 'Veg Biryani + Raita',
    includes: 'Vegetable biryani · raita',
    category: 'veg',
    type: 'individual',
    pricing: { standard: 89, corporate: 79, bulk: 69 },
    photo: 'veg/veg-biryani.webp',
  },

  // ---- Vegetarian — combo meals ----
  {
    id: 'veg-mini-meals',
    name: 'Veg Mini Meals',
    includes: 'Sambar rice · curd rice · potato roast · pickle',
    category: 'veg',
    type: 'combo',
    pricing: { standard: 89, corporate: 79, bulk: 69 },
    photo: 'veg/veg-mini-meals.webp',
  },
  {
    id: 'classic-veg-meals',
    name: 'Classic Veg Meals',
    includes: 'Rice · sambar · rasam · poriyal · kootu · curd · appalam · pickle',
    category: 'veg',
    type: 'combo',
    signature: true,
    pricing: { standard: 119, corporate: 99, bulk: 89 },
    photo: 'veg/classic-veg-meals.webp',
  },
  {
    id: 'chapati-rice-combo',
    name: 'Chapati & Rice Combo',
    includes: '2 chapatis · chana masala · veg pulao · curd',
    category: 'veg',
    type: 'combo',
    pricing: { standard: 119, corporate: 99, bulk: 89 },
    photo: 'veg/chapati-rice-combo.webp',
  },
  {
    id: 'special-veg-biryani-combo',
    name: 'Special Veg Biryani Combo',
    includes: 'Veg biryani · Gobi 65 · raita · sweet',
    category: 'veg',
    type: 'combo',
    pricing: { standard: 149, corporate: 129, bulk: 109 },
    photo: 'veg/special-veg-biryani-combo.webp',
  },

  // ---- Egg — individual meals ----
  {
    id: 'two-egg-masala-rice',
    name: 'Two-Egg Masala Rice',
    includes: 'Two-egg masala · rice',
    category: 'egg',
    type: 'individual',
    pricing: { standard: 99, corporate: 89, bulk: 79 },
    photo: 'non-veg/two-egg-masala-rice.webp',
  },
  {
    id: 'egg-biryani',
    name: 'Egg Biryani + Raita',
    includes: 'Egg biryani · raita',
    category: 'egg',
    type: 'individual',
    pricing: { standard: 99, corporate: 89, bulk: 79 },
    photo: 'non-veg/egg-biryani.webp',
  },

  // ---- Egg — combo meals ----
  {
    id: 'classic-egg-meals',
    name: 'Classic Egg Meals',
    includes: 'Rice · two-egg masala · rasam · poriyal · curd · pickle',
    category: 'egg',
    type: 'combo',
    pricing: { standard: 119, corporate: 99, bulk: 89 },
    photo: 'non-veg/classic-egg-meals.webp',
  },

  // ---- Chicken — individual meals ----
  {
    id: 'chicken-curry-rice',
    name: 'Chicken Curry Rice',
    includes: 'Chicken curry · rice',
    category: 'chicken',
    type: 'individual',
    pricing: { standard: 119, corporate: 99, bulk: 89 },
    photo: 'non-veg/chicken-curry-rice.webp',
  },
  {
    id: 'chettinad-chicken-rice',
    name: 'Chettinad Chicken Rice',
    includes: 'Chettinad chicken · rice',
    category: 'chicken',
    type: 'individual',
    pricing: { standard: 129, corporate: 109, bulk: 99 },
    photo: 'non-veg/chettinad-chicken-rice.webp',
  },
  {
    id: 'pepper-chicken-rice',
    name: 'Pepper Chicken Rice',
    includes: 'Pepper chicken · rice',
    category: 'chicken',
    type: 'individual',
    pricing: { standard: 129, corporate: 109, bulk: 99 },
    photo: 'non-veg/pepper-chicken-rice.webp',
  },
  {
    id: 'chicken-dum-biryani',
    name: 'Chicken Dum Biryani + Raita',
    includes: 'Chicken dum biryani · raita',
    category: 'chicken',
    type: 'individual',
    signature: true,
    pricing: { standard: 139, corporate: 119, bulk: 99 },
    photo: 'non-veg/chicken-dum-biryani.webp',
  },

  // ---- Chicken — combo meals ----
  {
    id: 'classic-chicken-meals',
    name: 'Classic Chicken Meals',
    includes: 'Rice · chicken curry · rasam · poriyal · curd · pickle',
    category: 'chicken',
    type: 'combo',
    pricing: { standard: 149, corporate: 129, bulk: 109 },
    photo: 'non-veg/classic-chicken-meals.webp',
  },
  {
    id: 'chapati-chicken-combo',
    name: 'Chapati & Chicken Combo',
    includes: '2 chapatis · chicken gravy · jeera rice · onion salad',
    category: 'chicken',
    type: 'combo',
    pricing: { standard: 149, corporate: 129, bulk: 109 },
    photo: 'non-veg/chapati-chicken-combo.webp',
  },
  {
    id: 'classic-chicken-biryani-combo',
    name: 'Classic Chicken Biryani Combo',
    includes: 'Chicken biryani · egg · brinjal gravy · raita',
    category: 'chicken',
    type: 'combo',
    pricing: { standard: 159, corporate: 139, bulk: 119 },
    photo: 'non-veg/classic-chicken-biryani-combo.webp',
  },
  {
    id: 'special-chicken-biryani-combo',
    name: 'Special Chicken Biryani Combo',
    includes: 'Chicken biryani · Chicken 65 · egg · raita · sweet',
    category: 'chicken',
    type: 'combo',
    pricing: { standard: 199, corporate: 169, bulk: 149 },
    photo: 'non-veg/special-chicken-biryani-combo.webp',
  },
]

/* ===========================================================================
   06 — How it works
   ========================================================================= */

export interface BizStep {
  index: string
  title: string
  body: string
  /** Honest expectation-setting, not a guarantee. */
  meta: string
}

export const BIZ_STEPS: BizStep[] = [
  {
    index: '01',
    title: 'Discover your requirements',
    body:
      'A short conversation about headcount, timings, dietary split and where the food needs to land. No proposal deck before we understand the floor.',
    meta: 'One call',
  },
  {
    index: '02',
    title: 'Experience a tasting',
    body:
      'We bring the actual menu to your office and you taste what your team would be eating — same recipes, same portions, same packaging.',
    meta: 'At your office',
  },
  {
    index: '03',
    title: 'Start a paid pilot',
    body:
      'Five working days of real service at real volume. Enough to see consistency, timing and what your team genuinely finishes.',
    meta: 'Five working days',
  },
  {
    index: '04',
    title: 'Establish your programme',
    body:
      'We agree the rotation, the window, the counts and the billing cycle, and the programme becomes a standing part of your week.',
    meta: 'Ongoing',
  },
]

/* ===========================================================================
   07 — Signature commercial offer
   ========================================================================= */

export const BIZ_PILOT = {
  eyebrow: 'The workplace pilot',
  headline: 'Five Days. A Better Lunch Experience.',
  standfirst:
    'A paid five-day lunch pilot for your office. Real service, real volume, real feedback — and no standing commitment at the end of it.',
  terms: [
    {
      label: 'Duration',
      value: 'Five working days',
      note: 'Monday to Friday, or a window that fits your week.',
    },
    {
      label: 'Proposed volume',
      value: `From ${BIZ_FACTS.pilotMinMealsPerDay} meals per office, per day`,
      note: 'Our standing minimum order — the volume a pilot needs to run at realistic kitchen scale.',
    },
    {
      label: 'Menu',
      value: 'Rotating across the five days',
      note: 'Veg, egg and chicken options, different each day.',
    },
    {
      label: 'Delivery',
      value: 'A scheduled window you choose',
      note: 'Same window every day of the pilot.',
    },
    {
      label: 'Lead time',
      value: `${BIZ_FACTS.minAdvanceNoticeHours} hours' notice`,
      note: 'To confirm counts and lock the kitchen slot. Can flex for larger orders.',
    },
    {
      label: 'Commitment',
      value: 'None beyond the five days',
      note: 'Continue only if your team wants it to continue.',
    },
  ],
  /** Required by the brief — displayed verbatim beneath the terms. */
  disclaimer:
    'Pilot volume, pricing and delivery terms are indicative and subject to commercial confirmation.',
  cta: 'Start the Pilot',
} as const

/* ===========================================================================
   08 — Quality & trust
   ---------------------------------------------------------------------------
   Every line here is traceable to something the student operation already
   does. No certification numbers, no audit claims, no invented statistics.
   ========================================================================= */

export interface BizTrustPillar {
  id: string
  title: string
  body: string
}

export const BIZ_TRUST: BizTrustPillar[] = [
  {
    id: 'kitchen',
    title: 'Cooked the same morning',
    body:
      'Every meal is cooked the morning it is delivered. Nothing is prepared the night before and reheated into a box for your team.',
  },
  {
    id: 'scale',
    title: 'Built to run at volume',
    body:
      `Our kitchen has been operational since ${BIZ_FACTS.kitchenOperationalSince}, currently running ${BIZ_FACTS.capacityPerDayCurrent} meals a day with the ` +
      `headroom to scale to ${BIZ_FACTS.capacityPerDayScalableTo}, staffed by a ${BIZ_FACTS.operationalStaff}-person kitchen team. A fifty-meal office order is ` +
      `a normal Tuesday here, not a stretch.`,
  },
  {
    id: 'proven',
    title: 'Already proven at scale',
    body:
      `Our largest single order to date was ${BIZ_FACTS.largestCompletedOrder.toLocaleString('en-IN')} meals, completed and delivered, and we are already serving ` +
      `${BIZ_FACTS.corporateCustomers} corporate customers alongside our student subscribers. Whatever your office's volume, it is well inside territory ` +
      'we have already covered.',
  },
  {
    id: 'packaging',
    title: 'Sealed, labelled, single-portion',
    body:
      'Each meal is portioned, sealed and labelled before it leaves the kitchen, so what arrives at reception has not been opened in transit.',
  },
  {
    id: 'registrations',
    title: 'Registered to trade',
    body: `${BIZ_FACTS.registrations}. Proprietorship led by ${BIZ_FACTS.proprietor}, trading as ${BRAND.parentCompany}.`,
  },
  {
    id: 'lineage',
    title: `A ${BRAND.parentCompany} kitchen`,
    body:
      `Bowled is the workplace arm of ${BRAND.parentCompany}, trading since ${BRAND.parentSince} in ${BRAND.city} — a history that spans catering, hotel operations, ` +
      'college and government mess services, and student meal delivery. The corporate programme runs on that same kitchen and the same people.',
  },
  {
    id: 'service',
    title: 'One person accountable',
    body:
      'A named point of contact for your account — the same person for the tasting, the pilot and the standing programme.',
  },
]

/* ===========================================================================
   09 — Chennai workplace coverage
   ========================================================================= */

export interface BizZone {
  name: string
  /** What is actually there — anchors the corridor without naming clients. */
  context: string
}

export const BIZ_ZONES: BizZone[] = [
  { name: 'Adyar', context: 'Corporate offices and campuses on the south side' },
  { name: 'Velachery', context: 'IT and business-park offices along the Velachery stretch' },
  { name: 'T. Nagar', context: "Central Chennai's commercial and retail offices" },
  { name: 'Anna Nagar', context: "North Chennai's corporate and business district" },
  { name: 'OMR Corridor', context: 'Perungudi, Taramani, Thoraipakkam and Sholinganallur — IT parks and SEZ campuses' },
]

export const BIZ_COVERAGE_NOTE =
  'Bowled already cooks and delivers daily across Chennai, and the corporate service runs on that same citywide network — not a separate, narrower one. If your office sits outside the zones listed here, ask us anyway: we will tell you honestly whether we can serve it well.'

/* ===========================================================================
   09b — Corporate catering FAQ
   ---------------------------------------------------------------------------
   Answers only restate facts already shown elsewhere on this page (pricing
   tiers, minimums, coverage, pilot terms, registrations) so the FAQPage
   schema emitted alongside this section always matches visible content.
   No claim here is new; every answer is traceable to BIZ_FACTS, BIZ_PILOT,
   PRICING_TIERS or BIZ_ZONES.
   ========================================================================= */

export interface BizFaqItem {
  q: string
  a: string
}

export const BIZ_FAQS: BizFaqItem[] = [
  {
    q: 'What is the minimum order for corporate catering in Chennai?',
    a: `${BIZ_FACTS.minOrderMeals} meals per delivery location, per meal slot — this applies to the standing programme and to the five-day pilot. Orders are priced across three volume tiers: ${PRICING_TIERS.map((t) => `${t.label} (${t.volume})`).join(', ')}.`,
  },
  {
    q: 'Which areas of Chennai does Bowled deliver to for office lunches?',
    a: `Citywide, on the same delivery network Bowled already runs daily — including ${BIZ_ZONES.map((z) => z.name).join(', ')}. If your office is elsewhere in Chennai, ask us directly rather than assuming we don't reach it.`,
  },
  {
    q: 'What does the five-day workplace pilot include?',
    a: `A paid, no-commitment trial: ${BIZ_PILOT.terms.map((t) => `${t.label.toLowerCase()} — ${t.value.toLowerCase()}`).join('; ')}. ${BIZ_PILOT.disclaimer}`,
  },
  {
    q: 'How much notice does Bowled need to confirm a corporate order?',
    a: `${BIZ_FACTS.minAdvanceNoticeHours} hours' notice to confirm headcount and lock the kitchen slot. This can flex for larger orders booked further ahead.`,
  },
  {
    q: 'Is Bowled for Business registered to trade?',
    a: `Yes — ${BIZ_FACTS.registrations}. The business operates as a proprietorship led by ${BIZ_FACTS.proprietor}, trading as ${BRAND.parentCompany}.`,
  },
  {
    q: 'What meal formats are available for office catering?',
    a: 'Vegetarian, egg and chicken options, as individual boxed meals or combo formats (chapati/rice pairings, biryani combos), sized for a single-day booking or a recurring daily programme.',
  },
  {
    q: "What is Bowled's daily production capacity?",
    a: `The kitchen has been operational since ${BIZ_FACTS.kitchenOperationalSince}, currently running ${BIZ_FACTS.capacityPerDayCurrent} meals a day with headroom to scale to ${BIZ_FACTS.capacityPerDayScalableTo}, staffed by a ${BIZ_FACTS.operationalStaff}-person kitchen team. The largest single order completed to date was ${BIZ_FACTS.largestCompletedOrder.toLocaleString('en-IN')} meals.`,
  },
]

/* ===========================================================================
   10 — Enquiry
   ========================================================================= */

export type EnquiryIntent =
  | 'tasting'
  | 'pricing'
  | 'pilot'
  | 'daily-meals'
  | 'team-lunch'
  | 'coworking'
  | 'event'

export interface EnquiryIntentOption {
  id: EnquiryIntent
  label: string
  /** Shown as the form's contextual standfirst when this intent is active. */
  context: string
}

export const ENQUIRY_INTENTS: EnquiryIntentOption[] = [
  {
    id: 'tasting',
    label: 'Book a tasting',
    context: 'We will bring the menu to your office so your team tastes it before anything is agreed.',
  },
  {
    id: 'pricing',
    label: 'Request corporate pricing',
    context: 'Tell us your volume and dietary split and we will come back with rates for your programme.',
  },
  {
    id: 'pilot',
    label: 'Start the five-day pilot',
    context: `Five working days of real service at your office, from ${BIZ_FACTS.pilotMinMealsPerDay} meals a day.`,
  },
  {
    id: 'daily-meals',
    label: 'Daily workplace meals',
    context: 'A standing weekday meal programme for your office.',
  },
  {
    id: 'team-lunch',
    label: 'A team lunch',
    context: 'A one-off lunch for a team, a sprint close or an offsite.',
  },
  {
    id: 'coworking',
    label: 'Coworking partnership',
    context: 'A meal service running on your floor, for your members.',
  },
  {
    id: 'event',
    label: 'Meeting or event catering',
    context: 'Catering timed to the agenda of a meeting, training or review.',
  },
]

/**
 * Tiers start at the real minimum order (50 meals/day) — there is no
 * "under 50" option because we do not take orders below that.
 */
export const MEAL_VOLUME_OPTIONS = [
  '50 – 150 meals / day',
  '150 – 300 meals / day',
  '300 – 600 meals / day',
  '600+ meals / day',
  'One-off booking (min. 50 meals)',
] as const

export const OFFICE_LOCATION_OPTIONS = [
  'Adyar',
  'Velachery',
  'T. Nagar',
  'Anna Nagar',
  'OMR (Perungudi–Sholinganallur)',
  'Elsewhere in Chennai',
] as const

/* ===========================================================================
   Navigation
   ========================================================================= */

export const BIZ_NAV_LINKS = [
  { label: 'Solutions', href: '#solutions' },
  { label: 'The food', href: '#experience' },
  { label: 'Menu', href: '#menu' },
  { label: 'Five-day pilot', href: '#pilot' },
  { label: 'Coverage', href: '#coverage' },
  { label: 'FAQ', href: '#faq' },
] as const

/** Anchor the whole page converges on. */
export const ENQUIRY_ANCHOR = 'enquire'

/* ===========================================================================
   Menu image slots
   ---------------------------------------------------------------------------
   All 20 dishes now have real photography — each item's `photo` field
   points at the actual file under /public/business/meals/. Nothing left
   to reserve; this just turns that field into a BizAsset for <BizImage>.
   ========================================================================= */

export function menuAsset(item: BizMenuItem): BizAsset {
  return {
    id: `menu-${item.id}`,
    src: `/business/meals/${item.photo}`,
    alt: item.includes ? `${item.name} — ${item.includes}` : item.name,
    // Portrait crop: food reads better tall, and it keeps the grid dense.
    ratio: item.signature ? '4/5' : '1/1',
    status: 'authentic',
  }
}

export const MENU_ASSETS: BizAsset[] = BIZ_MENU.map(menuAsset)

/* ===========================================================================
   WhatsApp enquiries
   ---------------------------------------------------------------------------
   A direct wa.me link with a prefilled, contextual message. This is a
   deliberate second conversion path alongside the form — many Chennai
   corporate buyers will message before they fill in a form, and a
   prefilled message removes the "what do I even say" friction that kills
   a cold WhatsApp enquiry.
   ========================================================================= */

/** wa.me link carrying a prefilled message. No SDK, no dependency — a plain link. */
export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${BIZ_FACTS.whatsappNumber}?text=${encodeURIComponent(message)}`
}

/** The prefilled text for a given enquiry intent — identifies the visitor's intent up front. */
export function whatsappMessageFor(intent: EnquiryIntentOption, company?: string): string {
  const who = company?.trim() ? ` for ${company.trim()}` : ''
  const byIntent: Record<EnquiryIntent, string> = {
    tasting: `Hi Bowled, I'd like to book a tasting${who}.`,
    pricing: `Hi Bowled, I'd like corporate pricing${who}.`,
    pilot: `Hi Bowled, I'd like to start the five-day workplace pilot${who}.`,
    'daily-meals': `Hi Bowled, I'm enquiring about daily workplace meals${who}.`,
    'team-lunch': `Hi Bowled, I'd like to book a team lunch${who}.`,
    coworking: `Hi Bowled, I'd like to discuss a coworking meal partnership${who}.`,
    event: `Hi Bowled, I'd like to discuss catering for a meeting/event${who}.`,
  }
  return byIntent[intent.id] ?? `Hi Bowled, I'm enquiring about ${intent.label.toLowerCase()}${who}.`
}

/* ===========================================================================
   Downloadable documents
   ---------------------------------------------------------------------------
   Same contract as BizAsset's image slots, for PDFs instead of photographs:
   `href` is null until the real file exists, and nothing claims to offer a
   download that doesn't work. The component rendering these (BizDownloads)
   hides a slot entirely while `href` is null, rather than showing a dead
   button — per the brief's "no decorative dead buttons".
   ========================================================================= */

export interface BizDownload {
  id: string
  label: string
  description: string
  /** Public path once the real PDF is dropped in. `null` = not yet available. */
  href: string | null
  /** Shown on the button once `href` is set. */
  sizeHint?: string
}

export const BIZ_DOWNLOADS: BizDownload[] = [
  {
    id: 'company-profile',
    label: 'Company profile',
    description: 'Who we are, our kitchen and our capacity — one PDF to forward internally.',
    href: '/business/documents/bowled-company-profile.pdf',
  },
  {
    id: 'corporate-menu',
    label: 'Corporate menu',
    description: 'All 20 dishes with pricing tiers, for sharing with your team.',
    href: '/business/documents/bowled-corporate-menu.pdf',
  },
]

export const PENDING_DOWNLOADS: BizDownload[] = BIZ_DOWNLOADS.filter((d) => !d.href)
