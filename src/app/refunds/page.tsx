import type { Metadata } from "next";
import { Policy } from "@/components/Policy";

export const metadata: Metadata = { title: "Refund policy" };

export default function Page() {
  return <Policy kind="refundPolicy" fallbackTitle="Refund policy" />;
}
