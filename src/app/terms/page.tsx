import type { Metadata } from "next";
import { Policy } from "@/components/Policy";

export const metadata: Metadata = { title: "Terms of service" };

export default function Page() {
  return <Policy kind="termsOfService" fallbackTitle="Terms of service" />;
}
