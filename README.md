# Lucky Strike

Lucky Strike is a full-stack raffle and draw platform for users to browse campaigns, purchase tickets with a wallet balance, track winners, manage support requests, save bank accounts, and submit withdrawal requests. Administrators can create and settle draws, review users and support requests, and approve or pay withdrawal requests.

This repository contains three applications:

- `backend/` — Node.js, Express, TypeScript, MySQL/MariaDB
- `frontend/` — React, TypeScript, Vite website
- `mobile/` — Expo and React Native Android/iOS application

A detailed client-facing operations manual is available in [CLIENT_OPERATIONS_MANUAL.md](CLIENT_OPERATIONS_MANUAL.md).

## Features

### Public and user features

- Phone-number and OTP login/signup flow
- User profile with Cloudinary avatar uploads
- Wallet balance and transaction history
- Daily, weekly, and monthly campaign listings
- Ticket purchase and quantity validation
- Active, won, and lost ticket history
- Public winners carousel and winners page
- User activity summary
- Saved bank account management
- Withdrawal request creation and history
- Support request submission
- Responsive website and Expo mobile app

### Admin features

- Admin overview dashboard
- User search and role/verification filters
- Campaign/draw creation and search
- Manual and automatic draw settlement
- Winner, ticket, and wallet settlement logic
- Withdrawal review with bank account details
- Approve, reject, and mark-paid payout actions
- Withdrawal audit trail
- Support request search, filtering, and status updates

> The `/admin/payments` and `/admin/settings` routes are currently placeholders. They should not be considered complete production features.

## Repository structure

```text
LuckyStrike/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── utils/
│   ├── sql/init-schema.sql
│   ├── public/images/
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── data/
│   ├── package.json
│   └── .env.example
├── mobile/
│   ├── app/
│   ├── components/
│   ├── context/
│   ├── assets/
│   ├── android/
│   ├── app.json
│   ├── package.json
│   └── .env.example
├── CLIENT_OPERATIONS_MANUAL.md
└── .gitignore
```

## Technology stack

| Area | Technology |
|---|---|
| Backend | Node.js, TypeScript, Express |
| Database | MySQL or MariaDB |
| Authentication | JWT, phone OTP |
| Database client | mysql2 |
| Scheduling | node-cron |
| Email | Nodemailer / SMTP |
| Image uploads | Cloudinary |
| Website | React 19, Vite, TypeScript, Tailwind CSS |
| Mobile | Expo SDK, Expo Router, React Native |
| Android native build | Gradle and Android signing tools |

## Prerequisites

Install:

- Node.js 20 or newer
- npm
- MySQL or MariaDB
- A Java 17 JDK for local Android builds
- Android Studio and SDK tools, if building the Android app locally

For local database setup, MariaDB/MySQL must be running.

## Environment variables

Copy each example file to a real environment file:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp mobile/.env.example mobile/.env
```

Never commit real `.env` files, database passwords, JWT secrets, SMTP credentials, Cloudinary secrets, keystores, or Android signing passwords.

### Backend variables

| Variable | Purpose |
|---|---|
| `PORT` | Backend HTTP port |
| `DB_HOST` | MySQL/MariaDB host |
| `DB_PORT` | Database port |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `DB_NAME` | Database name |
| `DB_DIALECT` | Database dialect; use `mysql` |
| `JWT_SECRET` | Secret used to sign JWT authentication tokens |
| `FRONTEND_URL` | Allowed primary frontend origin |
| `BACKEND_URL` | Public backend URL used for public assets |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins |
| `SMTP_HOST` | SMTP server hostname |
| `SMTP_PORT` | SMTP server port |
| `SMTP_USER` | SMTP login user |
| `SMTP_PASS` | SMTP login password |
| `SMTP_FROM` | Sender address |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

```

### Frontend variable

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Lucky Strike backend base URL |

Example local value:

```env
VITE_API_URL=http://localhost:5000
```

Example production value:

```env
VITE_API_URL=https://lucky-strike-backend.onrender.com
```

Vite variables are compiled into the website at build time. Rebuild the frontend after changing `VITE_API_URL`.

### Mobile variable

| Variable | Purpose |
|---|---|
| `EXPO_PUBLIC_API_URL` | Lucky Strike backend base URL |

Expo public variables are compiled into the mobile JavaScript bundle. Changing it requires a rebuild or a compatible Expo update workflow.

Example for a physical Android device on the same LAN:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:5000
```

Do not use `localhost` for a physical device unless the device is configured to reach the development machine through that address.

## Database setup

The main schema is in [backend/sql/init-schema.sql](backend/sql/init-schema.sql).

For a local MariaDB/MySQL installation:

```bash
mysql -u root -p < backend/sql/init-schema.sql
```

This creates the `luckystrike` database and the application tables.

For a hosted MySQL provider:

1. Create or select the hosted database.
2. Open SQL/phpMyAdmin if supplied.
3. Run the contents of `backend/sql/init-schema.sql`.
4. Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in the backend environment.

Main tables:

- `users`
- `user_bank_accounts`
- `withdrawal_requests`
- `withdrawal_audit_logs`
- `wallet_transaction_history`
- `draws`
- `tickets`
- `winners`
- `support_requests`

## Local development

### 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
cd ../mobile && npm install
```

### 2. Initialize environment files

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp mobile/.env.example mobile/.env
```

Update the copied files with local credentials and URLs.

### 3. Initialize the database

```bash
mysql -u root -p < backend/sql/init-schema.sql
```

### 4. Start the backend

```bash
cd backend
npm run dev
```

The backend starts on `http://localhost:5000` by default.

Health checks:

```text
GET http://localhost:5000/health
GET http://localhost:5000/api/health
```

### 5. Start the website

```bash
cd frontend
npm run dev
```

Vite normally serves the website at `http://localhost:5173`.

### 6. Start the mobile app

```bash
cd mobile
npx expo start
```

Choose an emulator or scan the Expo QR code from a compatible development build/device.

For an Android development build:

```bash
cd mobile
npx expo run:android
```

## Production build commands

### Backend

```bash
cd backend
npm run build
npm start
```

The production server uses `dist/server.js` after TypeScript compilation.

### Website

```bash
cd frontend
npm run build
npm run preview
```

The generated static output is placed in `frontend/dist/` and can be deployed to Vercel or another static host.

The included `frontend/vercel.json` configures SPA routing fallback.

### Mobile debug APK

```bash
cd mobile/android
export JAVA_HOME=/path/to/jdk-17
export PATH="$JAVA_HOME/bin:$PATH"
./gradlew assembleDebug --no-daemon
```

Debug APK output:

```text
mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

### Mobile release APK

A release build requires a private Android keystore.

Create a release keystore outside the repository:

```bash
mkdir -p ~/keystores
keytool -genkeypair -v \
  -keystore ~/keystores/luckystrike-release.keystore \
  -alias luckystrike \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

Create `mobile/android/key.properties` with local credentials:

```properties
storeFile=/home/your-user/keystores/luckystrike-release.keystore
storePassword=replace-me
keyAlias=luckystrike
keyPassword=replace-me
```

Configure the Android Gradle release signing block to use `key.properties`, then build:

```bash
cd mobile/android
export JAVA_HOME=/path/to/jdk-17
export PATH="$JAVA_HOME/bin:$PATH"
./gradlew assembleRelease --no-daemon
```

Release APK output:

```text
mobile/android/app/build/outputs/apk/release/app-release.apk
```

Keep the keystore and `key.properties` private. Losing the Play Store upload/signing key can prevent future app updates.

## Admin access

Admin access is determined by the database `users.is_admin` field.

Set a user as admin using controlled database administration:

```sql
UPDATE users
SET is_admin = TRUE
WHERE phone_number = '+910000000000';
```

Replace the phone number with the real admin account.

Prefer a controlled future admin-management screen instead of direct database updates for normal operations.

Admin routes and UI:

- `/admin/overview`
- `/admin/draws`
- `/admin/users`
- `/admin/withdrawals`
- `/admin/support-requests`
- `/admin/payments` — placeholder
- `/admin/settings` — placeholder

All admin API routes verify `is_admin` from the database in addition to requiring a valid JWT.

## Core business flows

### Draw lifecycle

1. Admin creates an active draw.
2. Users purchase tickets with wallet balance.
3. Ticket sales stop at `expires_at`.
4. The scheduler checks `draw_at` every 30 seconds.
5. Draw settlement selects a ticket deterministically using the stored random seed.
6. One ticket becomes `won`; remaining tickets become `lost`.
7. Prize amount is credited to the winner wallet.
8. A public winner record is created.

If no tickets were sold, the draw closes with no winner.

### Withdrawal lifecycle

1. User saves a bank account.
2. User submits a withdrawal request using `bankAccountId` and amount.
3. Requested amount becomes a pending wallet reserve.
4. Admin approves or rejects the request.
5. Actual money is transferred manually outside the website.
6. Admin enters a payment reference and marks the request paid.
7. Pending reserve is cleared and wallet balance is reduced.

A payout must not be marked paid until the transfer is actually completed.

## Security checklist

Before production:

- Replace demo OTP preview behavior with a real SMS provider.
- Replace direct wallet top-up with server-verified payment processing.
- Rotate every secret that is currently committed or has been shared.
- Use HTTPS for frontend and backend URLs.
- Restrict CORS to known frontend origins.
- Keep SMTP, Cloudinary, database, JWT, keystore, and signing credentials private.
- Protect bank/account data with least-privilege access and compliant storage practices.
- Add rate limits for OTP, login, ticket purchase, and admin actions.
- Use HTTPS for public and avatar assets.
- Back up the database and test restore procedures.
- Monitor settlement, payout, support, and wallet transaction logs.
- Confirm timezone behavior and database timestamp policy.

## Deployment overview

### Backend on Render or a Node host

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Root directory: `backend`
- Set every backend environment variable in the hosting dashboard
- Ensure database access/network rules allow the deployed backend
- Set `BACKEND_URL` to the public backend origin
- Set `FRONTEND_URL` to the deployed frontend origin
- Set `CORS_ORIGINS` to the deployed frontend origin

### Frontend on Vercel or a static host

- Build command: `npm run build`
- Root directory: `frontend`
- Output directory: `dist`
- Set `VITE_API_URL` to the deployed backend URL
- SPA fallback must route unknown paths to `index.html`

### Mobile

- Set `EXPO_PUBLIC_API_URL` to the deployed backend URL
- Rebuild an APK or AAB after changing the API URL
- Keep release signing credentials private
- Test on physical devices using a production-like release build

## Validation commands

Backend:

```bash
cd backend
npm run build
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

Mobile:

```bash
cd mobile
npx tsc --noEmit
npx expo-doctor
```

## Known production cautions

- OTP currently supports preview OTP responses; production needs an SMS provider.
- Top-up API currently needs a real verified payment gateway for commercial use.
- `/admin/payments` and `/admin/settings` are placeholders.
- Bank account details are sensitive and require hardened production handling.
- Direct database editing is currently used for initial admin-role assignment.
- Database schema and enum values must match a live MySQL/MariaDB instance.
- Draw and withdrawal actions should be audited and monitored in production.

## License

Add the project license and copyright terms before distributing or publishing this repository.
