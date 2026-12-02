import { getPolicy, type PolicyKind } from "@/lib/shopify";

// Policy text lives in Shopify (Settings → Policies), so the site and checkout always show the same words.
export async function Policy({ kind, fallbackTitle }: { kind: PolicyKind; fallbackTitle: string }) {
  const policy = await getPolicy(kind);
  return (
    <article className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl font-bold tracking-tight">{policy?.title ?? fallbackTitle}</h1>
      {policy ? (
        // Written by the store admin in Shopify, not by visitors.
        <div className="policy mt-8 space-y-4 text-muted" dangerouslySetInnerHTML={{ __html: policy.body }} />
      ) : (
        <p className="mt-8 text-muted">This policy is being finalised. Please check back soon.</p>
      )}
    </article>
  );
}
