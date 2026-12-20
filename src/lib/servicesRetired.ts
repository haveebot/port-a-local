import { NextResponse } from "next/server";
import { SERVICES_OFFERED, SERVICES_RETIRED_MESSAGE } from "@/data/services-status";

/** First line of every order, booking and sign-up route: a 410 while services are off, else null. */
export function servicesRetired(): NextResponse | null {
  if (SERVICES_OFFERED) return null;
  return NextResponse.json({ error: SERVICES_RETIRED_MESSAGE }, { status: 410 });
}
