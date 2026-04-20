import { prisma } from "@/lib/prisma";
import { LinkButton } from "@/components/ui/Button";
import { formatMoney } from "@/lib/money";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: true, items: true },
    take: 200,
  });

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Orders</h1>
          <p className="text-sm text-zinc-600">View and update order status.</p>
        </div>
        <LinkButton href="/admin" variant="secondary">
          Dashboard
        </LinkButton>
      </div>

      {typeof sp.updated === "string" ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          Order updated.
        </div>
      ) : null}

      <div className="grid gap-3">
        {orders.map((o) => (
          <div key={o.id} className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-medium">Order {o.id}</div>
              <div className="text-sm text-zinc-600">
                {new Date(o.createdAt).toLocaleString("tr-TR")}
              </div>
            </div>
            <div className="mt-1 text-sm text-zinc-700">
              Buyer: <span className="font-medium">{o.user.email}</span> • Items:{" "}
              <span className="font-medium">
                {o.items.reduce((sum, i) => sum + i.quantity, 0)}
              </span>{" "}
              • Total: <span className="font-medium">{formatMoney(o.subtotalCents)}</span>
            </div>

            <form action="/api/admin/orders/status" method="post" className="mt-3 flex flex-wrap items-end gap-2">
              <input type="hidden" name="orderId" value={o.id} />
              <label className="grid gap-1 text-sm">
                <span className="text-zinc-700">Status</span>
                <select
                  name="status"
                  defaultValue={o.status}
                  className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
                >
                  <option value="PLACED">PLACED</option>
                  <option value="PAID">PAID</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </label>
              <button className="btn-primary px-5 py-2.5">
                Save
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}

