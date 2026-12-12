import type { Metadata } from "next";
import PricingMock from "./PricingMock";

export const metadata: Metadata = { title: "Pricing — DuckTeams", alternates: { canonical: "/pricing" } };

export default function Page() {
  return <PricingMock/>;
}
