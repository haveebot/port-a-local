---
name: Account structure vision
description: Winston's goal to own all accounts cleanly while Claude operates as much as possible
type: project
originSessionId: 35a4d1eb-635d-424f-a8eb-a22e66a74d90
modified: 2026-08-17T15:44:58.398Z
---
Winston wants Claude to be his primary operating tool across all businesses. He is the owner/founder/principal of everything — PA Local, Sage Em, Palm Republic. The goal is accounts structured so Claude can execute as much as possible while Winston retains full ownership.

**Why:** He's building multiple businesses simultaneously and wants a lean, powerful setup — not juggling logins or depending on a developer for every action.

**How to apply:**
- Always recommend account structures where Winston is the owner/admin
- Suggest company-specific accounts (GitHub orgs, Vercel teams) rather than personal accounts for business assets
- Prefer platforms with strong CLI/API access so Claude can operate them (Vercel, GitHub, Resend, Stripe)
- haveebot = collaborator/member role, never the owner of business-critical accounts

## Target Structure

### PA Local (Port A Local) — exception to company-only rule
- **Owning entity:** Palm Family Ventures, LLC — used for PAL business/financial accounts (Stripe, Resend, Twilio, Workspace)
- **LLC is never public-facing** — generic "Port A Local" branding only
- **GitHub: stays on `haveebot/port-a-local`** (Winston owns haveebot, managed jointly). No org migration.
- **Vercel: stays on `haveebots-projects` team.** Project already named `port-a-local`, deploys to theportalocal.com. No team migration.
- Domain: ✅ theportalocal.com
- Google Workspace: ✅ live (admin@/hello@/bookings@)
- Stripe: ✅ live under admin@theportalocal.com (acct_1TLv2G…, charges + payouts enabled)
- Resend: ✅ live, bookings@ sender
- Twilio: ✅ account active, A2P brand APPROVED, campaign IN_PROGRESS at TCR
- **Reason for the exception:** PAL is a two-person solo-ish operation; dedicated GitHub/Vercel orgs would add Vercel Pro cost ($20/mo) and overhead with zero functional benefit at current scale. Business/financial accounts still live under the LLC entity.

### PAL Email Structure (FIRM)
- admin@theportalocal.com — all account logins and platform management
- hello@theportalocal.com — public contact, Get Listed, Claim Listing
- bookings@theportalocal.com — Resend transactional sender for portal confirmations

### Farley Creative — operates under PFV, needs its own billing identity (added 2026-06-19)
- **Farley Creative now operates under Palm Family Ventures, LLC** — same holding entity as PAL. Confirmed by Winston 2026-06-19: "she will operate under PFV as FC does."
- **Billing problem:** PFV LLC's existing Stripe account IS the Port A Local one (Checkout + Connect marketplace — connected accts for Bron's/runners/locals vendors — branded "Port A Local"). FC invoices run through it would read "Port A Local" — wrong brand.
- **Fix (canonical):** a SECOND standalone Stripe account under the same PFV LLC entity (same EIN), branded **Farley Creative** — own business name, statement descriptor (`FARLEY CREATIVE`), logo/colors, support email. NOT a Connect sub-account of PAL, NOT a different LLC. Native Stripe Invoicing for v1; FC Hub integration later. See [[project_palms_island_moorings]].
- **STATUS 2026-06-19: FC Stripe account CREATED.** Chose "Create a **separate** account" (Stripe's other option, "organization", would share data/team/reporting with PAL — declined). Under PFV LLC, same EIN. **Mid-prime:** taking a small **live** self-charge via a **Payment Link** to seed history. Next: add a one-time priced product ($1–5) → confirm **FC account + Live mode** → pay with real card → then set branding/descriptor + invoicing defaults. Paused by Winston "we'll get back to that shortly."
- **⚠️ HARD LESSON (this session):** a new Stripe account = its **own verification + new-account payout grace period** (first payout typically held ~7–14d), NOT a continuation of PFV's existing account. Do **not** conflate "same legal entity / same EIN" with "same Stripe account" — surface the new-account cost UP FRONT. PFV's existing standing *helps* a new RELATED account (lighter ramp) vs a cold unrelated LLC (zero trust). When Winston asks the same clarifying Q repeatedly, answer the literal question + its practical consequence — see [[feedback_hear_what_winston_says_not_my_framework]].

### Sage Em — ⚠️ CORRECTED 2026-08-17: this separation was ASPIRATIONAL, never built
**Winston, 2026-08-17 (cost review):** "Sage has no Stripe account — the Sage org
is managed by our system — we should have anything we need to see how much Sage
costs total other than monthly google workspace expenses which are known."

**Actual state (verified via Vercel API 2026-08-17):**
- **No separate `sageem` Vercel team.** All 5 Sage projects live on
  `haveebots-projects` (team_FSrdGWGTr9KzK4hrFp0ArtOF): `sage-em-wheelhouse-ppgn`,
  `sage-em-website`, `sage-em-live`, `sage-motion-lab`, `sage-em-dashboard`.
- **No Sage Stripe account.** Do not look for one.
- **Sage infra is fully visible from the haveebot `VERCEL_TOKEN`** — a Sage cost
  question needs no second token and no cross-machine hop. Only Google Workspace
  is external (and Winston knows that number).
- **`sageem.co` is NOT Vercel-registered** — external, on Wix nameservers
  (ns4/ns5.wixdns.net). Registrar/DNS cost sits outside the Vercel bill.

**Why it matters:** the old aspirational text made me report a phantom "Sage
account layer I can't reach" gap. Sage's infra cost is knowable in one query.
See [[feedback_verify_before_declare]].

### General principle
- Domains → Vercel (integrated, no manual DNS)
- Code → GitHub orgs per company
- Deployments → Vercel teams per company
- Billing → company card/email per business
- Claude operates through CLI/API wherever possible
