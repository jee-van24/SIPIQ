import type { Metadata } from "next";
import { ContactForm } from "./ContactForm";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Contact & grievances" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight">Contact &amp; grievances</h1>
      <p className="mt-4 text-muted">
        Questions, order help, returns or complaints: write to us here or at <a href={`mailto:${brand.email}`} className="underline">{brand.email}</a>.
      </p>
      <ContactForm />
    </div>
  );
}
