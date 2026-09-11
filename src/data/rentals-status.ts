/**
 * Kill switch for PAL's rental verticals (beach setups + golf carts).
 *
 * 2026-09-11: retired by operator call. The beach crew declined the last
 * request and the Beach Rig vendor never responds; there is no other vendor
 * on the roster. Flip RENTALS_OFFERED to true to relist everything at once.
 *
 * When false:
 *   - /beach and /rent render <RentalsRetired /> instead of the booking forms
 *   - /api/beach, /api/rent, /api/checkout/beach, /api/checkout/rent answer 410
 *   - nav, footer, homepage tiles, /services, Gully and the sitemap hide the entries
 * Untouched on purpose: existing bookings, success pages, vendor pages, the
 * wheelhouse rentals tool, crons and vendor comms.
 */
export const RENTALS_OFFERED = false;

export const RENTALS_RETIRED_MESSAGE =
  "Beach setups and golf cart rentals are no longer offered through Port A Local.";

/** Public hrefs of the retired funnels (used to filter link lists). */
export const RETIRED_RENTAL_HREFS: ReadonlySet<string> = new Set(["/rent", "/beach"]);

/** Portal slugs of the retired funnels (Gully + sitemap). */
export const RETIRED_RENTAL_SLUGS: ReadonlySet<string> = new Set(["rent", "beach"]);
