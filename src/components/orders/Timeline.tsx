import { STATUS_LABEL, TIMELINE, type Status } from "@/lib/orders";

/** Order progress for customers and the admin. COD orders skip "awaiting payment". */
export function Timeline({ status, payment }: { status: Status; payment: string }) {
  if (status === "cancelled") return <p className="rounded-full bg-red-600/10 px-3 py-1 text-sm text-red-600">Cancelled</p>;
  const steps = payment === "cod" ? TIMELINE.slice(1) : TIMELINE;
  const at = steps.indexOf(status);
  return (
    <ol className="flex flex-wrap gap-x-2 gap-y-1 text-sm" aria-label="Order progress">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className={i <= at ? "font-medium text-accent" : "text-muted"}>
          {i > 0 && <span className="mr-2 text-muted">→</span>}
          {STATUS_LABEL[s]}
        </li>
      ))}
    </ol>
  );
}
