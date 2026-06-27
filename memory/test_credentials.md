# DreamVentz — Test Credentials

> The Express backend at `https://api.dreamventz.com` is **production** and the migration session did not create or modify any user accounts. Use the credentials from the legacy production database (kept by the project owner).

No new credentials were created in this iteration. Auth flows still need to be smoke-tested in Iteration 2.

## Backend access
- API base: `https://api.dreamventz.com/api`
- During dev, the Next.js frontend proxies via `/api/*` (see `next.config.ts` rewrite)

## Env vars not yet set (blank in `.env`)
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- `NEXT_PUBLIC_FIREBASE_*` (api key, auth domain, project id, app id, sender id, vapid key)
- `NEXT_PUBLIC_VIP_ADMIN_PASSWORD`

Please paste your existing legacy values into `/app/frontend/.env` before testing those features.
