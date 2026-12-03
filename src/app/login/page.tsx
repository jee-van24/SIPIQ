import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { Page } from "@/components/Page";

export const metadata: Metadata = { title: "Log in" };

const perks = [
  ["📦", "Track every order", "From packed to your door, with live courier links."],
  ["⚡", "Faster checkout", "Your name and email filled in next time."],
  ["🎁", "Offers, applied for you", "Any running offer comes off at checkout."],
];

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const next = (await searchParams).next;
  return <LoginForm next={typeof next === "string" ? next : "/"} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Page eyebrow="Your account" title="Welcome to SIPIQ." intro="Log in, or create an account in seconds to place orders and follow them home.">
      <div className="mt-12 grid items-start gap-12 md:grid-cols-2">
        <div className="rise order-2 md:order-1" style={{ "--i": 3 } as React.CSSProperties}>
          <Suspense>
            <Form searchParams={searchParams} />
          </Suspense>
        </div>
        <ul className="order-1 space-y-7 md:order-2 md:pt-4">
          {perks.map(([icon, title, body], n) => (
            <li key={title} className="rise flex gap-4" style={{ "--i": n + 2 } as React.CSSProperties}>
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface text-2xl">{icon}</span>
              <span>
                <span className="block font-display text-xl font-semibold">{title}</span>
                <span className="text-muted">{body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}
