/**
 * Kill switch for everything else PAL sells or signs people up for: food delivery,
 * housekeeping, maintenance requests and the Locals marketplace.
 *
 * 2026-12-20: off by Winston's call ("definitely shut delivery and all other monetizing
 * options off"). Beach and cart rentals have their own switch, off since 2026-09-11
 * (rentals-status.ts). Flip SERVICES_OFFERED to true to bring all of these back at once,
 * and put the jobs they need back in vercel.json first
 * (Session Notes/2026-12-20-scheduled-jobs-off.md).
 *
 * When false:
 *   - the order, booking and sign-up routes answer 410 before they read anything
 *   - their pages render <ServicesRetired />, noindex
 *   - /deliver stays up as the food index: every spot shows its phone, nothing can be ordered
 *   - nav, footer, homepage, /services, Gully and the sitemap hide the entries
 * Untouched on purpose: past orders and success pages, the Stripe webhooks, the runner and
 * vendor dashboards, the wheelhouse.
 */
export const SERVICES_OFFERED: boolean = false;

export const SERVICES_RETIRED_MESSAGE =
  "Port A Local isn't taking orders, bookings or sign-ups right now.";

/** Public hrefs of the retired pages (used to filter link lists). */
export const RETIRED_SERVICE_HREFS: ReadonlySet<string> = new Set([
  "/maintenance",
  "/housekeeping",
  "/locals",
]);

/** Gully portal slugs and sitemap slugs of the retired pages. */
export const RETIRED_SERVICE_SLUGS: ReadonlySet<string> = new Set([
  "deliver-runners",
  "maintenance",
  "housekeeping",
  "locals",
]);

/** Page metadata while a retired page is off. */
export const SERVICES_RETIRED_METADATA = {
  title: "Not available right now | Port A Local",
  description: SERVICES_RETIRED_MESSAGE,
  robots: { index: false, follow: true },
};
