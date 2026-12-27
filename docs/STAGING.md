# Staging, Preview & Rollback Runbook

## Environment Isolation (Vercel)

Keep **Preview** and **Production** completely isolated in Vercel Project Settings → Environment Variables:

| Variable | Preview / Staging | Production |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_APP_URL` | Preview deployment URL | Production domain |
| `NEXT_PUBLIC_FIREBASE_*` | Dedicated staging Firebase project | Production Firebase project |
| `FIREBASE_PROJECT_ID` / `CLIENT_EMAIL` / `PRIVATE_KEY` | Staging service account | Production service account |
| `UPSTASH_REDIS_REST_URL` / `TOKEN` | Staging Upstash DB (optional) | Production Upstash DB |
| `BACKUP_ENCRYPTION_KEY` | Distinct staging passphrase | Distinct production passphrase |
| `ERROR_WEBHOOK_URL` | Optional staging alert webhook | Optional production alert webhook |

## Instant Rollback

1. Open the Vercel project → **Deployments**.
2. Locate the last known healthy Production deployment.
3. Click **⋯ → Instant Rollback** to promote it atomically with zero rebuild wait.

## Firebase Rules, Indexes & MFA

- Deploy Firestore rules and composite indexes using [firebase.json](../firebase.json):
  ```bash
  firebase deploy --only firestore:rules,firestore:indexes
  ```
- Enable Two-Factor Authentication (MFA) in **Firebase Console → Authentication → Sign-in method → Multi-factor authentication** (the login UI handles `auth/multi-factor-auth-required`).
