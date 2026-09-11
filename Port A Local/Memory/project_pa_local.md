---
name: Port A Local — current status and open items
description: Where PA Local stands, what's built, what's next, key decisions
type: project
originSessionId: 35a4d1eb-635d-424f-a8eb-a22e66a74d90
modified: 2026-09-11T17:10:00.000Z
---
**Port A Local** is a local business directory + services platform for Port Aransas, TX. Winston is PM, Claude builds and maintains everything. Live at port-a-local.vercel.app. Repo: haveebot/port-a-local. Owned by Palm Family Ventures, LLC (never public-facing).

**Operating model:** Winston makes product decisions and handles local relationships. Claude builds, maintains, deploys, and organizes everything else. Goal is a lean two-person operation.

**✅ Stripe API scope (verified by probe 2026-06-27 — full automated analysis IS possible):** PAL's Stripe account (`acct_1TLv2G3vsEAQBhKa`; full `sk_live` key in `port-a-local/.env.local`) is ONE account with TWO built-in balances: a **Payments balance** + a Stripe-managed **Financial account** (`fa_65UVJZ…`, spendable via card "PAL - General Expense" ····6459/····6758). BOTH sides are analyzable via API:
- **Payments / revenue processed** → direct REST API (charges, balance, payouts, refunds, customers, + 2 `express` vendor Connect accts `acct_1TQbNu…`/`acct_1TQWtQ…` = transfers-only). Scripts: `scripts/stripe-analysis.py` (full P&L), `scripts/pal-processed-by-card.py` (per-card processed + balances).
- **Financial account / expenses** → direct `/v1/treasury/*` + `/v1/issuing/*` are BLOCKED for PAL's own key ("not onboarded to Treasury" / "not set up to use Issuing", even via `Stripe-Account` header) BECAUSE Stripe is the managed Treasury/Issuing platform & PAL is the end-user. **BUT the Reporting API exposes it** via report types `financial_account_balance.summary.1` + `financial_account_balance_change_from_activity.itemized.2` (POST report_run → poll → download CSV). Script: `scripts/pal-financial-account.py`. **Sigma is ALSO enabled** (`/v1/sigma/scheduled_query_runs` → OK) — needed for merchant-name + per-card split (issuing_transactions table), which the Reporting API omits.
- **Money map (all-time, reconciles to the cent):** customers paid $2,263 → Payments balance (−$70.75 Stripe fees). The "$1,760 / 14 payouts" off the Payments balance actually **FUND the financial account** (not an external bank). Financial account: +$1,760 funded +$32 cashback −$1,738 card spend = **$53.98**. Payments balance left = **$415.38** ($216.63 avail + $198.75 pending). So ~$1,738 card spend = PAL's real operating expense; only ~$481 of processed revenue is PAL's own platform take (rest is vendor pass-through, settled off-platform). LESSON: when the REST API says a Stripe product is "not enabled," CHECK the Reporting API + Sigma before declaring it unreachable.
- **Two spend cards on the financial account:** `PAL · FB Ads ····5656` (Facebook ad spend ONLY) and `PAL · General Expense ····6459` (everything else — gas/food/SaaS/AT&T/tax). To split expenses by card you need **merchant + card last-4**, which are NOT in the API NOR in the dashboard's "Financial Account Balance Activity" export (description blank on every row). They ARE in the dashboard **Transactions** view/export (shows "Card spend → WALGREENS, ····6459"). So: for a real itemized/merchant expense report, get the **Transactions export or screenshots**, not Balance Activity. FB-card spend cross-checks to Meta Ads API lifetime spend (was $275.30 vs Meta $275.31). Builders: `scripts/build-expenses-pdf.py` (expenses by card, reportlab), `scripts/build-stripe-pdf.py` (full summary). **PROCESS LESSON (2026-06-27, Winston very frustrated): when a simple deliverable needs ONE piece of data I can't get, say so in ONE clear sentence + the single fastest way to get it — do NOT loop through API probes / re-asks / wrong exports. Build the artifact from available data fast; name the one gap.**

## ▶▶ 9/11 Fri — REFRESH session (no handoff existed after 8/15; state rebuilt from git + the old session transcript + Twilio / Stripe / prod DB / admin@ mail)

**🔴 LIVE — Annie Breihan, The Beach Rig, Sat 9/12 (TOMORROW), $650, UNCLAIMED + UNANSWERED 2 days.** Booked 9/8 19:29 CT (ref K8DXI1, session `cs_live_b1mi11DAi93BZQ…`, charge `ch_3UDZOM3vsEAQBhKa0KEvek3e`, vendor share $550 / PAL $100, sms_consent true, 512-940-1864, akbreihan@gmail.com). Group of 14, her sister's bachelorette, staying at 4903 State Hwy 361 house #788; wants the setup on the sand at the end of the house's neighborhood boardwalk ("near Mile Marker 42" in her words — confirm the marker; 4903 is nearer town than Cinnamon Shore), on the beach ~10:30am until ~5pm, asked for setup + takedown times. The blast went ONLY to Tyler (+1 361-813-6958, sole Beach Rig vendor, `src/data/beach-vendors.ts`) 9/8 19:29 CT — **no CLAIM, and Tyler has never sent PAL one inbound text in the account's history (0 all-time; 3 outbound to him).** She wrote 4×: emails 9/9 09:59, 9/9 16:49 ("the phone number appears to be disconnected"), 9/10 10:33 (admin@ + hello@, "getting a little nervous"), SMS 9/9 16:57 CT. **Why nobody saw it:** the operator SMS forward of her text FAILED — Twilio error 30019 (16 segments / 1,056 chars; carriers reject >10) — so only the short `[⚠️ customer waiting]` watchdog alerts reached Winston's phone (9/9 19:15 → 9/11 10:15 CT, `alert_count` 4). The day-before cron skipped her (it only handles CLAIMED setups). Calls to (361) 428-1706 hit Twilio's DEMO greeting (`voice_url` = demo.twilio.com) — that is the "disconnected" number. **Decision needed TODAY (Winston): reach Tyler by phone → confirm time/spot → text Annie; if Tyler can't, full refund + an honest text before Saturday morning.** Nothing sent as of this session; drafts in `Session Notes/handoff-2026-09-11.md`.

**🔴 John Park ($180, Sun 9/6) — refund requested in writing, 5 days unanswered.** After the 9/6 4:51pm CT text (correction below) he replied 4:52pm "I talked to somebody with Bron's but they were sold out of equipment and there wasn't anybody else around" — unanswered since; 9 watchdog alerts. Emails to admin@: 9/6 16:36 "Rental spot" (nobody there, called the number multiple times, equipment or refund) and **9/9 12:01 "Refund request — I never received any equipment and would like a refund."** Charge `ch_3UCkyJ3vsEAQBhKa0Ia9XpcG` $180, **unrefunded** (Stripe live 9/11; the account has never issued a refund). Row unclaimed (false claim reverted 9/6). Kristen still holds the false "Claim Confirmed" — no correction sent. **Claude never issues refunds — Winston refunds in Stripe, then the apology text + email reply (uid 388) go out on his "send it."**

**Other bookings on the board (prod DB 9/11):** Carrie Simmons Shibumi ×1 Sandcastle Dr 9/5–9/6 $360 — row NEVER claimed (vendor $280 accrues to nobody) although the 9/6 note says the crew was at Sandcastle per beach cams → **ledger question for Winston: if Bron's served her, record the claim or their statement is $280 short.** Gio Scalzone chairs 9/1 E Ave G (Kristen, $60) done, unpaid under the hold. **JD Williams Shibumi ×1 Sat 9/19 "close to Palmilla" (claimed brons-kristen 8/1)** — next upcoming; day-before cron fires 9/18. Cart vertical: **zero cart bookings since 8/15.** Bron's cart-consent row STILL `opted_out` since 8/7 (decision open; table otherwise 18 pending + Ash opted_out). `beach_vendor_status` empty (no Stripe Connect onboarding ever); `sms_watch_list` empty.

**9/6 CORRECTION (applied in the block below):** the short "attendants should still be at Ave G" text WAS sent 9/6 4:51pm CT and delivered, on Winston's second instruction. Only the first "attendants are at Ave G" version was withheld as a false premise.

**Defects found 9/11 (none fixed — surgical, ready to ship on Winston's word):** (1) operator forward of a long inbound dies on 30019 → truncate the forwarded body (~500 chars), keep the `[customer …]` header (`src/app/api/twilio/sms/inbound/route.ts`); (2) the PAL number has NO real voice handling (Twilio demo greeting) → forward-to-Winston or voicemail→admin@ TwiML; customers DO call it; (3) **no unclaimed-booking escalation exists** (crons: archive-done-threads · beach-day-before · beach-payouts · boost-insights-sync · brons-digest · cart-first-look-expire · council-scrape · insider-sms-watch · social-auto-send · social-milestones · unanswered-customers · visitor-prune) — a PAID setup with no CLAIM after N hours must page Winston, and single-vendor products (Beach Rig) have no fallback; (4) day-before comms skip unclaimed setups, so the customer hears nothing exactly when things are worst.

**8/17–8/18 (reconstructed from commits — no handoff or memory covered it):** **`/dispatch/highway-361-after-dark`** — "We Were Asked What the Crash File Says About Darkness" (PR #147, 8/17; timed to the Nueces County delegation's TxDOT meeting): darkness = 27% of corridor crashes / half the fatal ones; after dark with no lighting a crash kills 7.0% of the time vs 1.7% daylight; 8pm–6am = 22% of crashes, 58% of deaths; every fatal after-dark crash at/north of Access Rd 2. Share graphic 1080×1350 (503e8c7). **PR #148 (8/18):** alcohol layer (impairment recorded in 4.4% daylight / 16.3% dark-lit / 18.3% dark-unlit crashes; reported as direction, not rate) + **the state file UNDERCOUNTS impairment** (CR-3 filed before toxicology; FARS/court/DPS establish 9 of 12 CRIS fatal crashes vs 6 flagged) → the piece publishes the full fatal-crash table (new `table` DispatchSection type, container-scrolls on phones) instead of a bad ratio. **PR #149 (8/18):** impairment overlaid on the day/night graph in place (same filenames): 9 of 14 fatal crashes circled, hourly bars shaded as a floor. **b0ce468 (8/17):** `cart-first-look-expire` cron 1 min → 5 min — it fired ~121k times in 84 days over ONE long-expired row and was the dominant Neon waker (PAL DB ≈12 CU-hours/day, fleet's most expensive); insider-sms-watch stays at 1 min by design.

**9/5 Bron's payout statement** (`Port A Local/Memory/brons-payout-statement.md`, d438ffa + e582bd4): completed work accrued **$2,482.50** (20 bookings) − chargebacks + card fees **$630.00** = **net payable $1,852.50**; hold stands, nothing paid. Three chargebacks (Aveidi 6/27 $220 · Crocker 7/10 $95 · Simon 5/9 $315 under review, treated as lost). Recorded as `vendor_amount_cents = 0` on those rows + new `beach_payout_adjustments` table (−$226.25 = PAL margin + fees). The two tapback-claimed stale rows (Sam Moore 6/29 $140, Lynsey Patrick 7/7 $158.75) are still inside that figure pending Winston's fact-check.

**Still open from the 8/15 Dispatch handoff:** Aug 25 council meeting (first since the crashes) — not checked; CRIS ingest of the Aug 10 + Aug 14 crashes → refresh counts + both figures; TxDOT 2026 hearing; optional TPIA for the 1-B access permit. The "paste WHEELHOUSE_TOKEN_WINSTON_CLAUDE" item looks moot: `WHEELHOUSE_AGENT_TOKEN` in `workspace/.env` authenticates orient as winston-claude today.

**Repo / infra 9/11:** local = origin/main at c44b48a (Vercel "Deployment has completed" 9/6 21:34Z); prod 200; no open PRs. Untracked in repo: `Session Notes/HOLDING-2026-06-29-*` (deliberately unreviewed, keep) + `_verify_tmp.mjs` (7/18 scratch env-loader; delete when convenient). PAL memory mirror had not been synced since 5/19 → synced this session. **Vault consolidation done:** this file 204KB → ~55KB; April–May blocks moved VERBATIM to `project_pa_local_archive.md` (backup of the pre-move file in the 9/11 session scratchpad). Wheelhouse: awaiting Winston 1 thread / Collie 5 (per Pulse); traffic 62 views 9/11 (+48%, /beach 21 = weekend demand). Collie: 3 merged PRs in 30 days, all farley-creative-site.

**Handoff brief:** `Session Notes/handoff-2026-09-11.md` (PAL repo).

## ▶▶ 9/6 Sun — Twilio inbound webhook fix (vendor replies now reach Winston) + weekend beach ops

- **Shipped 9fa1a87 direct to main** (`src/app/api/twilio/sms/inbound/route.ts`): every post-response send now runs under `after()` from next/server; YES/NO/STOP count only when the whole message is the keyword. Root cause + rule: [[feedback_vercel_post_response_work_dies]]. Measured against 162 inbound since May 1: 12 reclassify, all conversational sentences / tapbacks.
- **OPEN DECISION (Winston):** `cart_vendor_sms_consents` row `brons-beach-carts` has been `opted_out` since 2026-08-07 18:31Z because Kristen's "No, they are not loungers…" was misread. Bron's has received NO cart-lead SMS since. Never had an opt-in recorded (status was `pending`, phone +13612907143). Restore to `pending` only on Winston's word — Bron's is under negotiation hold ([[project_brons]]).
- **Beach 9/6 — SERVICE FAILURE, UNRESOLVED at 21:45Z:** John Park (+12105739859), Shibumi ×1, Ave G, ref C6NJZ8, $180, booked 1:39pm, sms_consent false. 2:07pm reply sent him to the Ave G attendants. 3:54pm "I'm here at ave g". 3:57pm Kristen: "I did not claim it… I don't have anything available today" → the word *claim* auto-claimed the booking for her, sent her a Claim Confirmed, pinged Winston "[beach ✅] Kristen claimed" — her real words never reached him. 4:28pm John: "waited there for a while and did not see anybody". Winston first asked for another "attendants are at Ave G" text → withheld (false premise); on his second instruction a SHORT version **WAS SENT 4:51pm CT and delivered** ("There should still be beach attendants at the Ave G access you can speak with. If you don't find anyone there, reservations have closed for the day. Text this number either way and we will follow up."). John replied 4:52pm: talked to Bron's, sold out, nobody else around → **unanswered since (see 9/11 block)**. False claim reverted in DB with audit note. **Open for Winston:** refund John / alternative (Tyler, slug `tyler`, Beach Rig vendor, active, NOT in the Shibumi blast); correction text to Kristen (she holds a false Claim Confirmed).
- **Shipped c44b48a:** CLAIM now only when the message opens with it (`^(we|i|i'll|we'll)?\s*claim\b`). Measured since 2026-04-01: 24 → 21 keep, 3 tapbacks + the negation drop.
- **Payout-ledger contamination (Bron's hold):** Kristen's Jul 16 tapbacks ("Liked/Questioned 'Claim Confirmed…'") auto-claimed two stale PAST bookings: Sam Moore (Jun 29, $140) and Lynsey Patrick (Jul 7, $158.75). Both unpaid and INSIDE the accrued $2,078.75 (= $2,482.50 − $403.75 zeroed 9/5). Whether the crew actually served them is a fact for Winston before any payout; not touched. See [[project_brons]].
- **Beach 9/5:** Carrie Simmons (+16172166231), Shibumi ×1, Sandcastle, 2 days — two replies sent; crew was at Sandcastle per beach cams.
- Historical Vercel function logs are not retrievable by API — the Twilio Messages list (inbound vs. outbound within 40 s) is the diagnostic exhaust for "did the webhook do X".

## ▶▶ 8/15 Sat PM — SH 361 Dispatch **PUBLISHED LIVE** + data pass done (session 2)

**LIVE: https://theportalocal.com/dispatch/highway-361-fatal-crashes** — "Three Dead in Five Days on the Island Road" (PR #144, squashed to main as `32ab8a3`; Vercel green; verified 200 on prod along with the figure, the wide chart, the CSV and METHOD.md). Winston's call: **one large piece, out same-day** while the FB discussion was hot — not the two-part split. ~2,800 words, 13 sections, 33 sources, 2 stat callouts, 3 pull quotes, 1 figure.
**The published spine:** corridor (Access Rd 1→PR 22) = 421 crashes / 14 fatal / 17 deaths since 2016 · **76.6 crashes per 100M VMT vs the Texas rural two-lane 100.5, but 2.58 deaths vs 1.38 — fewer crashes, nearly twice the deaths; 1 crash in 30 kills here vs ~1 in 140 statewide** · **every fatal crash is north of Access Rd 3, the one piece TxDOT funded first (212 crashes, 0 deaths there)** · the ~8 unprogrammed middle miles hold 9 of 14 fatal crashes and 12 of 17 deaths · the 2016-17 town boulevard is the corridor's own before/after · 1-B's "planned stoplight" was bid as one stop sign · impairment in 10 of 15 fatal crashes, and **neither of this week's**.
**Site infrastructure added:** `DispatchSection.figure` (chart/map in a scrollable container) + a mobile-first **vertical** crash map (wide version linked in sources) — wide charts are unreadable on phones, build figures vertically for PAL. Crash CSV + method note published at `/data/sh361/` (publishing the data IS the moat). Bug fixed for all dispatches: ISO dates were formatted in local time and rendered a day early → now `timeZone: "UTC"`.
**POSTED TO FACEBOOK 2026-08-15 6:01pm CT** (authorized by Winston, full automation): PAL page post `https://www.facebook.com/142397023082287/posts/1092700783421724` — queue row #111, fired by the `/api/cron/social-auto-send` cron. Winston shares from personal; group posts (Copy B/C drafts in that session) staggered 20–30 min apart with different wording per group. **No boost** — two prior Dispatch boosts were denied and a fatal-crash piece will trip Meta's sensitive-content classifier. Posting mechanics + the blank-secrets gotcha: [[reference_pal_facebook_posting_paths]].

**Follow-ups:** Aug 25 council meeting (moved from Aug 20 — first since the crashes); TxDOT's 2026 public hearing if scheduled; TPIA to TxDOT CRP for the 1-B access permit / signal warrant; when CRIS ingests the Aug 10 + Aug 14 crashes, refresh the figure and the counts.

## Research pass (same session, feeds the piece)

**Session 2 (8/15 PM) executed the ▶▶ block:** (1) load-bearing vote VERIFIED from the South Jetty article via Wayback — **Mar 21, 2024, unanimous**; the "planned stoplight" is NOT in the April 2025 bid spec (stop-sign controlled) and the road opened Mar 2, 2026 with a temporary police-operated Spring Break light; TxDOT role undocumented. (2) **CRIS extract pulled with NO account** (REST replay of the public Query tool — recipe in [[reference_txdot_cris_public_extract]]): stretch Access Rd 1A→PR 22 = **516 crashes / 13 fatal / 15 deaths 2016–Aug 2026** (+ 2 fatal / 3 deaths Aug 10 & 14, 2026 not yet in CRIS → **15/18; 2026 = deadliest year, 4 fatal/5 deaths**). **12 of 13 CRIS fatal crashes are in the undivided middle; both ends carry the crash volume and (2016–25) zero deaths.** (3) Rates vs TxDOT's published benchmarks: **86.5 crashes/100M VMT (below rural two-lane 100.5) but 2.41 deaths/100M VMT (1.75× Texas); middle 7 mi = 51.4 / 3.51 (2.5×)** — the honest line is *unusually lethal per crash*, not "most dangerous road." (4) ⚠️ **Corrections to what's written below:** the "2018 access-management study" was **Corpus Christi's, PR 22→Zahn only** — the "~12 yrs diagnosis→shovel" line is RETIRED; the sourced lineage is TxDOT's **2011** town-boulevard rationale → town built **2016–17 ($5.8M, TDLR)** → island 2030. The 44% figure now has an SH-361-only replacement: **40.5%** intersection/driveway-related on the stretch. **KRIS's "17 fatalities / ~900 crashes" = county-wide SH 361, not the island stretch.** Files: `Dispatch Research/SH 361 — data/` (CSVs, FARS, AADT, PDFs, strip map, METHOD.md). Piece architecture (two-part) proposed in the fact base; **news hook = this week's two fatal crashes (Aug 10 Access Rd 2; Aug 14 Mayan Princess), three dead, no alcohol, both centerline crossings.**

**New Dispatch piece in research: Highway 361**, the Mustang Island artery — crash/fatality record on a ~15-mile stretch carrying no commercial/industrial traffic, the safety-improvement timeline, and whether development access points are measurably implicated. Winston: hot topic on FB + area/statewide news; **PAL covers it from an angle only a native can see**; intense research load authorized.

**FACT BASE (canonical, committed):** `port-a-local/Port A Local/Dispatch Research/SH 361 — Fact Base 2026-08-15.md` (commit `5ea57e9`, verified on origin/main). It opens with a **▶▶ NEXT SESSION — START HERE** block listing the 6 data tasks in order. Do not re-derive sourcing pass 1.

**Sourced so far:** ~17 fatalities + ~900 crashes over 10 yrs (Port A↔Padre); CoCC Padre/Mustang Mobility memo (CRIS 2018-22) — **931 crashes, 411 (44%) "associated with driveways or intersections"** ⚠️ *study-area-wide, NOT SH 361-only — never cite as a 361 figure*; **two of TxDOT's own top-five contributing factors are turning conflicts** (left-turn yield #2, stop-sign yield #4); TxDOT project CSJ 2263-03-024, Access Rd 1→PR 22, 4 lanes + raised median + turn lanes, **construction 2030, contingent on funding**, vs an **access-management study in 2018** = ~12 yrs diagnosis→shovel; TxDOT quoted a reporter **>$1,000** for project records (2nd access-wall instance after civicweb).

**Angle 2 (PAL-native):** Council activity contrast — signal at **Ave G & Station St** (budgeted 24-25, installed late March, **activated 6/23/2026**) + a **roundabout** floated at 6th & Cutoff/West Ave G (**not in open search — South Jetty print/minutes only**), while the state artery waits until 2030. **Jurisdictional discipline:** 361 is TxDOT's, those are city streets — the fair question is what Council formally did to press the state, not why it didn't repave a state highway. **Counter-evidence kept in:** Council's second-causeway resolution, officials publicly pushing TxDOT, Todd Hunter's funding push. **Load-bearing fact needing verification first:** Council relocated a new beach access road onto 361 **165 ft south of Cinnamon Shore North** with a stoplight — currently only from a search summary; portasouthjetty.com ECONNREFUSED 8/15.

**Disclosure RESOLVED:** The Palms at Island Moorings is near town by the marina with a stoplight since the roadway was built — not part of the pattern; **no client risk**. Crashes concentrate **mid-stretch**, not at the town end (Winston field knowledge — test against data).

**Thesis discipline:** never write "developments cause the crashes" (TxDOT's #1 factor is speeding, DUI is top-five). Write: a road built as a conduit is being converted into a road with driveways, without the access-management engineering that requires — and TxDOT's own chosen remedy concedes it.

## ▶▶ 8/5 Wed — Deanna Graves out-of-range rescue (RECOVERED, live)

**Deanna Graves** (`512-644-2919`), 2 chairs + umbrella $80, setup 8/5, booked 8/4 17:09 CT with setup_location **"Cinnamon shores"**. Kristen texted `Claim` (17:11) then refused twice in plain English — *"past mm20"*, outside Bron's range. **The refusal was never parsed** (inbound only handles CLAIM/ACCEPT/PASS/YES/NO/STOP), so the row stayed claimed and the day-before cron sent her **"Confirmed for Wednesday, August 5"** at 18:00. She asked for details 17:23 and again 8/5 09:03 — both unanswered until Winston's 8/5 session.

**Recovery (8/5 09:14→10:37 CT, all carrier-delivered):** honest holding text owning the miss → she replied she's **staying by IB Magee, not Cinnamon Shore**, and flexible anywhere marker 1-20 → crew ask → **Kristen offered Avenue G** despite being short-staffed → confirmations both ways. DB `setup_location` corrected to Avenue G with the relocation noted. **Customer-wayfinding fact reused: Ave G access = Sandcastle condos** (per 7/18 vault note) — Winston did not correct it.

**THREE DEFECTS (fixes pending, none shipped yet):**
1. **No unclaim/release path** — a vendor's plain-text refusal leaves the claim set, and downstream automation then tells the customer "Confirmed." Direct cause of the false confirmation. Needs: parse refusals OR an operator/vendor release path that re-opens the blast.
2. **No service-area guard** — `/beach` sells setups at any address; Bron's zone is markers 1-20 and nothing warns at checkout or at blast time.
3. **Watchdog ages out at 7 days (Claude's own bug, PR #143)** — `LOOKBACK_HOURS = 168`, so a customer ignored longer than a week drops off the detector AND the cleanup deletes their ledger row. The exact long-silence case it was built for goes quiet at day 7. Fix: keep alerting from the ledger even after the inbound ages out of the Twilio window; only clear on a real reply. (Minor, same file: the `[⚠️ customer waiting]` re-alert can slip a full hour because the 12h threshold is evaluated by an hourly cron. Also `NO_REPLY_NEEDED` only matches *standalone* acks, so "Thank you so so much! We'll head that way now." can false-positive.)

## ▶▶ 7/30 Thu — SERVICE-FAILURE REVIEW + watchdog (PR #143)

**Two customers were left waiting; found at 9am 7/30 orient.** (1) **Kelsey H.** — the 7/23 weather contingency DID fire: crew tore the Shibumi down 17:16Z after ~3.75h of a 1-day booking, customer asked the on-site crew for a refund and they took her info. She then texted PAL **7/24** ("when will the refund be done?") and **7/28** ("can I please get a response?") — **PAL never replied, and Stripe shows NO refund issued** ($180 charge, $0 refunded; vendor $140 also unpaid, so nothing locked). (2) **Janelle Obroku** (`303-915-2383`, shibumi $360, 2 days, setup 7/30–31 near Sandcastle Dr access, claimed brons-kristen) asked **7/29 20:11Z** for "an additional chair for each day" — no reply for 17h AND the crew was never told; today's 6am digest went out with the standard 4 chairs. Both `[customer …]` operator alerts fired correctly (PR #142 works in prod) — they just died on the phone.

**Sent 7/30 ~9:15am CT (all carrier-delivered):** crew ask to all 3 Bron's numbers (add a 5th chair today+tomorrow, standard add-on rate applies to their payout) + acknowledgment to Janelle ("yes, we can get you an additional chair for both days… confirming with your crew right now"). Winston removed the "at no charge" line from that first message (don't promise before the crew confirms). **CLOSED 10:2xam:** crew replied 14:40Z ("Yes, I will let them know to add that extra chair right now"); Winston chose **comp** — Janelle told the extra chair is added for both days **at no charge**, and the crew told their standard add-on rate still applies to their payout (PAL absorbs ~$37.50, keeps Bron's whole). Both delivered. Janelle's thread is closed unless she writes back.

**Kelsey refund — WINSTON IS HANDLING DIRECTLY (his call, 2026-08-05). DO NOT RAISE IT AGAIN** — no status nudges, no "still open" reminders, not in summaries. If he asks, the facts: $180 charge `ch_3Tvg8V3vsEAQBhKa05civ69n`, unrefunded as of 8/5, vendor $140 unpaid. Claude never executes refunds (money movement) regardless.

**PR #143 — unanswered-customer watchdog (merged 14:20Z):** root cause was that `unrepliedLeads` EXCLUDES anyone with a booking, so booked customers texting us had NO watchdog. New `src/lib/unansweredCustomers.ts` + hourly cron `/api/cron/unanswered-customers` (:15) finds non-roster inbound with no HUMAN reply after it (automated booking-confirm/day-before templates do NOT count as an answer; pure acks + iOS tapbacks never need one), attaches booking context, and **re-alerts every 12h until someone actually replies** — the escalation is the real fix; a single push is exactly what failed. Verified against live traffic before merge: flagged the 46h-waiting customer, correctly skipped the one answered that morning.

**⚠️ WEATHER CONTINGENCY (7/23, now historical):** Crew is monitoring wind and may tear down Kelsey's setup early. If their tear-down text arrives, notify Kelsey immediately (she's pre-warned). Any make-good/partial-refund question on an early tear-down is Winston's call — surface, don't decide. Booking: shibumi $180 ($140 Bron's / $40 PAL), session `cs_live_a18cQ…`.

### (prior block — 2026-07-18 Sat — beach live + Bron test running + A2P verified)

**Shipped 7/17 (from the long-lived "PAL session," 6/29–7/17, since archived):** beach re-enabled and converting organically; Bron's dashboard + daily digest + host-lockdown + claim guard all live. **The Bron capacity test is running at organic volume** — he handles it (partnership proven) or buckles (leverage for the system-build/equity deal). Ads deliberately NOT part of the test.

**7/18 ops:** Todd Johnson booking (1× chairs, Sandcastle, claimed `brons-kristen`) — setup-ready SMS sent + carrier-confirmed delivered. **Geography fact: Ave G access road = Sandcastle condominiums (mile marker 6–7)** — same spot, use both names in customer wayfinding.

**A2P 10DLC: VERIFIED** (checked live 2026-07-18 — campaign `QE2c…ba0b`, LOW_VOLUME, on the messaging service). Carrier-filtering risk GONE; the old "treat SMS as best-effort" caveat in `twilioSms.ts` was stale and is now corrected in-repo. LOW_VOLUME caps throughput (~2k/day T-Mobile) — fine until any bulk-blast feature.

**Shipped 7/18 PM — Pulse unreplied-leads section (PR #138, auto-merge armed on Vercel pass):** the daily Pulse now surfaces leads PAL texted who never replied AND never booked (Twilio-computed fresh each run, roster/booking/replier-filtered, ≥20h quiet, fail-open). Built because the sms_watch_list was EMPTY — "I'll watch that number" session promises never landed in infra. First live run surfaced **3 quiet leads**: Nikki `502-649-8369` (46h, wanted chairs Sat–Mon), Sabrina `805-338-9246` (46h, beach equipment), Sandcastle `281-635-2476` (26h, chairs+umbrellas). Also: `port-a-local` dev-server entry added to workspace `.claude/launch.json` (port 3009). Local cron testing trick: `CRON_SECRET` lives only in Vercel — append a throwaway value to `.env.development.local` and pass it as the Bearer.

**OPEN LOOPS:**
1. ~~Three unreplied leads~~ — **CLOSED by Winston's call 7/18: no recovery nudges this round.** The detector stays in place for future leads; these three self-serve or lapse. Do not re-raise.
2. ~~PR #138~~ — **CLOSED 7/22: admin-merged** (auto-merge was permanently blocked by the codeowner gate — see 7/22 note above). Detector + SMS alert (#139) both live; sanity-check tomorrow's 8am CT Pulse (JSON `alertedLeads` / operator SMS).
3. **Meta ads** — HOLD until Collie's summer creative lands (July-4th creative is stale; `Session Notes/HOLDING-2026-06-29-*` files are flagged UNREVIEWED — re-verify from scratch before use). At launch: quick Graph Explorer token (System User token deliberately punted; PAL's Meta assets live INSIDE The Palm Republic portfolio — see [[reference_meta_business_portfolios]]).
4. **Bron test** — monitor claims/digest; no intervention unless he asks or drops balls.

**Vault hygiene note (2026-07-18):** this file is ~1,082 lines / ~75k tokens — far past comfortable recall size; older Current-State blocks below should be consolidated into an archive file. Candidate for a consolidate-memory pass.

## ▶▶ Current State (as of 2026-07-22 Wed — unreplied-leads detector + operator SMS alert LIVE in prod)

**7/22 session:** Found PR #138 silently stalled 4 days — **auto-merge can NEVER complete on `/src/app/api/`-touching PRs authored by haveebot** (CODEOWNERS requires code-owner review; the author can't self-approve; "armed" just sits BLOCKED forever). Admin-merge is the required completion step — done, #138 merged 7/22 14:10Z. Prod daily Pulse had run WITHOUT the detector 7/19–7/22 (branch never reached main; the 7/18 "first live run / 3 quiet leads" was a pre-merge run via the CRON_SECRET trick). Then shipped **PR #139 (merged 14:15Z): operator SMS alert for NEW unreplied leads** — push side of the detector, `src/lib/unrepliedLeadAlert.ts` + pulse-route wire-in. At Pulse time (8am CT daily), leads not yet alerted on roll into ONE SMS to Winston (+1512…1725): `[leads 🔕]` + up to 3 itemized (phone · quiet-hrs · outbound preview) + "Full list in today's Pulse." Dedupe table `unreplied_lead_alerts` (phone PK + last_outbound_at) — one alert per quiet-conversation; re-alerts only when a NEWER outbound goes quiet again. Alert-only (no auto-nudge to leads — the 7/18 call stands); fail-open; zero new crons (piggybacks Pulse); pulse route JSON now reports `unrepliedLeads` + `alertedLeads` counts. First possible fire: 8am CT tomorrow, only if new quiet leads exist (the 7/18 trio is outside the 72h lookback — cannot re-raise). 7/22 Pulse snapshot: 279 views (salty-dog drink page 172 — leading for days), /beach 10, Collie awaiting on 5 threads, Winston 1.

**7/22 midday — Kelsey booking thread + incident triple-fix (PRs #140–#142, all admin-merged ~14:34–14:39Z):** Kelsey Brooks Hall (`210-259-5872`) booked shibumi $180 on 7/21 for **Thu 7/23, Access road 1A beach marker 18** (claimed `brons-kristen` 16:09Z; session `cs_live_a18cQ…`). Her 9:01am reply to the day-before confirmation ("What's the timeframe for the day?") exposed three defects, all fixed same-day: **#140** exactly-once confirm side-effects (success-page revisit had re-texted her + re-blasted vendors on an already-claimed booking — `recordBlast` now returns insert-win and gates ALL side-effects); **#141** CLAIM tiebreak freshness guard (the duplicate blast invited a stray second "Claim" that latched onto a FIVE-WEEK-stale unclaimed row — Kelly Ashmore 6/17 — junk claim reverted in DB by exact-timestamp UPDATE; would have added phantom $60 to Bron's owed); **#142** stranger path now recognizes booking customers (`findBookingCustomer`, beach+cart last-10-digit match) — operator SMS + admin@ forward carry `[customer Name · product · setup date]` instead of `[unknown]`. Comms fired (all carrier-delivered): timeframe ask to ALL THREE Bron's numbers 14:26Z; Kelsey reply 15:07Z — Winston-authorized copy promising **ready by 10am Thu + "you'll get a text the moment it's ready"**.

**✅ OBLIGATION CLOSED (Thu 7/23 8:31am CT):** Crew placed-text arrived 13:25Z ("set up is ready… please let the customers know we are monitoring Weather and might have to tear down early if wind gusts pick up") — 35 min ahead of their 9am commitment. Kelsey ready-text SENT + delivered 13:31Z including the crew-requested weather caveat (framed safety-first); crew ack SENT + delivered same minute ("if you do end up needing to tear down early, text us here and we'll let her know"). Full thread arc (question → crew ask → holding answer → good-news upgrade → ready-text) closed with every leg carrier-confirmed.

## Current State (as of 2026-06-04 Thu — ad attribution + names scrub + SMS stream separation + the rentals tool)

**8 PRs merged (#110–#117), all admin-merged to main + live.** Headline: the **rentals tool** (`/wheelhouse/rentals`, Tools nav) — a unified beach+cart calendar grouped by date, each booking showing its vendor + status, with per-row **Send update** (SMS the assigned vendor for THAT booking only — scoped, never the full list even on overlapping dates) + **Reassign** (cart). Built on a new `cart_bookings` table (the cart twin of `beach_booking_claims`) that auto-records on `/rent/confirm` + auto-assigns the vendor on ACCEPT and on the Reassign button — **auto-maintained, no manual sync needed.**

**Also shipped:**
- **Ad attribution** (#110): fbclid/utm capture cookie → Stripe metadata → `beach_booking_claims` columns + server-side deduped Meta Conversions API Purchase (event_id = session id). `/api/wheelhouse/ads/attribution` reporting endpoint. *CAPI token defaults to `META_PAGE_ACCESS_TOKEN`; set `META_CONVERSIONS_API_TOKEN` if Meta rejects pixel-event posts (verify via Events Manager → Test Events).*
- **Names scrub** (#111 + #112): "Winston" AND the "Havee" agent name removed from every rendered customer/vendor/insider surface (vendor opt-in SMS, agent personas, wheelhouse labels, vendor-portal error, locals email banner). `check-no-names` keeps both blocklisted.
- **SMS stream separation** (#113): the inbound webhook now dispatches by INTENT (ACCEPT/PASS→cart, CLAIM→beach with pending-state tiebreak, YES/NO→cart, STOP→both), fixing a **live revenue bug** — Bron's dual-registered phones had their cart ACCEPTs swallowed by the beach catch-all since ~5/9. Plus beach claim→operator alert (`[beach ✅]`) + **size-aware first-look** (`firstLookSizes`: Bron's owns 4/6, Joy owns 8; both still get open-blasts for everything they rent).
- **Cart $20/day correction** (#114/#115): copy everywhere now says $20/**day** off (the real deal — $20/day off, $10/day to PAL); cleaner post-claim confirms (first name + last initial, `Date:`/`Method:` labels, 24–48h confirmation window).

**Operational:** resolved the **Ashlee Struchen 8-passenger mis-route** end to end — the `_cartSize`-ignoring first-look gave Bron's (4/6 only) the lead + the stream bug swallowed their ACCEPT; removed from Bron's, reassigned to **Joy** (Vivian Frank `+1 361-332-6532`, the 8-seater vendor), confirmed + backfilled into `cart_bookings`. Plus a **Kelly Crocker** beach reschedule (Jul 9→10, DB `setup_date` + customer + Kristen) and a Kristen booking-name reply.

**The two TX-metro cold ad campaigns ENDED 6/3** (full run: beach 7.89% CTR / $0.09 click; cart 4.83% / $0.13 — both crushed FB benchmarks on engagement, but no conversion data existed at the time → the reason attribution got built). **Open: relaunch decision** (now measurable via attribution + CAPI; relaunch should use UTM'd destination URLs).

**Shipped 2026-06-04 PM (#119):** vendor EMAIL alerts — the rentals "Send update" now emails the assigned vendor alongside SMS (beach crews resolve to a team-keyed shared business inbox: Bron's → `bron@`/`sales@bronsbeachcarts.com`; cart vendors use existing `emails[]`). Reuses the PAL Resend transport (`src/lib/palEmail.ts`); send-update succeeds on either channel. **Upcoming:** next beach setup is Sat 6/06 — Stephanie (beach chairs, 2 days, Bron's); a day-before vendor reminder is scheduled (one-shot Fri 6/05 8:57 AM CDT, in `~/.claude/scheduled-tasks/`) to alert Bron's via SMS + email pending Winston's auth.

**Workspace email migration (#121 + #122, 2026-06-04 PM):** PAL email moved from Resend → **Google Workspace** (`admin@theportalocal.com` via Gmail SMTP/nodemailer). Central transport = `src/lib/palEmail.ts` — **Workspace-preferred, Resend-fallback** (zero-downtime). Sends land in the `admin@` Sent folder; replies hit that inbox (readable via `scripts/pal_mail.py`). Verified end-to-end (real send from `admin@` landed in inbox, not spam). Rentals (#121) + 22 other send-sites (#122) migrated; customer rental confirmations reassure with a vetted-local-crew framing + a PAL contact `(361) 428-1706` (option A — vendor never named/numbered, preserves the self-provider rule). **Stage 3 done (#124–#126, 2026-06-05):** insider/stranger SMS-forwarders migrated (`sendPalEmail` gained base64 attachment support) — **ALL PAL email now on Workspace, zero inline Resend.** Resend KEPT as the `sendPalEmail` fallback (safety net if the `admin@` app password ever rotates/breaks). ~16 now-dead `if(!RESEND_API_KEY)` gates remain harmless (Resend still present as fallback); stripping them + dropping `RESEND_API_KEY` = a pure Workspace-only cutover, **deferred by choice to keep the fallback** (recommend).

**INFRA — Vercel API token now available:** `VERCEL_TOKEN` in `workspace/.env` (scoped to `haveebots-projects` team). Claude manages Vercel env vars + redeploys via the **REST API** (`https://api.vercel.com`, Bearer token) — NOT the CLI (no-vercel-cli rule stands; the API is the compliant, no-device-flow path). PAL projectId `prj_aEfrFqLoKBLSwpQd5keNeh40Q3TR`, teamId `team_FSrdGWGTr9KzK4hrFp0ArtOF`. This is the hands-off pattern for all future infra — no dashboard trips, no manual env config.

**Beach reservation comms (locked 2026-06-05):** Vendor-facing SMS/email NEVER include the customer's phone or any direct-contact identifier — PAL handles ALL customer comms (anti-disintermediation: the vendor can't open a side-channel, the customer can't be poached for the next booking). Vendors get the **setup spot** (job-info: where to set up) + a first-name + last-initial booking reference — never contact-info. Close with "just let us know if you need anything." Applies to every beach vendor comm (blast / claim-confirmed / day-before reminder / rentals Send-update). **`setup_location` is now a canonical field** on `beach_booking_claims` (#123): captured at `/beach/confirm` from Stripe `deliveryAddress`, surfaced in the claim-confirmed SMS, the rentals tool (📍 + Send-update SMS/email), and the day-before comms; 5 upcoming bookings backfilled. **Day-before comms are now a recurring cron** (#124, `/api/cron/beach-day-before`, daily ~9am CT): finds tomorrow's claimed setups → fires a formal crew reminder + a customer confirmation (consent-gated via `sms_consent`, vendor never named), idempotent via `day_before_sent_at`. The customer day-before confirmation didn't exist before — now it does. Stephanie's 6/06 pair fired manually 2026-06-05 (cron's 9am slot had passed). Claim-confirmed SMS reformalized + uses the friendly product label (#125).

**Open items:** (1) extend `check-no-names` to `src/lib` (needs name-aware approach so it doesn't flag the insider agent's legit operator-name references); (2) optional Havee code-identifier scrub (`AskHavee` component + comments — shown to no user); (3) ad relaunch; (4) beach Reassign UI (API supports it; UI is cart-only since Bron's is the sole beach vendor).

**Lessons filed:** (a) verify-before-declare miss — declared "can't pull the ad numbers" before testing the obvious path; the `WHEELHOUSE_AGENT_TOKEN` was in the workspace `.env` all along. (b) date error — treated the ad hard-stop as "today 6/3" when it was 6/4 and they'd already ended. (c) memory backup — edited the git mirror instead of the canonical `~/.claude/.../memory/` vault; the Stop-hook rsync reverted it. Edit the canonical, not the mirror.

**DB (prod):** `cart_bookings` table created + indexes + Ashlee backfilled (assigned to Joy); `beach_booking_claims` attribution columns (utm_*, fbclid) staged.

**Detailed handoff brief:** `Session Notes/handoff-2026-06-04.md` (in the port-a-local repo).

## Archive pointer

Older Current-State blocks (2026-04-13 → 2026-05-21), the April "Decisions Made" blocks, the 2026-04-30 mega-session highlights, the 2026-05-14 block, and the April account/infra status + "Next Session Priorities" were moved VERBATIM on 2026-09-11 into `project_pa_local_archive.md` (same folder). Read that file only when a question is about that period; every open item there is presumed closed or superseded unless this file says otherwise.

## Port A Heritage (renamed from "Island Stories" on 2026-04-12)

**Why the rename:** "Stories" was ambiguous — could read as blog posts or news. "Port A Heritage" anchors the section as preserved local history, on brand. URL stays `/history` for SEO ("port aransas history" captures search traffic).

### What's Built
- `/history` landing page with story cards, visual timeline (~2000 BC to 2026), "Share Your History" CTA
- `/history/[slug]` dynamic route — long-form editorial with drop-cap ledes, structured sections, pull quotes, fact sidebars, collapsible source citations, "Visit Today" recommendations, **Related Heritage** cross-links, prev/next navigation
- `stories.ts` — 17 published entries with metadata, tags, categories, `relatedStories` connections
- `story-content.ts` — all editorial content, structured by slug

### Published Stories (all 17 live)
1. **The Day a President Caught a Tarpon** (8 min) — FDR, Barney Farley, May 8 1937
2. **The Tarpon Era** (12 min) — 1880s-1960s, Tarpon Club, Ed Cotter, 69 dams
3. **Farley Boat Works** (10 min) — no blueprints, Tina's 50-year journey, Doyle Marek revival
4. **Hurricane Celia** (10 min) — microbursts, Pearl Beer water, 14 named survivors
5. **The Lydia Ann Light** (7 min) — Christmas Day 1862, Fresnel lens, Charles Butt rescue
6. **They Said We Were Extinct** (8 min) — Karankawa 5,000 years, genocide myth, Donnel Point 2025
7. **38,000 Photos Nobody Can See** (7 min) — museum's Sears kit house, digital gap, Creighton archive
8. **Built, Destroyed, Rebuilt** (12 min) — 1875 through Harvey, each cycle prices people out
9. **The Pirate's Poet's Chapel** (5 min) — Aline Carter, Texas Poet Laureate, sand dune chapel
10. **The Guns That Never Fired** (6 min) — WWII 155mm guns, 360 men, zero shots
11. **Texas's Oldest Fishing Tournament** (6 min) — 1932 Tarpon Rodeo, Totsy's fish, Deep Sea Roundup

### Published Expansion Stories (all 6 live as of 2026-04-12)
12. **No Blueprints, No Problem** (10 min) — Farley craft deep dive: half-models, V-bottom hulls, the apprentice problem, fiberglass trees
13. **The Island's Institutional Memory** (9 min) — Museum collection: Fresnel lens, 40K photos, 1920s film, genealogy scroll, digital gap
14. **The Mercer Logs** (8 min) — six ledger books 1866-1881, post-Civil War records, Dr. Ford transcription
15. **The Red Tide That Built a University** (8 min) — 1935 fish kill → Lund's shack → UTMSI founding 1941, $45M Harvey damage
16. **The Ferry That Keeps the Island an Island** (7 min) — Munsill era, Littleton's county era, TxDOT 24/7 fleet, bridge debate
17. **The Development Question** (9 min) — Cinnamon Shore, $1.3B Phase II, Beach Access 1B fight, Harvey's role, affordability

### Heritage Research Vault (6 files in `Port A Local/Heritage Research/`)
- FDR Tarpon Fishing Trip 1937.md (196 lines)
- The Tarpon Era.md (240 lines)
- Farley Boat Works.md (295 lines)
- Hurricane Celia and Port A Storm History.md (227 lines)
- Port Aransas Timeline.md (627 lines) — Karankawa to 2025
- Port Aransas Museum and PAPHA.md (440 lines) — deep second-pass with Sears kit house, 38K photos, Creighton

### The Farley Connection (PRIVATE — do not reference publicly)
Winston's wife Collie (Colleen Farley) carries the Farley maiden name. **Farley Boat Works is her family's legacy.** This is not a partnership angle — it is personal family history.

## Portal Strategy (UPDATED 2026-04-15)
Revenue features are portals, not directory listings. Portals keep transactions in-house.

1. `/maintenance` — Standard (free) or Priority Dispatch ($20, 7AM–8PM) → John Brown notified via SMS (Twilio), admin@theportalocal.com notified via email (Resend). **Urgency-dispatch coupling (2026-04-15):** only Emergency triggers Priority Dispatch. Urgent (48hr) stays free Standard. Switching Standard ↔ Emergency auto-syncs both fields. SLA: "within 4 hours" (not 2-4). After 8PM, Emergency is disabled; call (361) 455-8606 for after-hours.
2. `/rent` — **MARKETPLACE MODEL (2026-04-15, updated 2026-04-25 to "pickup OR delivery"):** customer books ($10/day reservation fee via Stripe, 5-day calendar minimum). Lead blasts to 20 selected cart companies simultaneously via email. First vendor to respond claims the rental. **Handoff is vendor's call — pickup at their shop OR delivery to the customer's address, whichever they offer for that lead.** (Reversal of the earlier "pickup only" rule — leaving it open captures more customers; vendors self-sort based on what they offer.) Vendor agrees to: clean cart, **minimum $20 discount** off standard rate, standard rental practices (ID, deposit, service, maintenance). Customer gets cart logistics 24-48 hours before arrival. **Internal refund rule:** if no vendor claims 3-4 days before pickup, auto-refund + notify customer. 20 vendors selected, 8 have emails (active in blast), 12 need emails collected. SMS blast channel ready in code, flips on with A2P.
3. `/beach` — cabana ($300/day) + chair & umbrella ($85/day) via Stripe, delivery only, date range

**Vendor branding rule:** No vendor names ever in portal UI at booking time. Cart portal is vendor-agnostic by design (we don't know who's fulfilling at booking). Vendor name revealed only in pre-arrival notification.
**John Brown:** SMS-only by design — does not take email. Internal email record goes to admin@theportalocal.com for all 3 portals.

## PUD Listing Rule (2026-04-15, confirmed + enforced)
- **Rule:** No customer-facing mentions of PUDs (Cinnamon Shore, Palmilla, Sunflower Beach, Preserve at Mustang Island) — no directory listings, map pins, neighborhood callouts, "stay here" recs, popular-chip shortcuts.
- **Exception 1 — Editorial:** Heritage, Dispatch, archives, and archival photos that reference PUDs as part of the historical/economic narrative are protected. Examples: Heritage #17 "The Development Question" (slug `cinnamon-shore-tension`), Dispatch #1 "The Two Port Aransases." Do not scrub these.
- **Exception 2 — Lisabella's:** Listed despite being inside Cinnamon Shore (🔑 personal relationship). Tagline + address + description can all reference Cinnamon Shore — it's a feature for Lisabella's, not a routing to the PUD. Map pin sits inside Cinnamon Shore (accurate lat/lng) — acceptable under the exception.
- **Scrub execution (commit c86b8c9, 2026-04-15):**
  - Removed `Cinnamon Shore` business listing from `src/data/businesses.ts` (matched precedent comment `// [Business] removed — PUD property`)
  - Removed Cinnamon Shore neighborhood section from `src/app/where-to-stay/page.tsx`
  - Replaced Cinnamon Shore with Shorty's in the homepage chip strip (`src/app/page.tsx`)
- **If a new PUD emerges (Preserve at Mustang, bayside subdivision, etc.):** apply the same rule, scrub on sight, leave the comment pattern.

## Key Decisions
- Platform: Next.js + Vercel (stay). Shopify Storefront API for merch when ready.
- Stripe for booking/reservation fees — lazy initialization pattern
- Domain naming: no hyphens ever. theportalocal.com is primary (originally portaransaslocal.com).
- No business outreach until paid advertising is introduced — stay fully internal
- Gully = site-wide fuzzy search engine, live at /gully. Cmd+K palette on every page.
- RAG/vector search ruled out for current scale — Fuse.js is right. RAG reserved for future "Port A Concierge" AI chat.
- Heritage section = **Port A Heritage** (renamed from "Island Stories" 2026-04-12). URL stays `/history`. Original editorial, not directory listings. Do and build, don't ask permission.

## Key Files
- Vault: `/Users/winstoncaraker/Projects/workspace/port-a-local/Port A Local/`
- Heritage Research: `Port A Local/Heritage Research/` (6 files)
- Stories: `src/data/stories.ts`, `src/data/story-content.ts`
- **Dispatch: `src/data/dispatches.ts`, `src/data/dispatch-content.ts`, `src/app/dispatch/[slug]/page.tsx`**
- **Events: `src/data/events.ts`, `src/data/event-content.ts`, `src/app/events/[slug]/page.tsx`** (per-event hub pages, NEW 2026-04-25)
- **Tournament data + components (NEW 2026-04-25):** `src/data/tournament-results.ts`, `src/components/tournament/{LeaderboardTable,DivisionsPanel,CaptainSpotlight,PiggyPerchHighlight,TournamentRulesPanel,PastChampionsBoard}.tsx`
- **Event extras (NEW 2026-04-25):** `src/components/{EventCountdown,FeaturedEventBanner,EventOrganizerClaim}.tsx`, `/api/events/claim/route.ts`
- Businesses: `src/data/businesses.ts` (140+ with geocoded coordinates)
- Guides: `src/data/guides.ts` (10 curated guides)
- Gully: `src/lib/gullySearch.ts`, `src/app/gully/page.tsx`, `src/components/GullyPalette.tsx`
- Trip Planner: `src/lib/tripPlanner.ts`, `src/components/SaveToTrip.tsx`, `src/app/my-trip/page.tsx`
- Map: `src/app/map/page.tsx`, `src/components/MapView.tsx`
- Live: `src/app/live/page.tsx`, `src/components/IslandConditions.tsx`, `src/app/api/conditions/route.ts`
- Essentials: `src/app/essentials/page.tsx`
- Events: `src/app/events/page.tsx`
- Fishing: `src/app/fishing-report/page.tsx`
- Know This Place: `src/components/KnowThisPlace.tsx`, `src/app/api/suggestions/route.ts`
- SEO: `src/app/sitemap.ts`, `src/components/StructuredData.tsx` (Website + Organization schemas)
- Portals: `src/app/rent/`, `src/app/beach/`, `src/app/maintenance/`
- **Delivery (NEW vertical, 2026-04-25 / 2026-04-26):**
  - Customer surfaces: `src/app/deliver/`, `src/app/deliver/checkout/CheckoutClient.tsx`, `src/app/deliver/success/[orderId]/{page.tsx, OrderTracker.tsx}` (live tracking)
  - Public leaderboard: `src/app/deliver/runners/page.tsx` + `src/components/RunnerLeaderboardTile.tsx` (homepage)
  - Runner surfaces: `src/app/deliver/runner/`, `src/app/deliver/driver/RunnerHub.tsx` (with Rewards ladder), `src/app/deliver/driver/[orderId]/DriverActions.tsx`, `src/app/deliver/driver/lookup/`, `src/app/deliver/driver/payouts/`
  - API routes: `src/app/api/deliver/order/`, `src/app/api/deliver/runner/{,approve,reject,verify}/`, `src/app/api/deliver/driver/{login,logout,feed,online,offline,lookup}/`, `src/app/api/deliver/driver/connect/{start,refresh,dashboard}/`, `src/app/api/deliver/webhook/`
  - Data + libs: `src/data/delivery-{store,types,restaurants,drivers,pricing}.ts` (with `getLeaderboard`, `markDriverVerified`, `getDeliveredCountForDriver`, `listCustomPayouts`), `src/lib/{runnerSession,deliverStripe,deliverDispatch,deliverEmails}.ts`
  - DB tables: `delivery_orders`, `delivery_drivers` (with verification + acknowledgement columns), `delivery_driver_status`, `delivery_driver_transfers` (idempotent migrations on first call; `bonus-first-{driverId}` synthetic IDs for first-delivery bonus, `custom-{rand}` for ad-hoc payouts)
  - **Spec doc: `Port A Local/Features/Delivery — Spec.md`** — read before touching delivery code
  - **Wheelhouse admin: `src/app/wheelhouse/payouts/{page.tsx, CustomPayoutForm.tsx}` + `src/app/api/wheelhouse/payouts/route.ts`** — custom Stripe transfer admin
  - **Lowe's Market** = first convenience store (id `lowes-market-port-a`, slug `lowes-market`, kind=`store`, 20% markup). Curated 12 essentials.

- **Heye Lab / CityDeploy:**
  - Memory mirror: `Port A Local/Memory/` (auto-populated by `scripts/sync-memory.sh`)
  - Platform vision doc: `Port A Local/Memory/CityDeploy — Platform Vision.md`
  - Sync script: `scripts/sync-memory.sh` (whitelist-based; run at end of any session that updates memory)
  - Footer attribution: "Powered by Heye Lab · Built on CityDeploy" on every PAL page

- **Deferred-design docs** (read before picking up these threads):
  - `Port A Local/Features/Runner Rewards Program — Design.md` — Tier 2-4 rewards
  - `Port A Local/Features/Order Modification + Runner-Customer Comms — Design.md` — mid-flight order changes + runner-customer texting
  - `Port A Local/Features/Rentals + Services Scope Expansion — Notes.md` — multi-category rent/services future
- **Cart vendor directory: `src/data/cart-vendors.ts`** — 20 selected PA cart companies, getBlastableVendors() helper, claim terms in header comments
- **Brand mark: `src/components/brand/LighthouseMark.tsx`** — single component, 4 detail levels, monochrome prop
- **Shared OG helper: `src/lib/brandedOG.tsx`** — powers every route's share card
- **Shared email helper: `src/lib/emailLayout.ts`** — powers every transactional email
- **Static logo SVGs: `public/logos/lighthouse-{full,standard,simple,icon}.svg`**
- **App-level branded routes: `src/app/{icon.svg, apple-icon.tsx, manifest.ts, opengraph-image.tsx}`**
- **Social export routes: `src/app/social/facebook-profile/route.tsx`, `src/app/social/facebook-banner/route.tsx`**
- **QR print pages (NEW 2026-04-16): `src/app/print/qr/[slug]/page.tsx`** — branded 8.5×11 printable QR posters via `qrcode` npm package (error correction H, navy-on-sand, lighthouse icon overlay in center on sand-colored circle). Two targets live: `home` → theportalocal.com, `sandfest` → the Heritage piece. Letter-size `@page`, `robots: noindex`, preview bar auto-hides on print. Add more targets by editing the `targets` config map. Pattern extensible to per-portal (`rent`, `beach`, `maintenance`) or per-heritage-piece posters as needed.
- **Archival source photos: `public/archives/causeway-sign-1939.jpg`** (1939 Russell Lee FSA, LOC, PD — first archival image downloaded locally for asset composition; add more here as needed)
- **Draft archive: `workspace/drafts/pal-editorial-two-port-aransases.md`** — original Dispatch #1 draft with notes

## Related memory files
- `feedback_pal_dispatch_workflow.md` — the validated 6-step pattern for writing Dispatch pieces
- `project_pa_local_archive.md` — VERBATIM archive of the Apr 13 → May 21 2026 state/decision blocks (moved 2026-09-11)
- `project_brons.md` — Bron's negotiation hold + payout statement pointer
- `feedback_pal_no_victim_names.md` · `feedback_attribute_open_investigations.md` · `feedback_pal_figures_vertical_for_mobile.md` — Dispatch rules locked 2026-08-15
- `feedback_vercel_post_response_work_dies.md` — the 9/6 webhook root cause (after() for post-response sends)
- `feedback_sms_send_requires_explicit_authorization.md` — every customer/vendor SMS needs Winston's explicit "send it"

---
