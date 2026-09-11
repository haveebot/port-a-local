import type { Metadata } from "next";
import { RENTALS_OFFERED, RENTALS_RETIRED_MESSAGE } from "@/data/rentals-status";

export const metadata: Metadata = !RENTALS_OFFERED
  ? {
      title: "Rentals no longer offered - Port A Local",
      description: RENTALS_RETIRED_MESSAGE,
      robots: { index: false, follow: true },
    }
  : {
      title: "Beach Rentals in Port Aransas, TX — Port A Local",
      description:
        "Book a beach cabana or chair & umbrella setup in Port Aransas, Texas. We deliver directly to your spot on the sand. Reserve through Port A Local.",
    };

export default function BeachLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
