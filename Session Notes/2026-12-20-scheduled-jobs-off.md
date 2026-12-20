# 2026-12-20: every scheduled job is off

Winston, 12-20: "we can cut all of the PAL ops for now - there is nothing to keep anything running for".

All 13 scheduled jobs came out of `vercel.json`. The site, HQ and the code behind each job are unchanged. Customer texts still reach Winston's phone the moment they arrive (the Twilio webhook, not a job).

**Why it was safe:** no beach or cart booking after 9/19, no delivery order since April, no post waiting to send itself, no active boost. The beach and cart funnels have been off the site since 9/11.

**What stops while they're off**

- The reminder text when a customer's message sits unanswered (`unanswered-customers`). The first alert, when the text arrives, still comes.
- The phone alert when Nick or Collie texts the PAL number (`insider-sms-watch`). Their texts still go to admin@.
- Beach payouts, day-before texts, the Bron's digest and the cart first-look timer. **Bring these back BEFORE any beach or cart booking is sold again.**
- Scheduled social posts, event milestone drafts and boost numbers.
- The daily Pulse digest, the weekly council schedule pull, and clearing out old visitor and Ask Gully rows (both tables are small).

**To bring one back:** put its line back under `crons` in `vercel.json` and push. Don't bring back `cart-first-look-expire` at every 5 minutes or `insider-sms-watch` at every minute: they kept the database awake around the clock (about $20 a month) and had next to nothing to do.

```json
{"path": "/api/wheelhouse/cron/pulse", "schedule": "0 13 * * *"}
{"path": "/api/cron/council-scrape", "schedule": "0 13 * * 1"}
{"path": "/api/cron/insider-sms-watch", "schedule": "* * * * *"}
{"path": "/api/cron/beach-payouts", "schedule": "0 * * * *"}
{"path": "/api/cron/unanswered-customers", "schedule": "15 * * * *"}
{"path": "/api/cron/archive-done-threads", "schedule": "0 14 * * *"}
{"path": "/api/cron/visitor-prune", "schedule": "0 * * * *"}
{"path": "/api/cron/social-auto-send", "schedule": "*/15 * * * *"}
{"path": "/api/cron/social-milestones", "schedule": "0 13 * * *"}
{"path": "/api/cron/boost-insights-sync", "schedule": "30 * * * *"}
{"path": "/api/cron/cart-first-look-expire", "schedule": "*/5 * * * *"}
{"path": "/api/cron/beach-day-before", "schedule": "0 14,23 * * *"}
{"path": "/api/cron/brons-digest", "schedule": "0 11,23 * * *"}
```

## Same day: nothing can be bought or booked

Winston, 12-20: "definitely shut delivery and all other monetizing options off".

One switch, `SERVICES_OFFERED` in `src/data/services-status.ts`, turns off food delivery, housekeeping, maintenance requests, the Locals marketplace, and the runner, restaurant and cart vendor sign-ups. Beach and cart rentals were already off (`RENTALS_OFFERED`, 9-11).

- The ten routes behind them answer 410 before they read anything. Their pages say it isn't available right now and are hidden from search engines.
- `/deliver` stays up as the food index: every spot shows its phone, and no page has an order button.
- Stripe had no open checkouts, payment links or subscriptions when this went in. Its webhooks still work.
- Fixed on the way: the 7 service company pages and the 4 sit-down restaurant pages answered 404, and Castaway's was listed twice.

**To bring it back:** put the jobs above back first, then set `SERVICES_OFFERED` to true.
