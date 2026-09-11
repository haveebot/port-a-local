"use client";

import { useState } from "react";
import RentalsRetired from "@/components/RentalsRetired";
import { RENTALS_OFFERED } from "@/data/rentals-status";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PortalIcon from "@/components/brand/PortalIcon";
import MetaPixelEvent from "@/components/MetaPixelEvent";
import { trackInitiateCheckout } from "@/lib/metaPixel";

const CART_SIZES = [
  { value: "4", label: "4-Passenger Cart" },
  { value: "6", label: "6-Passenger Cart" },
  { value: "8", label: "8-Passenger Cart" },
];

/** Calendar starts 5 days from today — gives us lead time to source a vendor. */
function getMinBookingDate() {
  const d = new Date();
  d.setDate(d.getDate() + 5);
  return d.toISOString().split("T")[0];
}

export default function RentPage() {
  const minDate = getMinBookingDate();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    cartSize: "4",
    pickupDate: "",
    returnDate: "",
    // "delivery" = vendor brings cart to customer's address (default).
    // "pickup"   = customer picks up at vendor's shop.
    // Captured as customer preference; passed in vendor blast so only
    // vendors who can fulfill that handoff method respond.
    handoff: "delivery" as "delivery" | "pickup",
    smsConsent: false,
  });

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const numDays =
    form.pickupDate && form.returnDate
      ? Math.max(
          1,
          Math.round(
            (new Date(form.returnDate).getTime() -
              new Date(form.pickupDate).getTime()) /
              (1000 * 60 * 60 * 24)
          )
        )
      : null;

  const reservationFee = numDays ? numDays * 10 : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pickupDate || !form.returnDate) {
      setErrorMsg("Please select both a pickup and return date.");
      return;
    }
    if (new Date(form.returnDate) <= new Date(form.pickupDate)) {
      setErrorMsg("Return date must be after pickup date.");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    // Fire Meta Pixel InitiateCheckout BEFORE the Stripe redirect. Once
    // window.location.href changes, any deferred client code is lost.
    trackInitiateCheckout({
      value: reservationFee ?? 0,
      contentName: `${form.cartSize}-Passenger Golf Cart Reservation`,
      contentCategory: "cart-rental",
      numItems: 1,
    });

    try {
      const res = await fetch("/api/checkout/rent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, numDays, reservationFee }),
      });
      if (!res.ok) throw new Error("Checkout failed");
      const { url } = await res.json();
      if (url) {
        window.location.href = url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Something went wrong. Please try again or email hello@theportalocal.com.");
    }
  };

  if (!RENTALS_OFFERED) {
    return <RentalsRetired />;
  }

  if (status === "success") {
    return (
      <main className="min-h-screen">
        <Navigation />
        <section className="pt-28 pb-20 hero-gradient relative">
          <div className="absolute bottom-0 left-0 right-0 coral-line" />
          <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
            <PortalIcon name="cart" className="w-20 h-20 mx-auto mb-6 text-coral-400" />
            <h1 className="font-display text-4xl font-bold text-sand-50 mb-4">
              Your Cart is Reserved!
            </h1>
            <p className="text-lg text-navy-200 mb-4">
              We&apos;re matching your reservation with a local cart company now.
            </p>
            <p className="text-navy-300 mb-6">
              You&apos;ll receive cart logistics <strong className="text-sand-100">24–48 hours before your arrival date</strong> — pickup at the shop or delivery to your door, your call at booking.
            </p>
            <p className="text-navy-400 text-sm">
              Check your email for a confirmation.
            </p>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <MetaPixelEvent
        event="ViewContent"
        contentName="Golf Cart Rentals + Beach Setups"
        contentCategory="rental-hub"
      />
      <Navigation />

      {/* Hero */}
      <section className="pt-28 pb-14 hero-gradient relative">
        <div className="absolute bottom-0 left-0 right-0 coral-line" />
        <div className="absolute inset-0 palm-pattern opacity-15" />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6">
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-sand-50">
            Rentals
          </h1>
          <p className="text-lg text-navy-200 mt-2 font-light max-w-2xl">
            Golf carts and beach setups, both with PAL&apos;s quality guarantee. Pick what you need below.
          </p>
        </div>
      </section>

      {/* Rental Categories — both options reachable from the Rentals nav link */}
      <section className="py-10 bg-sand-50 border-b border-sand-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Golf Carts — scroll to the form below */}
            <a
              href="#golf-cart-rental"
              className="group block bg-white border-2 border-coral-400 rounded-2xl p-6 hover:bg-coral-50 transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <PortalIcon name="cart" className="w-9 h-9 text-coral-500 shrink-0" />
                <h2 className="font-display text-xl font-bold text-navy-900">Golf Carts</h2>
              </div>
              <p className="text-sm text-navy-600 mb-3">
                4, 6, or 8-passenger carts from vetted local companies. Pickup or delivery, your call. <strong>$20/day off</strong> guaranteed.
              </p>
              <span className="text-sm font-medium text-coral-500 group-hover:text-coral-600">
                Reserve a cart →
              </span>
            </a>
            {/* Beach Setups — separate page */}
            <Link
              href="/beach"
              className="group block bg-white border-2 border-sand-300 rounded-2xl p-6 hover:border-coral-400 hover:bg-coral-50 transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <PortalIcon name="beach" className="w-9 h-9 text-coral-500 shrink-0" />
                <h2 className="font-display text-xl font-bold text-navy-900">Beach Setups</h2>
              </div>
              <p className="text-sm text-navy-600 mb-3">
                Cabanas, chairs, and umbrellas delivered to your spot on the sand. Show up, we handle the rest.
              </p>
              <span className="text-sm font-medium text-coral-500 group-hover:text-coral-600">
                Book a setup →
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-10 bg-sand-50 border-b border-sand-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div>
              <PortalIcon name="calendar" className="w-9 h-9 mx-auto mb-2 text-navy-900" />
              <p className="font-semibold text-navy-900 text-sm">Pick Your Dates</p>
              <p className="text-navy-500 text-sm mt-1">Choose your cart size and rental dates. Pay a small reservation fee to lock it in.</p>
            </div>
            <div>
              <PortalIcon name="check" className="w-9 h-9 mx-auto mb-2 text-navy-900" />
              <p className="font-semibold text-navy-900 text-sm">We Confirm Your Cart</p>
              <p className="text-navy-500 text-sm mt-1">We source a quality cart from our network of local rental companies. You don&apos;t lift a finger.</p>
            </div>
            <div>
              <PortalIcon name="map" className="w-9 h-9 mx-auto mb-2 text-navy-900" />
              <p className="font-semibold text-navy-900 text-sm">Pick Up & Explore</p>
              <p className="text-navy-500 text-sm mt-1">Cart logistics sent 24–48 hours before your arrival — pickup or delivery, your call at booking.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Guarantee Strip */}
      <section className="py-8 bg-navy-900 border-b border-navy-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <PortalIcon name="check" className="w-4 h-4 text-coral-400 shrink-0" />
              <span className="text-sand-200 text-sm font-medium">Quality Guaranteed</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <PortalIcon name="check" className="w-4 h-4 text-coral-400 shrink-0" />
              <span className="text-sand-200 text-sm font-medium">Vetted Local Companies</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <PortalIcon name="check" className="w-4 h-4 text-coral-400 shrink-0" />
              <span className="text-sand-200 text-sm font-medium">Guaranteed $20/day Off Rental</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <PortalIcon name="check" className="w-4 h-4 text-coral-400 shrink-0" />
              <span className="text-sand-200 text-sm font-medium">Full Refund if Unfulfilled</span>
            </div>
          </div>
        </div>
      </section>

      {/* Form */}
      <section id="golf-cart-rental" className="py-14 overflow-x-hidden scroll-mt-24">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Dates & Cart */}
            <div className="bg-white rounded-2xl border border-sand-200 p-4 sm:p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-navy-900">Your Rental</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-navy-700 mb-1">
                    Pickup Date *
                  </label>
                  <input
                    type="date"
                    name="pickupDate"
                    required
                    min={minDate}
                    value={form.pickupDate}
                    onChange={handleChange}
                    className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-navy-700 mb-1">
                    Return Date *
                  </label>
                  <input
                    type="date"
                    name="returnDate"
                    required
                    min={form.pickupDate || minDate}
                    value={form.returnDate}
                    onChange={handleChange}
                    className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-navy-700 mb-1">
                  Cart Size *
                </label>
                <select
                  name="cartSize"
                  value={form.cartSize}
                  onChange={handleChange}
                  className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                >
                  {CART_SIZES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-navy-700 mb-2">
                  Handoff *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, handoff: "delivery" })}
                    className={
                      form.handoff === "delivery"
                        ? "px-4 py-3 rounded-lg border-2 border-coral-500 bg-coral-50 text-navy-900 font-bold text-sm transition-all"
                        : "px-4 py-3 rounded-lg border-2 border-sand-300 bg-white text-navy-700 font-medium text-sm hover:border-coral-300 transition-all"
                    }
                  >
                    Delivered to me
                    <span className="block text-[11px] text-navy-500 font-light mt-0.5 normal-case">
                      Brought to your address
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, handoff: "pickup" })}
                    className={
                      form.handoff === "pickup"
                        ? "px-4 py-3 rounded-lg border-2 border-coral-500 bg-coral-50 text-navy-900 font-bold text-sm transition-all"
                        : "px-4 py-3 rounded-lg border-2 border-sand-300 bg-white text-navy-700 font-medium text-sm hover:border-coral-300 transition-all"
                    }
                  >
                    I&apos;ll pick up
                    <span className="block text-[11px] text-navy-500 font-light mt-0.5 normal-case">
                      Grab it from the shop
                    </span>
                  </button>
                </div>
                <p className="text-xs text-navy-500 mt-2 font-light">
                  Your call — we&apos;ll match you with a vendor who can do
                  it that way.
                </p>
              </div>

              {/* Pricing summary */}
              {numDays && reservationFee && (
                <div className="bg-sand-50 border border-sand-200 rounded-xl p-4 mt-2">
                  <div className="flex justify-between text-sm text-navy-700 mb-1">
                    <span>{numDays} day{numDays !== 1 ? "s" : ""} × $10 reservation fee</span>
                    <span className="font-semibold">${reservationFee}</span>
                  </div>
                  <p className="text-xs text-navy-400 mt-2">
                    Reservation fee secures your cart. Rental balance paid directly to the cart company — with a guaranteed $20/day off their standard rate.
                  </p>
                </div>
              )}
            </div>

            {/* Contact Info */}
            <div className="bg-white rounded-2xl border border-sand-200 p-4 sm:p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-navy-900">Your Info</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-navy-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Jane Smith"
                    className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-navy-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="(361) 555-0000"
                    className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="jane@example.com"
                  className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                />
              </div>
            </div>

            {/* Booking Details & Disclosures */}
            <div className="bg-navy-50 rounded-2xl border border-navy-100 p-4 sm:p-6 space-y-3">
              <h3 className="font-display text-sm font-bold text-navy-900 uppercase tracking-wide">Before You Book</h3>
              <ul className="space-y-2 text-sm text-navy-600">
                <li className="flex items-start gap-2">
                  <span className="text-coral-500 font-bold mt-0.5">→</span>
                  <span><strong>Cart logistics</strong> arrive in your email 24–48 hours before your arrival date — based on the handoff you chose at booking.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-coral-500 font-bold mt-0.5">→</span>
                  <span><strong>Valid ID required</strong> at handoff. Must be 18 or older to rent.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-coral-500 font-bold mt-0.5">→</span>
                  <span><strong>Free cancellation</strong> 48+ hours before your start date. Non-refundable within 48 hours.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-coral-500 font-bold mt-0.5">→</span>
                  <span><strong>Damage deposit</strong> may be collected by the rental company at handoff.</span>
                </li>
              </ul>
            </div>

            {errorMsg && (
              <p className="text-red-500 text-sm text-center">{errorMsg}</p>
            )}

            <label className="flex items-start gap-2.5 text-sm text-navy-600 bg-sand-50 border border-sand-200 rounded-lg px-4 py-3 cursor-pointer">
              <input
                type="checkbox"
                name="smsConsent"
                checked={form.smsConsent}
                onChange={(e) => setForm({ ...form, smsConsent: e.target.checked })}
                className="mt-0.5 accent-coral-500 w-4 h-4 shrink-0"
              />
              <span className="leading-relaxed">
                Text me confirmations and cart logistics about this reservation{" "}
                <span className="text-navy-400/70">(optional)</span>. Msg &amp; data rates may apply. Reply STOP to opt out.
              </span>
            </label>

            <button
              type="submit"
              disabled={status === "loading"}
              className="w-full py-4 rounded-xl btn-coral text-lg font-medium tracking-wide disabled:opacity-60"
            >
              {status === "loading" ? "Redirecting to payment..." : "Reserve My Cart"}
            </button>

            <p className="text-center text-xs text-navy-400/70 leading-relaxed">
              By submitting, you agree to our{" "}
              <Link href="/terms" className="underline hover:text-navy-600">Terms</Link> and{" "}
              <Link href="/privacy" className="underline hover:text-navy-600">Privacy Policy</Link>.
            </p>

            <p className="text-center text-sm text-navy-400">
              Secure payment via Stripe. $10/day reservation fee — rental balance paid directly to the vendor.
            </p>
          </form>
        </div>
      </section>

      {/* Cross-link to PAL Locals — picks up the kayaks, beach gear, jet
          skis, fishing rods that locals rent through the other portal.
          Two-way cross-link: /locals also links here for golf carts. */}
      <section className="py-12 bg-sand-100 border-t border-sand-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/locals?mode=rent"
              className="block bg-white border border-sand-300 rounded-xl p-5 hover:border-coral-400 transition-all"
            >
              <p className="text-[10px] font-bold tracking-widest uppercase text-coral-600 mb-1">
                Also from PAL Locals
              </p>
              <p className="font-display text-lg font-bold text-navy-900 leading-tight mb-1">
                Beach gear · Kayaks · Watercraft
              </p>
              <p className="text-sm text-navy-600 font-light">
                Locals renting their own paddleboards, jet skis, fishing
                rods, beach trailers, and umbrellas. Direct from the
                neighbor with the gear.
              </p>
              <p className="text-xs text-coral-600 mt-3">Browse local rentals →</p>
            </Link>
            <Link
              href="/rent/vendor"
              className="block bg-navy-900 text-sand-100 border border-coral-500/30 rounded-xl p-5 hover:border-coral-500/60 transition-all"
            >
              <p className="text-[10px] font-bold tracking-widest uppercase text-coral-300 mb-1">
                Got a cart fleet?
              </p>
              <p className="font-display text-lg font-bold leading-tight mb-1">
                We send the bookings.
              </p>
              <p className="text-sm text-sand-300 font-light">
                You set your rate. Free to apply. No subscription, no
                commission. PAL collects a small reservation fee from
                the customer — never from you.
              </p>
              <p className="text-xs text-coral-300 mt-3">Apply →</p>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
