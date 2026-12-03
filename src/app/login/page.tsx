import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { Page } from "@/components/Page";

export const metadata: Metadata = { title: "Log in" };

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const next = (await searchParams).next;
  return <LoginForm next={typeof next === "string" ? next : "/"} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Page title="Welcome back." intro="Log in, or create an account in seconds." width="max-w-md" center>
      <div className="rise mt-10 text-left" style={{ "--i": 2 } as React.CSSProperties}>
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </Page>
  );
}
