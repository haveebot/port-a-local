import type { Metadata } from "next";
import { SERVICES_OFFERED, SERVICES_RETIRED_METADATA } from "@/data/services-status";

export const metadata: Metadata = !SERVICES_OFFERED
  ? SERVICES_RETIRED_METADATA
  : {
      title: "Maintenance Services in Port Aransas, TX — Port A Local",
      description:
        "Submit a maintenance request in Port Aransas, Texas. Handyman, plumbing, electrical, HVAC, landscaping and more — connected to Port A's most trusted local crew.",
    };

export default function MaintenanceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
