# Lucky Strike — Client Operations Manual

**Purpose:** This document explains how to use the Lucky Strike website and mobile app, and how an administrator should operate the system.

**Scope:** Lucky Strike is a draw/raffle platform with wallets, tickets, winners, support requests, saved bank accounts, and withdrawal approvals.

---

## 1. Public Website

### 1.1 Home page

The home page contains:

- The Lucky Strike header and navigation
- Draw campaigns
- Winners section
- “How it works” information
- Login/signup controls
- Footer links

Visitors can browse public draws and winners without an account. Login is required to buy tickets, manage wallet activity, or submit withdrawal/support requests.

### 1.2 Campaigns

A campaign represents a prize draw.

The campaign list shows draws that are currently `active`. It can be filtered by:

- All
- Daily
- Weekly
- Monthly

Each campaign includes:

- Campaign title
- Draw type
- Prize title and amount
- Ticket price
- Maximum ticket count
- Tickets sold
- Remaining ticket count
- Campaign expiry time
- Draw time

### 1.3 Campaign detail page

Opening a campaign shows its complete prize and ticket information. An authenticated user can:

- Select a ticket quantity
- Review the total wallet cost
- Buy tickets

The server checks:

1. The draw is active.
2. The sales expiry time has not passed.
3. There are enough tickets remaining.
4. The usable wallet balance covers the purchase.

A purchase is deducted from wallet balance and creates one Lucky Strike ticket record per purchased ticket.

### 1.4 Ticket purchase rules

- Ticket quantity must be a positive whole number.
- The ticket price is deducted from the user wallet.
- Withdrawal reserves do not count as usable wallet balance.
- The purchased ticket is linked to the user and draw.
- Multiple quantities create separate ticket codes.

### 1.5 Winners

The Winners page displays publicly recorded winners.

Winner records include:

- Winner name
- Draw title and code
- Prize title and amount
- Announcement date
- Public draw image, where available

### 1.6 Legal pages

The website includes:

- Privacy Policy
- User Agreement
- Draw Terms

These pages explain platform rules and legal terms. Product copy may need legal review before public commercial use.

---

## 2. Login and Account Registration

### 2.1 Login/signup

The website uses phone number and OTP authentication.

Steps:

1. Enter a phone number.
2. Request an OTP.
3. Enter the OTP.
4. The system creates a new account or logs in an existing account.

The OTP is valid for five minutes.

The current implementation generates and previews an OTP through the API response. This is suitable for development/demo use only. Production should use a real SMS provider and must not return the OTP in API responses.

A new account starts with:

- A phone number
- Zero wallet balance
- Uncompleted profile values
- A normal user role

### 2.2 Verification

The phone number is marked verified after successful OTP login. Profile data can then be maintained from the account area.

### 2.3 Session

A successful login returns a JWT. The frontend stores the token in browser storage and sends it on protected API requests.

A logout clears the login session and returns the user to the public homepage.

---

## 3. User Account

A normal user can access:

- Profile
- Bank Accounts
- Withdrawals
- Tickets
- Activity
- Support

The account interface uses a user-specific sidebar on desktop and a menu drawer on mobile.

### 3.1 Profile

The user can update:

- First name
- Last name
- Email
- Gender
- Nationality
- Country of residence
- Profile image

Profile image requirements:

- Image file
- Maximum size: 5 MB
- The image is uploaded to Cloudinary
- The resulting Cloudinary URL is stored in the user profile

### 3.2 Wallet

The wallet page shows:

- Current wallet balance
- Wallet transaction history

Transaction types include:

- Top-up
- Ticket purchase
- Prize credit
- Withdrawal request
- Withdrawal approval/rejection/paid/cancelled activity

Top-up currently means directly adding a wallet amount through the API. There is no confirmed third-party payment gateway in this implementation. Any real-money top-up service should be integrated and verified before commercial use.

### 3.3 My Tickets

The user can filter tickets by:

- All
- Active
- Won
- Lost

Each ticket shows:

- Ticket code
- Draw title and code
- Prize
- Ticket price
- Draw time
- Sales expiry time
- Ticket status

### 3.4 Activity

The Activity page summarizes:

- Recent wallet transactions
- Recent ticket purchases
- Recently won tickets

It links to the full wallet and ticket pages.

### 3.5 Support

The user can submit a support request containing:

- Issue type
- Subject
- Message

A submitted request starts with status `received`.

The support form stores the request for an administrator to review.

---

## 4. Saved Bank Accounts

Users should save a bank account before requesting a withdrawal.

Required details:

- Account holder name
- Bank name
- Account number
- Branch name

Optional details:

- IFSC code
- IBAN
- SWIFT code
- Routing number
- Default account flag

Supported actions:

- Add bank account
- Edit bank account
- Mark an account as default
- View saved accounts

When the default flag is enabled, the system removes default status from the user's other accounts so only one account remains default.

A user can only view and update their own bank accounts.

Bank details are sensitive. Production handling should include:

- Access controls
- Audit logging
- Database encryption or a compliant payment vault
- Limited staff access
- No accidental logging or browser storage

---

## 5. Withdrawal Requests

### 5.1 User request process

1. Open **Account → Bank Accounts**.
2. Save at least one valid bank account.
3. Open **Account → Withdrawals**.
4. Choose a saved bank account.
5. Enter the withdrawal amount.
6. Enter an optional note.
7. Submit the request.

A withdrawal request contains:

- User ID
- Saved bank account ID
- Amount
- Optional note
- Status
- Creation and update timestamps

The request does not accept raw bank details again in the withdrawal payload.

### 5.2 Request lifecycle

Possible statuses:

- `pending`
- `under_review`
- `approved`
- `rejected`
- `paid`
- `cancelled`

Normal successful sequence:

1. User submits: `pending`
2. Admin approves: `approved`
3. Admin manually sends bank payout outside the website
4. Admin marks paid: `paid`

### 5.3 Pending reserve

When a request is submitted:

- The requested amount is added to `pending_withdrawal_amount`
- The wallet balance itself is not yet reduced
- Reserved funds cannot be used for ticket purchases

After rejection or cancellation:

- The pending amount is released

After admin payment:

- The pending amount is cleared
- The actual wallet balance is reduced

The user can cancel an appropriate pending/under-review request. Already approved, paid, rejected, or cancelled requests cannot be cancelled.

### 5.4 Withdrawal business rules

The server checks:

- Amount is positive
- A saved bank account is selected
- The bank account belongs to the authenticated user
- Sufficient unreserved wallet balance is available

### 5.5 Request history

Users can view:

- Request amount
- Selected bank details
- Status
- Request note
- Admin note
- Rejection reason
- Review date
- Payment date/reference
- Request history and audit status

---

## 6. Admin Dashboard

Admin access is determined by `is_admin = true` in the database. The frontend redirects non-admin users away from `/admin/*` pages.

An administrator can access:

- Overview
- Draws
- Users
- Withdrawals
- Support

The following routes currently exist as placeholder screens:

- Payments
- Settings

They should not be described as completed operational features until their implementation is added.

### 6.1 Overview

The Overview page shows:

- Total users
- Active draws
- Tickets sold in the last seven days
- Open support requests
- Wallet top-up volume in the last thirty days
- Current/recent draws
- Recent ticket purchases
- Recent winners
- Recent support requests

All overview data is calculated from the database.

### 6.2 Draws

The Draws page is used to:

- Search draws
- View all draw statuses
- Create draws
- View draw details
- Manually settle eligible draws

Each draw includes:

- Draw code
- Title
- Draw type: daily, weekly, or monthly
- Prize title
- Prize amount
- Ticket price
- Maximum tickets
- Tickets sold
- Remaining tickets
- Ticket sales expiry time
- Official draw time
- Status

#### Creating a draw

1. Open **Admin → Draws**.
2. Enter:
   - Draw title
   - Prize title
   - Prize amount
   - Ticket price
   - Maximum tickets
   - Daily/weekly/monthly type
   - Draw date and time
   - Ticket sales expiry date and time
3. Save the draw.

The system validates:

- Both title fields
- Prize amount
- Ticket price
- Maximum ticket count
- Valid date/timestamps
- Draw type

The backend generates:

- A unique draw code
- A secure random seed
- A SHA-256 seed hash
- A campaign image based on prize amount:
  - Below ₹10,000: draw-amt-1 image
  - ₹10,000–below ₹100,000: draw-amt-2 image
  - ₹100,000 or more: draw-amt-3 image

#### Recommended draw timing

- The sales expiry time must be before the draw time.
- The draw time should normally be after ticket sales have closed.
- Do not create a draw in the past unless intentionally testing/closing it.

#### Manual settlement

A draw can be manually settled only when:

- It is currently `active`
- It has reached `draw_at`, or
- It is expired and an explicit manual settlement option is used

Settlement behavior:

- No tickets: draw becomes `closed`, with no winner
- Tickets sold: one winning ticket is selected deterministically
- Winning ticket becomes `won`
- Other tickets become `lost`
- Draw becomes `completed`
- Prize is credited to the winner's wallet
- A winners record is created
- A winner email is sent if the winner has an email configured

The random seed is revalidated against its stored hash before settlement. This prevents settlement unless the seed and ID/hash combination pass validation.

#### Automatic settlement

The backend runs a settlement scheduler every 30 seconds.

It finds active draws whose `draw_at` time has arrived and attempts to settle them. This is separate from manual admin settlement.

For operational reliability:

- Keep the backend process online continuously
- Monitor cron/scheduler logs
- Verify that the server clock and database timestamps use UTC consistently
- Do not manually settle the same draw twice

### 6.3 Users

The Users page allows admins to:

- Search users
- Filter by role: all/admin/user
- Filter by phone verification: verified/unverified
- View user information
- View wallet balances
- View account registration details

The page shows:

- Name
- Phone number
- Email
- Gender
- Nationality
- Country
- Wallet balance
- Phone verification status
- Admin role
- Account creation date

The current Users screen is primarily a search/view tool. It does not expose a button to grant or revoke admin rights. Admin role changes must be handled in the database or through an authorized future administration action.

### 6.4 Withdrawals

The admin withdrawal page allows:

- Viewing all withdrawal requests
- Filtering by status
- Searching by request ID, name, email, phone, account holder, bank, account number, or IFSC
- Opening full request details
- Viewing the audit log
- Approving a request
- Rejecting a request
- Marking an approved request as paid

Each detail view shows:

- Request ID and amount
- Request status
- User name, phone, and email
- User wallet details
- Account holder name
- Bank name
- Account number
- IFSC/IBAN/SWIFT/routing details
- Branch and request note
- Rejection reason
- Payment reference
- Status history/audit logs

#### Approve

Before approval:

- Confirm the user identity
- Confirm the saved bank account information
- Confirm that the requested amount is valid
- Confirm the amount is available in unreserved wallet balance

Approval changes the request to `approved` and records the approving admin in the audit log.

Approval does not send money. It means the request is approved for payout.

#### Reject

Rejection requires an admin-entered rejection reason.

Rejection:

- Changes the status to `rejected`
- Records the rejection reason and admin note
- Releases the pending reserve

#### Pay

Pay can only be completed after approval.

Before selecting Pay:

1. Send the payout through the real bank/manual payment process.
2. Obtain a payment reference or transaction confirmation.
3. Enter the payment reference.

Marking paid:

- Changes the status to `paid`
- Records the payout reference
- Clears the pending reserve
- Reduces wallet balance
- Adds a withdrawal-paid wallet transaction
- Creates an audit entry

#### Audit trail

Withdrawal actions are stored in `withdrawal_audit_logs`, including:

- Actor user
- Actor role
- Action
- Previous status
- New status
- Note
- Timestamp

### 6.5 Support

The Support page allows administrators to:

- Search support requests
- Filter by status
- Open a full request
- Change status

Statuses:

- `received`
- `in_review`
- `resolved`
- `closed`

Recommended handling:

1. Leave new requests in `received`.
2. Change to `in_review` when work starts.
3. Change to `resolved` after the issue is solved.
4. Change to `closed` after follow-up is complete or no further action is possible.

The support backend joins user details so the admin can see name, email, and phone number alongside the request.

### 6.6 Payments

The current Payments menu is a placeholder.

It is not currently backed by a separate payments API. Wallet top-ups and withdrawal payout transactions are the present wallet/payment records.

### 6.7 Settings

The current Settings menu is a placeholder.

It does not currently change database or site preferences. Operational settings must be managed through environment variables or database changes until this is implemented.

---

## 7. Draw and Winner Flow

1. Admin creates a draw.
2. User browses active draws.
3. User buys tickets with wallet balance.
4. Ticket sales end at `expires_at`.
5. When `draw_at` arrives, the scheduler settles the draw.
6. The server validates the draw seed and selects a ticket deterministically.
7. The winner ticket becomes `won`.
8. Other tickets become `lost`.
9. Prize is credited to the winner wallet.
10. Winner record and winner notification are created.
11. Public winners page displays the winner record.

An empty draw closes without a winner and does not award a prize.

---

## 8. Required Operational Rules

### 8.1 Draw creation

- Verify the prize amount and ticket price.
- Verify ticket capacity.
- Verify timezone and official draw time.
- Verify the sales expiry time is earlier than the draw time.
- Do not change a draw after substantial ticket sales unless the operator has an approved correction process.

### 8.2 Settlement

- Wait until the official draw time unless the platform intentionally uses a manual expired-draw process.
- Check there are tickets sold.
- Verify the draw status is `active`.
- Do not settle it twice.
- Check winner wallet and winners record after settlement.

### 8.3 Withdrawals

- Never approve from bank details alone.
- Verify user identity and account ownership where possible.
- Do not mark paid until money has actually been transferred.
- Save the payment reference.
- Investigate mismatches in pending/payout balance before retrying.

### 8.4 Support

- Work requests from newest to oldest or priority order.
- Keep status current.
- Do not close unresolved requests.
- Re-check withdrawals and wallet activity before advising a user.

### 8.5 Security

- Keep JWT secret private.
- Keep database credentials private.
- Keep SMTP credentials private.
- Keep Cloudinary credentials private.
- Do not expose admin credentials in screenshots or demo files.
- Rotate credentials if they have been committed or exposed.
- Keep `.env` files out of Git.
- Keep release Android signing keys outside source control.

---

## 9. Important Production Limitations

Before full commercial launch, confirm and improve:

1. **OTP delivery**
   - Replace preview OTP responses with a real SMS provider.

2. **Wallet top-up**
   - Add a verified online payment gateway and server-side payment verification.

3. **Payments/Security**
   - Implement stronger bank-detail protection and compliance controls.

4. **Payments admin screen**
   - Implement the placeholder payments tab.

5. **Settings admin screen**
   - Implement the placeholder settings tab.

6. **Admin role management**
   - Add controlled role assignment/revoke operations rather than direct database edits.

7. **Draw editing**
   - Add editing/cancellation rules if administrators need to correct active draws.

8. **Support replies**
   - Confirm whether the current app only records support statuses, with no internal staff reply thread or email reply workflow.

9. **Audit consistency**
   - Validate live database schema and transaction enums before production payouts.

10. **Timezone policy**
    - Confirm the official display timezone and server timezone policy.

---

## 10. Quick Reference

### User URLs

- Home: `/`
- Campaigns: `/campaigns`
- Winners: `/winners`
- Wallet: `/wallet`
- My tickets: `/my-tickets`
- Profile: `/user/profile`
- Bank accounts: `/user/bank-accounts`
- Withdrawals: `/user/withdrawls`
- Activity: `/user/activity`
- Support: `/user/support`

### Admin URLs

- Overview: `/admin/overview`
- Draws: `/admin/draws`
- Users: `/admin/users`
- Withdrawals: `/admin/withdrawals`
- Support: `/admin/support-requests`
- Payments placeholder: `/admin/payments`
- Settings placeholder: `/admin/settings`

### Key status values

- Draw: `active`, `completed`, `closed`
- Ticket: `active`, `won`, `lost`
- Withdrawal: `pending`, `under_review`, `approved`, `rejected`, `paid`, `cancelled`
- Support: `received`, `in_review`, `resolved`, `closed`
