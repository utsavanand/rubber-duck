import type { Metadata } from "next";
import Pricing from "./Pricing";

export const metadata: Metadata = { title: "Pricing — DuckTeams", alternates: { canonical: "/pricing" } };

export default function Page() {
  return <Pricing/>;
}
