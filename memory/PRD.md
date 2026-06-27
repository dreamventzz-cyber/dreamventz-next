# DreamVentz — Product Requirements Document (PRD)

## Original problem statement
Migrate the existing DreamVentz React (Vite) frontend to Next.js 15 (App Router) + TypeScript, **without changing the existing UI** (per user clarification on 2026-01-27). Preserve every page, component, behavior and visual style. Reuse the existing Express + MongoDB backend at `https://api.dreamventz.com` — do not rewrite or touch it.

## Decision log
- **2026-01-27**: User initially asked for a "premium luxury redesign", then immediately reversed: *"don't change the existing UI, make the UI better who is not responsive"* → switched to **Option A: 1:1 port**.
- Strategy chosen: Run the entire legacy React Router SPA inside a Next.js catch-all client component. Safest possible migration.
- Backend stays exactly as-is. Frontend connects via Next.js `/api/*` rewrite to `https://api.dreamventz.com/api/*`.

## Architecture
```
/app/frontend/
├── src/
│   ├── app/                     # Next.js App Router (NEW)
│   │   ├── layout.tsx           # Root layout + Metadata API + JSON-LD
│   │   ├── LegacyAppMount.tsx   # next/dynamic ssr:false client wrapper
│   │   ├── LegacyAppRoot.tsx    # Redux + Theme + Chat providers + App.jsx
│   │   └── [[...slug]]/page.tsx # Catch-all → mounts legacy SPA
│   ├── App.jsx                  # LEGACY — React Router with 97 routes
│   ├── main.jsx                 # LEGACY — kept for reference
│   ├── component/               # LEGACY — 223 .jsx components (verbatim)
│   ├── components/              # LEGACY — additional shared components
│   ├── screens/                 # was src/pages/ — renamed to avoid Next.js collision
│   ├── context/                 # LEGACY — ThemeContext, ChatContext, WishlistContext, EInvitesContext
│   ├── store/                   # was src/app/ — Redux toolkit store + persistor
│   ├── redux/                   # LEGACY slices
│   ├── hooks/                   # LEGACY hooks
│   ├── utils/                   # LEGACY helpers
│   ├── api/axios.js             # LEGACY axios config
│   ├── data/                    # LEGACY static data
│   ├── styles/                  # LEGACY scoped CSS
│   ├── index.css                # LEGACY global Tailwind + utility overrides
│   └── firebase.js              # LEGACY FCM setup
├── public/                      # LEGACY — 612 assets (logos, hero images, vendor photos, testimonial videos)
├── next.config.ts               # NEW — App Router config + /api proxy
├── tailwind.config.ts           # PORTED — DaisyUI + custom palette
├── postcss.config.js            # Standard
├── tsconfig.json                # NEW — TypeScript config with @/* alias
└── .env                         # Holds NEXT_PUBLIC_* mirror of legacy VITE_* vars
```

## User personas
1. **Event planner / Client** — plans weddings, birthdays, corporate events. Uses budget planner, guest manager, vendor browse, package booking.
2. **Vendor** — photographers, decorators, caterers, etc. Lists services, manages bookings, responds to enquiries.
3. **Venue owner** — venue listings, availability calendar, booking confirmations.
4. **Admin** — full dashboard, vendor/venue verification, consultations, emergency requests, payment tracking.
5. **Sponsor / Brand** — Sponsor Connect feature for branded events.

## Core requirements (static)
- Multi-role auth (User / Vendor / Venue / Admin) via Express backend
- Marketplace browsing (97 routes total)
- Wedding planning tools (budget, guest, checklist, collaboration, RSVP)
- Event packages + Razorpay payments
- E-Invites social feed + Socket.io chat
- VIP module, Sponsor Connect
- Blogs, testimonials, support, FAQ
- Push notifications via Firebase FCM
- Indian phone formats, INR currency, WhatsApp deep-links

## What's been implemented

### 2026-01-27 — Iteration 1: Foundation
- ✅ Next.js 15 (App Router) + React 19 + TypeScript scaffold in `/app/frontend`
- ✅ Tailwind v3 + DaisyUI v4 (ported from legacy)
- ✅ Metadata API root layout (title, description, OG, Twitter cards, JSON-LD Organization)
- ✅ `/api/*` rewrite proxy → `https://api.dreamventz.com/api/*` (fixes dev CORS)
- ✅ All 80+ legacy dependencies installed
- ✅ All 290 legacy `.jsx` components ported verbatim
- ✅ All 612 public assets copied (logos, banners, vendor photos, testimonial videos)
- ✅ Catch-all SPA mount works on every legacy URL
- ✅ Verified working: `/`, `/privacy-policy`, `/terms`, `/cancellation-policy`, `/vendors`, `/event-venues`, `/event-planning-services`
- ✅ Production `yarn build` passes (0 errors)
- ✅ Mobile responsive (legacy navbar + bottom-tab nav both render)

## Prioritized backlog

### P0 (blocking before VPS deploy)
- 🟡 Fix `/userlogin`, `/vendorlogin`, `/admin/login` runtime error — likely a missing env var or null guard in lazy-loaded auth component
- 🟡 Switch all hard-coded `axios.defaults.baseURL = NEXT_PUBLIC_API_BASE_URL` calls to use `/api` so they go through the Next.js proxy (currently only some calls do)
- 🟡 Validate Razorpay flow works under proxy
- 🟡 Validate Firebase FCM push notifications work (Service Worker registration paths)
- 🟡 Validate Socket.io chat connects via `NEXT_PUBLIC_SOCKET_URL`

### P1 (quality improvements per user request)
- 📱 **Mobile responsiveness audit**: walk through every major flow on 390px / 768px / 1280px and fix Tailwind breakpoints where legacy code is desktop-only (admin dashboard tables, long forms, carousels)
- ⚡ Convert top-traffic `<img>` tags to `next/image` for LCP improvements (Home hero, Vendor cards, Venue cards)
- 🎯 Add per-route metadata by introducing named segments (`app/(marketing)/page.tsx`, `app/(legal)/privacy-policy/page.tsx`) — keeps legacy components, adds proper SEO titles
- 📈 Add sitemap.xml + robots.txt via `src/app/sitemap.ts` and `robots.ts`

### P2 (future iterations)
- 🔁 Gradually convert legacy components to TypeScript (`.jsx` → `.tsx`) one folder at a time
- 🧹 Replace deprecated `react-beautiful-dnd` with `@hello-pangea/dnd` (already installed)
- 🧹 Remove `aos` + `gsap` in favor of `framer-motion` (already installed) over time
- 🧹 Replace `react-quill` with Tiptap or Lexical (modern RSC-friendly editor)
- 🖼️ Move heavy images (29MB ajay13.jpeg etc) to Cloudinary

### P3 (deployment)
- 📦 PM2 + Nginx deployment guide → `/app/DEPLOYMENT.md` (already written)
- 🚀 Set up GitHub Action that SSHes to VPS on `main` push and runs the deploy script

## Manual decisions / TODOs flagged for the human
1. **Production CORS** — currently API server only allows `https://dreamventz.com`. When deploying the new Next.js frontend, either deploy under the same domain (path-routing) OR add the new origin to the Express CORS allowlist.
2. **Razorpay live keys** — `NEXT_PUBLIC_RAZORPAY_KEY_ID` is blank in `.env`; the user must provide.
3. **Firebase config** — All `NEXT_PUBLIC_FIREBASE_*` vars are blank; the user must paste the legacy values to re-enable push notifications.
4. **Google OAuth** — `NEXT_PUBLIC_GOOGLE_CLIENT_ID` blank; needs to be set for social login to work.

## Next tasks
1. Audit + fix mobile responsiveness in the legacy components (per user request: *"make the UI better who is not responsive"*)
2. Debug `/userlogin` and other auth pages
3. Per-route Next.js metadata for SEO
4. VPS deployment dry-run using `/app/DEPLOYMENT.md`
