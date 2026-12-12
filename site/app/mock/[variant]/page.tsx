import { notFound } from "next/navigation";
import MockLanding, { type Variant } from "../../MockLanding";

export const dynamicParams = false;
export function generateStaticParams() { return [{ variant: "a" }, { variant: "b" }, { variant: "c" }]; }

export default async function Page({ params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  if (!["a", "b", "c"].includes(variant)) notFound();
  return <MockLanding variant={variant as Variant}/>;
}
