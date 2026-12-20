"use client";

import { useState } from "react";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PortalIcon from "@/components/brand/PortalIcon";
import ServicesRetired from "@/components/ServicesRetired";
import { SERVICES_OFFERED } from "@/data/services-status";

const SERVICE_TYPES = [
  "General Repair / Handyman",
  "Carpentry / Woodworking",
  "Painting",
  "Plumbing",
  "Electrical",
  "HVAC / AC",
  "Landscaping",
  "Carpet / Upholstery Cleaning",
  "Detailing / Wash",
  "RV Undercoating",
  "Other",
];

const PRIORITY_START = 7;  // 7AM
const PRIORITY_END = 20;   // 8PM

function isPriorityAvailable() {
  const hour = new Date().getHours();
  return hour >= PRIORITY_START && hour < PRIORITY_END;
}

export default function MaintenancePage() {
  const [dispatchType, setDispatchType] = useState<"standard" | "priority">("standard");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    serviceType: "",
    description: "",
    urgency: "routine",
    contactPref: "either",
    smsConsent: false,
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const priorityAvailable = isPriorityAvailable();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Urgency / dispatch coupling — Emergency forces Priority Dispatch (4-hr SLA, $20).
  // Routine and Urgent stay on free Standard (Urgent is a 48-hr expectation, no SLA).
  // Both directions stay in sync to prevent stale UI / loophole hopping.
  const handleUrgencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newUrgency = e.target.value;
    setForm({ ...form, urgency: newUrgency });
    if (newUrgency === "emergency" && priorityAvailable) {
      setDispatchType("priority");
    } else if (newUrgency === "routine" || newUrgency === "urgent") {
      setDispatchType("standard");
    }
  };

  const handleDispatchChange = (newType: "standard" | "priority") => {
    setDispatchType(newType);
    // Switching back to Standard while Emergency is selected downgrades urgency to Routine.
    if (newType === "standard" && form.urgency === "emergency") {
      setForm({ ...form, urgency: "routine" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      if (dispatchType === "priority") {
        // Priority — go through Stripe checkout
        const res = await fetch("/api/checkout/maintenance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Checkout failed");
        const { url } = await res.json();
        if (url) {
          window.location.href = url;
        } else {
          throw new Error("No checkout URL returned");
        }
      } else {
        // Standard — free, direct submission
        const res = await fetch("/api/maintenance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Submission failed");
        setStatus("success");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Something went wrong. Please call us directly at (361) 455-8606.");
    }
  };

  if (!SERVICES_OFFERED) return <ServicesRetired />;

  if (status === "success") {
    return (
      <main className="min-h-screen">
        <Navigation />
        <section className="pt-28 pb-20 hero-gradient relative">
          <div className="absolute bottom-0 left-0 right-0 coral-line" />
          <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
            <PortalIcon name="check" className="w-20 h-20 mx-auto mb-6 text-coral-400" />
            <h1 className="font-display text-4xl font-bold text-sand-50 mb-4">Request Received!</h1>
            <p className="text-lg text-navy-200 mb-4">
              We&apos;ve received your maintenance request and our local service team is reviewing the details.
            </p>
            <p className="text-navy-300">
              Someone will be in touch to schedule your service.
            </p>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <Navigation />

      {/* Header */}
      <section className="pt-28 pb-14 hero-gradient relative">
        <div className="absolute bottom-0 left-0 right-0 coral-line" />
        <div className="absolute inset-0 palm-pattern opacity-15" />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-2">
            <PortalIcon name="maintenance" className="w-12 h-12 text-coral-400 shrink-0" />
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-sand-50">
              Maintenance Request
            </h1>
          </div>
          <p className="text-lg text-navy-200 mt-2 font-light">
            Submit a request and we&apos;ll connect you with the most trusted maintenance team in Port Aransas.
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="py-14">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Dispatch Type Selection */}
            <div className="bg-white rounded-2xl border border-sand-200 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-navy-900">Choose Your Service</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                {/* Standard */}
                <label className={`relative flex flex-col gap-1 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  dispatchType === "standard"
                    ? "border-coral-400 bg-coral-50"
                    : "border-sand-200 hover:border-sand-300"
                }`}>
                  <input
                    type="radio"
                    name="dispatchType"
                    value="standard"
                    checked={dispatchType === "standard"}
                    onChange={() => handleDispatchChange("standard")}
                    className="sr-only"
                  />
                  <span className="font-semibold text-navy-900">Standard Request</span>
                  <span className="text-sm text-navy-500">We&apos;ll be in touch to schedule your service.</span>
                  <span className="text-lg font-bold text-coral-500 mt-1">Free</span>
                </label>

                {/* Priority */}
                <label className={`relative flex flex-col gap-1 p-4 rounded-xl border-2 transition-all ${
                  !priorityAvailable
                    ? "border-sand-200 bg-sand-50 opacity-60 cursor-not-allowed"
                    : dispatchType === "priority"
                    ? "border-coral-400 bg-coral-50 cursor-pointer"
                    : "border-sand-200 hover:border-sand-300 cursor-pointer"
                }`}>
                  <input
                    type="radio"
                    name="dispatchType"
                    value="priority"
                    checked={dispatchType === "priority"}
                    onChange={() => priorityAvailable && handleDispatchChange("priority")}
                    disabled={!priorityAvailable}
                    className="sr-only"
                  />
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-navy-900">Priority Dispatch</span>
                    <span className="text-xs bg-coral-500 text-white px-2 py-0.5 rounded-full font-medium">Fast</span>
                  </div>
                  <span className="text-sm text-navy-500">
                    {priorityAvailable
                      ? "We contact you within 4 hours. Guaranteed."
                      : "Available 7AM–8PM daily. Check back then."}
                  </span>
                  <span className="text-lg font-bold text-coral-500 mt-1">$20</span>
                </label>

              </div>

              {dispatchType === "priority" && priorityAvailable && (
                <div className="flex items-start gap-2 bg-coral-50 border border-coral-200 rounded-xl p-3 text-sm text-coral-700">
                  <PortalIcon name="urgent" className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>Your $20 dispatch fee guarantees our team contacts you within <strong>4 hours</strong>. Available 7AM–8PM daily.</span>
                </div>
              )}
            </div>

            {/* Contact Info */}
            <div className="bg-white rounded-2xl border border-sand-200 p-6 space-y-4">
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
                    className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                    placeholder="Jane Smith"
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
                    className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                    placeholder="(361) 555-0000"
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
                  className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                  placeholder="jane@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-700 mb-1">Preferred Follow-Up *</label>
                <select
                  name="contactPref"
                  value={form.contactPref}
                  onChange={handleChange}
                  className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                >
                  <option value="either">Either Text or Email</option>
                  <option value="sms">Text / SMS</option>
                  <option value="email">Email</option>
                </select>
              </div>
            </div>

            {/* Property Info */}
            <div className="bg-white rounded-2xl border border-sand-200 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-navy-900">Property & Service</h2>
              <div>
                <label className="block text-sm font-medium text-navy-700 mb-1">Property Address *</label>
                <input
                  type="text"
                  name="address"
                  required
                  value={form.address}
                  onChange={handleChange}
                  className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                  placeholder="123 Beach Ave, Port Aransas, TX"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-navy-700 mb-1">Service Type *</label>
                  <select
                    name="serviceType"
                    required
                    value={form.serviceType}
                    onChange={handleChange}
                    className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                  >
                    <option value="">Select a service...</option>
                    {SERVICE_TYPES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-navy-700 mb-1">Urgency *</label>
                  <select
                    name="urgency"
                    value={form.urgency}
                    onChange={handleUrgencyChange}
                    className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                  >
                    <option value="routine">Routine — within a week</option>
                    <option value="urgent">Urgent — within 48 hours</option>
                    <option value="emergency" disabled={!priorityAvailable}>
                      Emergency — within 4 hours{!priorityAvailable ? " (opens 7 AM)" : ""}
                    </option>
                  </select>

                  {/* Coupling callout — Emergency triggers Priority Dispatch during business hours */}
                  {form.urgency === "emergency" && priorityAvailable && (
                    <div className="mt-2 flex items-start gap-2 bg-coral-50 border border-coral-200 rounded-lg p-3 text-xs text-coral-700 leading-relaxed">
                      <PortalIcon name="urgent" className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <span>Emergency requests use <strong>Priority Dispatch</strong> — guaranteed within 4 hours (7 AM–8 PM). $20 dispatch fee.</span>
                    </div>
                  )}

                  {/* After-hours notice — Emergency requires Priority which closes at 8 PM */}
                  {!priorityAvailable && (
                    <p className="mt-2 text-xs text-navy-500 leading-relaxed">
                      Emergency requests open at 7 AM. For after-hours emergencies, call{" "}
                      <a href="tel:3614558606" className="text-coral-500 font-medium hover:text-coral-600">
                        (361) 455-8606
                      </a>{" "}
                      directly.
                    </p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-700 mb-1">Description *</label>
                <textarea
                  name="description"
                  required
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full border border-sand-300 rounded-lg px-3 py-2 text-navy-900 focus:outline-none focus:ring-2 focus:ring-coral-400"
                  placeholder="Describe the issue in as much detail as you can..."
                />
              </div>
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
                Text me confirmations and updates about this request{" "}
                <span className="text-navy-400/70">(optional)</span>. Msg &amp; data rates may apply. Reply STOP to opt out.
              </span>
            </label>

            <button
              type="submit"
              disabled={status === "loading"}
              className="w-full py-4 rounded-xl btn-coral text-lg font-medium tracking-wide disabled:opacity-60"
            >
              {status === "loading"
                ? dispatchType === "priority" ? "Redirecting to payment..." : "Submitting..."
                : dispatchType === "priority" ? "Pay $20 & Dispatch Now" : "Submit Maintenance Request"}
            </button>

            <p className="text-center text-xs text-navy-400/70 leading-relaxed">
              By submitting, you agree to our{" "}
              <Link href="/terms" className="underline hover:text-navy-600">Terms</Link> and{" "}
              <Link href="/privacy" className="underline hover:text-navy-600">Privacy Policy</Link>.
            </p>

            <p className="text-center text-sm text-navy-400">
              {dispatchType === "priority"
                ? "Secure payment via Stripe. $20 dispatch fee guarantees response within 4 hours (7AM–8PM)."
                : "Free request — our team will be in touch to schedule your service."}
            </p>

          </form>

          {/* Cross-link: cleaning isn't maintenance, route those over */}
          <div className="max-w-2xl mx-auto mt-10 px-4 sm:px-6">
            <div className="bg-sand-100 border border-sand-200 rounded-xl p-5 text-sm text-navy-700">
              <p className="text-[10px] tracking-widest uppercase text-coral-600 font-bold mb-1">
                Looking to book a cleaning?
              </p>
              <p className="font-light leading-relaxed">
                Maintenance handles repairs (plumbing, AC, electrical, locks).
                For turnover cleans, deep cleans, and move-out cleans, head to{" "}
                <Link
                  href="/housekeeping"
                  className="text-coral-600 underline decoration-coral-300 hover:decoration-coral-500 font-semibold"
                >
                  /housekeeping
                </Link>
                {" "}— $100/hr, one-hour minimum, book online in two minutes.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
