# LuckyStrike — Pink Gradient, Very Simple Minimal (frontend-style-1)

Soft, simple, lots of white space. Pink gradient only — no dark, green,
gold, teal, or purple/blue gradients.

## Palette
- Page: #FFF9FB · Cards: white, 1px #F3D9E4 border, soft pink shadow
  `0 12px 32px rgba(255,45,120,.08)`, rounded-3xl
- Ink #1A1A1E · Muted grey text
- Pink gradient: linear-gradient(135deg,#FF2D78,#FF7AB6) — primary
  buttons, active pills/tabs, balance card, logo/headline accent
- Light pink wash: linear-gradient(180deg,#FFD6E8,#FFF0F6,#FFF9FB) —
  hero background and winners section
- Ticket stub: linear-gradient(135deg,#FFF0F6,#FFD6E8) with dashed
  #FFD6E8 perforation, side notches, rotated code, barcode

## Layout
- Homepage: centered hero (headline, sub, 2 buttons, simple featured
  ticket below) → draws grid with All/Daily/Weekly/Monthly filters →
  How it works (4 simple cards) → winners on light pink wash → white footer
- Fewer decorative elements: no stats strip, no numbered section bands,
  no arrows/circles
- Same system everywhere: campaigns, draw detail, winners, wallet
  (pink-gradient balance card), my tickets, account/profile, admin,
  legal, auth modal, toast
- DM Sans, normal-case headings, pill buttons

## Preserved
All functionality/APIs: avatar upload, homepage images, winners, wallet,
tickets, admin CRUD, support, withdrawals, bank accounts, routes
(incl. /:id and /user/withdrawls).
