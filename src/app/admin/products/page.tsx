import { Suspense } from "react";
import { AdminForm } from "../AdminForm";
import { updateVariantAction } from "../actions";
import { requireAdmin } from "@/lib/auth/admin";
import { adminListVariants } from "@/lib/db";
import { variantLabel } from "@/lib/products";

const input = "w-24 rounded-md border border-border bg-bg px-2 py-1 text-sm";

async function Variants() {
  await requireAdmin();
  const variants = await adminListVariants();
  return (
    <ul className="mt-6 divide-y divide-border border-y border-border">
      {variants.map((v) => (
        <li key={v.id} className="flex flex-wrap items-center justify-between gap-4 py-3">
          <div className={v.stock <= 5 ? "text-red-600" : undefined}>
            <p className="font-medium">
              {v.title} <span className="text-muted">· {variantLabel(v.color, v.size)}</span>
            </p>
            <p className="text-xs text-muted">{v.id}</p>
          </div>
          <AdminForm action={updateVariantAction.bind(null, v.id)} submit="Save">
            <label className="text-xs text-muted">
              Price ₹<br />
              <input name="price" type="number" min={1} required defaultValue={v.price} className={input} />
            </label>
            <label className="text-xs text-muted">
              In stock<br />
              <input name="stock" type="number" min={0} required defaultValue={v.stock} className={input} />
            </label>
            <label className="flex items-center gap-1 pb-2 text-sm">
              <input name="active" type="checkbox" defaultChecked={v.active} /> On sale
            </label>
          </AdminForm>
        </li>
      ))}
    </ul>
  );
}

export default function AdminProductsPage() {
  return (
    <>
      <h1 className="mt-8 text-3xl font-bold tracking-tight">Products &amp; stock</h1>
      <p className="mt-2 text-sm text-muted">Stock goes down with each order and back up when an order is cancelled. Changes show in the shop straight away.</p>
      <Suspense fallback={<p className="mt-6 text-muted">Loading…</p>}>
        <Variants />
      </Suspense>
    </>
  );
}
