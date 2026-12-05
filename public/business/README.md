# Bowled for Business — image assets

Every corporate image slot is declared in [`src/data/business.ts`](../../src/data/business.ts)
and rendered through [`BizImage`](../../src/components/business/BizImage.tsx).

## Why most slots are empty

The repository ships exactly two authentic brand assets — `/logo.webp` and
`/hero-spread.webp`. The Phase 1 brief rules out:

- fabricated kitchen photography (a stock kitchen presented as ours is a
  false claim about our own premises),
- food photography unrelated to the actual menu,
- unlicensed imagery.

So rather than filling the page with stock, every other slot renders an
**art-directed composition** at the exact aspect ratio the photograph will
occupy. The page is visually complete at every breakpoint today, and no layout
shifts when real photography lands.

## How to fill a slot

1. Shoot it (briefs below).
2. Export to **WebP**, long edge ~1800px, quality ~80. Keep each file under
   ~250 KB; the hero pair under ~180 KB.
3. Drop it in `/public/business/` using the slot id as the filename —
   e.g. `hero-packaging.webp`.
4. In `src/data/business.ts`, set `src: '/business/<id>.webp'` and
   `status: 'authentic'` on that slot.

For the ten menu dishes, drop files in `/public/business/menu/<dish-id>.webp`
and add the dish id to the `SHOT_MENU_IDS` set at the bottom of
`src/data/business.ts`. Dish ids are the `id` fields in `BIZ_MENU`
(`sambar-rice-potato`, `tamil-meals`, `kongu-rice`, `chana-masala-rice`,
`soya-chettinad`, `two-egg-pepper`, `chettinad-chicken`,
`madras-pepper-chicken`, `chicken-dum-biryani`, `veg-dum-biryani`).

Nothing in the components needs editing.

## Shot list

### Priority 1 — above the fold and the menu grid

| Slot | Ratio | Brief |
|---|---|---|
| `hero-packaging` | 1/1 | Overhead of 6–8 sealed meal boxes stacked two deep, labels facing camera, dark wood surface. |
| `hero-desk` | 16/10 | Open meal box on a real desk, laptop edge and notebook in frame, natural window light, no faces. *(Currently unused — reserved for a hero variant.)* |
| `menu/*` (×10) | 1/1, 4/5 | All ten dishes, **one session, identical lighting and height**. Box open, listed components visible. The two signature dishes (Traditional Tamil Meals, Chicken Dum Biryani) are shown larger and need the most care. |

### Priority 2 — the food experience mosaic

| Slot | Ratio | Brief |
|---|---|---|
| `experience-ingredients` | 3/4 | Mise en place — vegetables, dals and whole spices in steel bowls, early kitchen light. |
| `experience-plating` | 1/1 | Close crop, gloved hand portioning rice and gravy into a compartment box. Motion welcome. |
| `experience-biryani` | 4/5 | Dum biryani, lid lifted, steam visible, egg and raita alongside. |
| `experience-packaging` | 16/10 | Macro on the seal and label. **This shot carries the hygiene claim** — keep it sharp and spotless. |
| `experience-delivery` | 4/3 | Insulated carrier at a glass office entrance, mid-morning, delivery partner from behind. |

### Priority 3 — solutions and trust

| Slot | Ratio | Brief |
|---|---|---|
| `solution-daily-meals` | 4/3 | 8–10 identical sealed boxes in a line on a pantry counter, shot down the row. |
| `solution-team-lunch` | 4/3 | Long table, meals plated for a team, hands reaching in. No identifiable faces. |
| `solution-coworking` | 4/3 | Coworking pantry or cafe counter with a Bowled service set-up and signage card. |
| `solution-events` | 4/3 | Training-room side table, neat boxed or platter spread. |
| `kitchen-line` | 16/9 | Wide of the working kitchen line. **Must be a real Bowled / Sree Krishna kitchen — never stock.** |
| `coverage-omr` | 21/9 | OMR streetscape or skyline establishing the corridor. Shoot it or license it properly. |

## Release consents

Anything with recognisable faces or a client's premises needs written consent
before it ships. The briefs above are written to avoid both where possible.

## Related items outside this folder

- `src/components/layout/Footer.tsx` prints `FSSAI Lic. 12345678901234`, which
  is a placeholder. The corporate page deliberately makes **no** licence-number
  claim; replace the student footer value with the real registration or remove
  it.
