import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/admin";
import { adminListOrders } from "@/lib/db";
import { expireUnpaid } from "@/lib/expire";
import { STATUS_LABEL, STATUSES, type Status } from "@/lib/orders";
import { formatPrice } from "@/lib/products";

const when = (d: string | Date) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

async function Orders({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  await requireAdmin();
  const s = (await searchParams).status;
  const status = STATUSES.includes(s as Status) ? (s as Status) : null;
  await expireUnpaid();
  const orders = await adminListOrders(status);
  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        {[null, ...STATUSES].map((st) => (
          <Link key={st ?? "all"} href={st ? `/admin?status=${st}` : "/admin"} className={`rounded-full border px-3 py-1 ${st === status ? "border-accent text-accent" : "border-border"}`}>
            {st ? STATUS_LABEL[st] : "All"}
          </Link>
        ))}
      </div>
      {orders.length ? (
        <table className="mt-6 w-full text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-2">Order</th>
              <th>Placed</th>
              <th>Customer</th>
              <th>Payment</th>
              <th>Status</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border border-y border-border">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="py-3">
                  <Link href={`/admin/orders/${o.id}`} className="font-medium text-accent underline">
                    {o.id}
                  </Link>
                </td>
                <td>{when(o.created_at)}</td>
                <td>
                  {o.name} · {o.pin}
                </td>
                <td>{o.payment === "cod" ? "COD" : o.upi_ref ? `UPI · ref ${o.upi_ref}` : "UPI · not reported"}</td>
                <td>{STATUS_LABEL[o.status] ?? o.status}</td>
                <td className="text-right font-medium">{formatPrice(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="mt-6 text-muted">No orders here yet.</p>
      )}
    </>
  );
}

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin">) {
  return (
    <>
      <h1 className="mt-8 text-3xl font-bold tracking-tight">Orders</h1>
      <Suspense fallback={<p className="mt-6 text-muted">Loading…</p>}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  );
}
