# VIP GYM UMM SALAL ALI — Bilingual Web Platform & Admin System

A complete bilingual **Arabic (`ar`, default, full RTL)** and **English (`en`, LTR)** website and protected Arabic **`/#/admin`** management dashboard built for **VIP GYM UMM SALAL ALI** (Building 87, Street 870, Zone 71, Umm Salal Ali, Qatar — opposite Al Meera Hypermarket, 2nd Floor).

## Verified Branch Information

- **Name**: `VIP GYM UMM SALAL ALI` (`في آي بي جيم — أم صلال علي`)
- **Slogan**: `STRONGER EVERY DAY. BETTER IN EVERY WAY.` / `أقوى كل يوم. أفضل في كل شيء.`
- **Address (AR)**: `مبنى رقم 87، شارع 870، المنطقة 71، أم صلال علي، قطر (مقابل الميرة هايبرماركت، الطابق الثاني)`
- **Address (EN)**: `Building 87, Street 870, Zone 71, Umm Salal Ali, Qatar (Opp. Al Meera Hypermarket, 2nd Floor)`
- **Phone / WhatsApp**: `+974 7766 2248`
- **Google Maps**: `https://maps.app.goo.gl/5yEL5hyqcjw4t66L7` (`25.4743813, 51.3894371`)
- **Verified Trainer Hours**: Coach Gilbert `5:00 AM – 5:00 PM` (from official branch poster).
- **Pending Management Confirmation**:
  - **Branch Operating Hours**: Marked unconfirmed (`hoursConfirmed: false`) until confirmed in `#/admin`.
  - **Membership Prices**: No invented prices; plans default to *"Price Upon Inquiry"* / *"السعر عند الاستفسار"* until updated in `#/admin`.

## Stack & Key Files

- **Frontend**: React 19 + Vite 8 + TypeScript + Tailwind CSS v4 + Framer Motion
- **Backend / Persistence**: Firebase Firestore + Firebase Authentication (Email/Password admin access)
- `index.html`, `public/site.webmanifest`, `public/vip-logo.png`, `public/vip-exterior.jpg`, `public/favicon.ico`, `public/og-image.png`
- `src/data/defaults.ts` — Verified bilingual defaults for settings, 9 facilities, 9 services, unpriced membership plans, 16 gallery items, and coaches.
- `src/lib/firestoreService.ts` — Typed Firestore CRUD, `replaceCmsWithVipGymDefaults()` one-click catalog sync, audit logging, and CSV export.
- `src/pages/` — 9 bilingual public views (`HomeView`, `AboutView`, `FacilitiesView`, `ServicesView`, `PersonalTrainingView`, `TransformationsView` [Recovery Suite], `GalleryView`, `MembershipsView`, `ContactView`) plus Arabic RTL `AdminDashboard`.

## Admin Access

1. Open `/#/admin` and sign in with the authorized Email/Password admin account configured in Firebase Authentication.
2. In **نظرة عامة**, click **«تحديث قاعدة البيانات ببيانات VIP GYM»** once to overwrite legacy catalog records in Firestore with the verified VIP GYM defaults (existing inquiries, messages, admins, and logs are preserved).
3. Use **الإيميل وكلمة المرور** anytime to update your password or email securely.

## Local Commands

```bash
npm install
npm run dev        # Starts Vite dev server on port 3000
npm run lint       # TypeScript type-check (tsc --noEmit)
npm run build      # Production build into dist/
npx eslint firestore.rules
```
