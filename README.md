# Nocta: a luxury eyewear storefront

[![CI](https://github.com/menaka809/nocta/actions/workflows/ci.yml/badge.svg)](https://github.com/menaka809/nocta/actions/workflows/ci.yml)

A complete online store for Nocta, a fictional eyewear house. It's a portfolio piece, not a real brand: the frames are made up, and every one of them is drawn in code. The shopping flow is real from start to finish: filter the collection, choose a colour and lenses, build a bag, pay on Stripe's hosted checkout (in test mode) and land on a real order confirmation. Built with Next.js 16 and React 19.

**[Open the live demo →](https://nocta-nine.vercel.app/)** Checkout runs in Stripe test mode: pay with card `4242 4242 4242 4242`, any future date and any CVC. No real money moves.

![Nocta hero: the NOCTA wordmark over a fine-line aviator frame, with a Shop the collection button](docs/screenshots/hero.webp)

## Highlights

### Frames drawn in code, turning in 360°
- **No product photos.** Eight frames in four shapes, each drawn as SVG: shaded acetate or banded titanium rims, recessed lenses with reflections, hinge pins, temple tips, nose pads on metal frames and a soft contact shadow. Every colour (five finishes) and lens (clear, sun, blue-light) redraws instantly, and the same drawing renders the share images.
- **Scroll-scrubbed rotation.** On each product page the frame turns through 360° as you scroll, drawn on a canvas with a faux-3D projection: the front scales by cos(θ) while the temples swing out by sin(θ). It reflects the chosen colour and lens, works by touch, and becomes a still three-quarter view when reduced motion is on.

### A complete checkout
- **Prices the browser can't change.** The bag sends only what was chosen (frame, colour, lens, quantity). `POST /api/checkout` validates it with Zod, rejects unknown frames, colours and lenses, caps quantities, rate-limits by IP, and rebuilds every line item and price from the catalogue on the server before creating a Stripe Checkout session.
- **Every state designed.** The button shows a loading state and ignores double clicks; network errors, rate limits and a missing Stripe key each get a clear message. Coming back from Stripe with the Back button resets cleanly, and a cancelled checkout reopens the bag with everything still in it.
- **A real order confirmation.** `/checkout/success` retrieves the session on the server and shows the order number, items with their colour and lenses, total, email and shipping city. Then it clears the bag. The page stays out of search results.
- **Lens options as real variants.** Clear (included), Sun (+$60) and Blue-light (+$40) flow through the bag, the Stripe line items and the confirmation.

### A shop driven by the URL
- **Filters you can share.** `/shop` filters by shape, colour and price band and sorts by featured or price. Every choice is written to the URL (`/shop?color=amber&sort=price-desc`), so any view can be sent as a link.
- **Live counts and clear exits:** each option shows how many frames it would leave, active filters appear as removable chips, and an empty result offers "Clear filters". On phones the filters open in a bottom sheet with a "Show N frames" button.
- **Product links remember the variant.** `?color=` and `?lens=` open a product in that exact finish, and changing either updates the address without adding history entries.

### Quality
- **Accessibility:** WCAG AA contrast for every text colour on every scene colour. Also a skip link, visible focus rings, colour and lens pickers built on native radio inputs (arrow keys work), labelled quantity steppers, 44px tap targets, and a bag, mobile menu and filter sheet that trap focus, close on Escape, lock scrolling and return focus. "Added to bag" and quantity changes are announced to screen readers.
- **Reduced motion:** with the OS setting on, framer-motion skips transforms, smooth scrolling and scroll effects stay off, and the rotator shows a designed still frame. Nothing is hidden waiting for an animation.
- **Performance:** the hero is server-rendered and animated in CSS, so the wordmark paints in the first frame with no layout shift. GSAP loads only after the first scroll, and smooth scrolling and framer-motion's animation features start on the first interaction. Product and shop pages are static, and shared-link options apply in place without rendering the page twice. Lighthouse mobile on a production build (median of three runs): 93 home, 94 shop, 93 product and 93 order confirmation for performance, 100 for accessibility and best practices, and 100 SEO on every indexable page, with zero layout shift.
- **SEO and sharing:** a title template, Open Graph and Twitter cards, a share image for the home page and one per frame (generated at build time), Product and breadcrumb structured data, an icon, a sitemap with every frame, robots, and a branded 404.

## Screenshots

| 360° rotator | Shop with filters |
|---|---|
| ![Eclipse in Amber with sun lenses, mid-turn in the scroll rotator](docs/screenshots/rotator.webp) | ![The shop filtered to Amber and sorted by price, high to low](docs/screenshots/shop-filters.webp) |
| **Product** | **Bag** |
| ![Umbra in Bordeaux with the colour and lens pickers](docs/screenshots/product.webp) | ![The bag with two frames, the test-mode note and Proceed to checkout](docs/screenshots/bag.webp) |
| **Order confirmed** | |
| ![Order confirmation with the order number, items and total](docs/screenshots/checkout-success.webp) | |

<p>
  <img src="docs/screenshots/mobile.webp" alt="The hero on a phone" width="260" />
  <img src="docs/screenshots/mobile-filters.webp" alt="The shop filter sheet on a phone" width="260" />
</p>

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Motion | GSAP + ScrollTrigger, Lenis, Framer Motion, CSS keyframes, Canvas 2D |
| Commerce | Stripe Checkout (test mode), Zod, Zustand (persisted bag) |
| Tooling | ESLint, GitHub Actions CI (typecheck, lint, build), Vercel |

## Project structure

```
app/
  api/checkout/          Validates the bag, rebuilds prices, creates the Stripe session
  checkout/              Order confirmation and cancelled pages
  products/[slug]/       Product page, structured data and per-frame share image
  shop/                  The filterable collection
  shipping-returns/ privacy/
components/
  shop/                  Filter panel, phone filter sheet and URL-synced view
  product/OptionGroup    Colour and lens pickers on native radio inputs
  ProductRotator.tsx     Scroll-scrubbed 360° canvas rotation
  CartDrawer.tsx         Bag dialog and every checkout state
  useDialog.ts           Focus trap, Escape and scroll lock
lib/
  products.ts            The catalogue: frames, colours, lenses and prices
  frameArt.tsx           The SVG frame drawing (pages and share images)
  order.ts               Bag rules shared by the browser and the server
  orders.ts  stripe.ts   Session lookup and the test-mode-only Stripe client
```

## Run locally

Requires Node.js 22+.

```bash
npm ci
cp .env.example .env.local   # then add your Stripe test key
npm run dev                  # http://localhost:3000
```

| Variable | What it's for |
|---|---|
| `STRIPE_SECRET_KEY` | A Stripe **test** secret key (`sk_test_…`). Without it the store works as normal and the bag explains that checkout is switched off. Live keys are refused, so the demo can never take a real payment. The key is read at build time, so redeploy after adding it on Vercel. |
| `NEXT_PUBLIC_SITE_URL` | Optional canonical URL for share images and the sitemap. Defaults to the Vercel production URL. |

To try checkout, use the test card `4242 4242 4242 4242` with any future expiry date and any CVC.

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

## About

Designed and built by **Malith**, a freelance Next.js / React developer. Nocta and its frames are fictional; the checkout is real, in Stripe test mode.
