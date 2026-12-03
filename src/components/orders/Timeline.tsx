import { STATUS_LABEL, TIMELINE, type Status } from "@/lib/orders";

/** Order progress for customers and the admin: dots joined by a bar that fills up to the current step. COD orders skip "awaiting payment". */
export function Timeline({ status, payment }: { status: Status; payment: string }) {
  if (status === "cancelled") return <p className="rounded-full bg-red-600/10 px-4 py-1.5 text-sm font-medium text-red-600">Cancelled</p>;
  const steps = payment === "cod" ? TIMELINE.slice(1) : TIMELINE;
  const at = steps.indexOf(status);
  return (
    <ol className="flex w-full max-w-xl" aria-label="Order progress">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className="relative flex flex-1 flex-col items-center gap-2 text-center text-xs">
          {i > 0 && (
            <span aria-hidden className="absolute top-[7px] right-1/2 h-0.5 w-full bg-border">
              <span className={`block h-full bg-accent transition-[width] duration-700 ${i <= at ? "w-full" : "w-0"}`} />
            </span>
          )}
          <span aria-hidden className={`relative z-10 size-4 rounded-full border-2 ${i <= at ? "border-accent bg-accent" : "border-border bg-bg"} ${i === at ? "ring-4 ring-accent/20" : ""}`} />
          <span className={i <= at ? "font-medium text-fg" : "text-muted"}>{STATUS_LABEL[s]}</span>
        </li>
      ))}
    </ol>
  );
}
