import type { Metadata } from "next";
import { Policy } from "@/components/Policy";

export const metadata: Metadata = { title: "Shipping policy" };

export default function Page() {
  return <Policy kind="shippingPolicy" fallbackTitle="Shipping policy" />;
}
