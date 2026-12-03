import type { Metadata } from "next";
import { ContactForm } from "./ContactForm";
import { Page } from "@/components/Page";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Contact & grievances" };

export default function ContactPage() {
  return (
    <Page
      eyebrow="We're listening"
      title="Contact & grievances"
      width="max-w-3xl"
      intro={
        <>
          Questions, order help, returns or complaints: write to us here or at <a href={`mailto:${brand.email}`} className="text-accent underline">{brand.email}</a>.
        </>
      }
    >
      <div className="rise mt-12" style={{ "--i": 2 } as React.CSSProperties}>
        <ContactForm />
      </div>
    </Page>
  );
}
