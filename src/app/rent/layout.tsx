import type { Metadata } from "next";
import { RENTALS_OFFERED, RENTALS_RETIRED_MESSAGE } from "@/data/rentals-status";

export const metadata: Metadata = !RENTALS_OFFERED
  ? {
      title: "Rentals no longer offered - Port A Local",
      description: RENTALS_RETIRED_MESSAGE,
      robots: { index: false, follow: true },
    }
  : {
      title: "Golf Cart Rentals in Port Aransas, TX — Port A Local",
      description:
        "Reserve a golf cart for your Port Aransas trip through the local vendor marketplace. Pickup or delivery (your call), 5-day minimum, minimum $20/day off standard rates. Book in minutes.",
    };

export default function RentLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
