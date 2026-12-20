import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { SERVICES_RETIRED_MESSAGE } from "@/data/services-status";

/** Shown in place of the order, booking and sign-up pages while services are off. */
export default function ServicesRetired() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <section className="max-w-2xl mx-auto px-4 pt-32 pb-20 sm:pt-40 sm:pb-28 text-center">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 mb-4">
          This isn&apos;t available right now
        </h1>
        <p className="text-navy-500 leading-relaxed mb-8">
          {SERVICES_RETIRED_MESSAGE} You can still find local restaurants and service
          companies here and call them direct. Questions about something you already booked:
          text (361) 428-1706 or email hello@theportalocal.com.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/deliver" className="btn-coral inline-flex px-8 py-3 rounded-xl text-sm font-semibold">
            Where to eat
          </Link>
          <Link
            href="/services"
            className="inline-flex px-8 py-3 rounded-xl text-sm font-semibold bg-navy-900 text-sand-50 hover:bg-navy-800"
          >
            Local service companies
          </Link>
        </div>
      </section>
      <Footer />
    </main>
  );
}
