import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { RENTALS_RETIRED_MESSAGE } from "@/data/rentals-status";

/** Shown in place of the /beach and /rent booking forms while rentals are retired. */
export default function RentalsRetired() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <section className="max-w-2xl mx-auto px-4 py-20 sm:py-28 text-center">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 mb-4">
          Rentals are no longer booked through Port A Local
        </h1>
        <p className="text-navy-500 leading-relaxed mb-8">
          {RENTALS_RETIRED_MESSAGE} If you have a booking on file with us, text (361) 428-1706
          or email hello@theportalocal.com and we will take care of you.
        </p>
        <Link href="/" className="btn-coral inline-flex px-8 py-3 rounded-xl text-sm font-semibold">
          Back to Port A Local
        </Link>
      </section>
      <Footer />
    </main>
  );
}
