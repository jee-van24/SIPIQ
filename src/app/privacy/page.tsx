import type { Metadata } from "next";
import { Policy } from "@/components/Policy";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return <Policy kind="privacyPolicy" fallbackTitle="Privacy policy" />;
}
