# Design System: "Clean Modern Minimal" (frontend-style-1)

The frontend redesign on branch `frontend-style-1`. Same pages, layout,
structure, routes and logic as `main` — only the visual language changed,
from the old "Pop-Art Ticket" system (Anton uppercase, hot pink/red/yellow,
3px black borders, hard offset shadows) to a calm, premium minimal system.

Use this document as the single source of truth for any new page, component,
or feature in this style.

---

## 1. Color

```css
:root {
  --paper: #ffffff;        /* card / surface background */
  --warm: #fafaf9;         /* page background, warm white */
  --ink: #18181b;          /* primary text */
  --muted: #71717a;        /* secondary text */
  --line: #e4e4e7;         /* hairline borders / dividers */
  --accent: #0f766e;       /* deep teal — primary actions, links, emphasis */
  --accent-hover: #115e59; /* accent hover / pressed */
  --accent-tint: #f0fdf9;  /* soft section / chip background */
  --accent-soft: #ccfbf1;  /* soft badge / secondary button background */
  --success: #16a34a;      /* won / completed / positive amounts */
  --danger: #dc2626;       /* errors, destructive actions — use sparingly */
}
```

**Usage rules:**

- Page background is `--warm`; cards and panels are `--paper` with a 1px
  `--line` border.
- `--accent` is the only brand colour: primary buttons, active nav/filter
  states, prices and key emphasis. Hover darkens to `--accent-hover`.
- `--accent-tint` / `--accent-soft` for chips, badges, selected rows and
  secondary buttons — never for body text backgrounds at large scale.
- `--success` only for genuinely positive states (winner, completed,
  credited). `--danger` only for errors and destructive actions.
- No pink, red-brand, yellow, purple or blue brand colours. Legacy Tailwind
  token names (`red`, `pink`, `yellow`, `pink-tint`, `yellow-tint`) still
  exist in `index.css` but are remapped onto the teal palette so older
  classes keep working; prefer the new token names in new code.
- Text is `--ink` on light, white on `--accent`, `--muted` for secondary.

---

## 2. Typography

- One family: **DM Sans** for everything (`--font-sans` and `--font-display`
  both point to it). No display/condensed face.
- Headings are normal case, weight 700, letter-spacing `-0.02em`
  (`.font-display` class). Never heavy uppercase poster headings.
- Small eyebrow labels may stay uppercase, weight 600–700, wide tracking,
  in `--accent` or `--muted`.
- Body text `--ink`; captions, meta and table secondary text `--muted`.

---

## 3. Shape, borders, shadows

- Cards/panels: radius **16–20px**, 1px `--line` border, soft shadow
  `0 1px 3px rgba(24,24,27,.06), 0 8px 24px rgba(24,24,27,.04)`.
- Buttons and chips: **pill** radius (`999px`).
- Inputs/selects: radius 12–16px, 1px `--line` border, teal focus ring.
- No thick black borders, no hard offset ("stamped") shadows, no
  press-into-shadow hover. Hover is a gentle lift (`translateY(-1px)`)
  with a soft teal-tinted shadow.
- Shared classes in `src/index.css` keep their old names so markup did not
  have to change: `.stamped-panel` (now a soft card), `.ticket-chip`
  (soft teal pill), `.ticket-button` (+ `--red` = teal primary,
  `--yellow` = soft teal secondary, `--outline`, `--nav`).

---

## 4. Components

- **Header:** white/translucent, hairline bottom border, ink wordmark with
  teal accent, muted nav links, teal active state, pill account button.
- **Hero:** warm-white surface, large normal-case heading, teal primary +
  outline secondary pill buttons, soft tint shapes instead of poster art
  colours.
- **Draw card:** white card, soft shadow, image panel with soft radius,
  teal "just launched"/live badge, ink prize amount, teal entry button,
  hairline divider, muted meta row.
- **Filter pills / tabs:** white with `--line` border; selected = teal
  background, white text.
- **Tables:** white card wrapper, hairline row dividers, muted uppercase
  header labels, status pills in success/danger/accent tints.
- **Wallet balance card:** deep teal surface, white type, white/black pill
  actions become white / ink-outline on teal.
- **Admin:** same light minimal system as the public site — white sidebar
  card, teal active nav item, pastel stat cards become white cards with
  teal/muted accents, soft chart card.
- **Toasts/modals:** white, radius 16–20px, soft shadow, teal primary
  action, danger only for destructive confirms.

---

## 5. What must not change in this style branch

Functionality is identical to `main`: routes (including `/:id` catch-all
and the misspelled `/user/withdrawls`), tab keys, handlers, fetch URLs and
payloads, conditional business states (sold out, expired, pending, admin
placeholders), form field names and validation. Restyle classNames and CSS
only.
