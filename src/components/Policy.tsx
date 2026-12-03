import { Page } from "./Page";
import { policies, type PolicyKind } from "@/content/policies";

// Policy text lives in src/content/policies.ts.
export function Policy({ kind }: { kind: PolicyKind }) {
  const policy = policies[kind];
  return (
    <Page eyebrow="The fine print" title={policy.title} width="max-w-3xl">
      {/* Our own text from the repo, never visitor input. */}
      <article className="policy rise card mt-12 space-y-4 p-6 text-muted md:p-10" style={{ "--i": 2 } as React.CSSProperties} dangerouslySetInnerHTML={{ __html: policy.body }} />
    </Page>
  );
}
