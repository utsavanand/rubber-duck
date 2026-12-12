import { notFound } from "next/navigation";
import MockD from "../../MockD";
import MockLanding, { type Variant } from "../../MockLanding";

export const dynamicParams = false;
export function generateStaticParams() { return [{ variant: "a" }, { variant: "b" }, { variant: "c" }, { variant: "d" }]; }

export default async function Page({ params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  if (!["a", "b", "c", "d"].includes(variant)) notFound();
  if (variant === "d") return <MockD/>;
  return <MockLanding variant={variant as Variant}/>;
}
