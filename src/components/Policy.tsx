import { policies, type PolicyKind } from "@/content/policies";

// Policy text lives in src/content/policies.ts.
export function Policy({ kind }: { kind: PolicyKind }) {
  const policy = policies[kind];
  return (
    <article className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl font-bold tracking-tight">{policy.title}</h1>
      {/* Our own text from the repo, never visitor input. */}
      <div className="policy mt-8 space-y-4 text-muted" dangerouslySetInnerHTML={{ __html: policy.body }} />
    </article>
  );
}
