import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { LinkButton } from "@/components/ui/Button";

export default async function SellerOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  const userId = session!.user.id;
  const sp = await searchParams;

  const seller = await prisma.seller.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!seller) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-8">
        Seller profile not found.
      </div>
    );
  }

  const orderItems = await prisma.orderItem.findMany({
    where: { sellerId: seller.id },
    orderBy: { createdAt: "desc" },
    include: {
      order: { include: { user: true } },
      product: { select: { id: true } },
    },
    take: 100,
  });

  const grouped = new Map<
    string,
    { orderId: string; status: string; createdAt: Date; buyerEmail: string; totalCents: number; items: typeof orderItems }
  >();

  for (const i of orderItems) {
    const key = i.orderId;
    const g =
      grouped.get(key) ??
      {
        orderId: i.orderId,
        status: i.order.status,
        createdAt: i.order.createdAt,
        buyerEmail: i.order.user.email,
        totalCents: 0,
        items: [],
      };
    g.items.push(i);
    g.totalCents += i.priceCents * i.quantity;
    grouped.set(key, g);
  }

  const orders = Array.from(grouped.values()).sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Orders</h1>
          <p className="text-sm text-zinc-600">Orders containing your products.</p>
        </div>
        <div className="flex gap-2">
          <LinkButton href="/seller" variant="secondary">
            Dashboard
          </LinkButton>
        </div>
      </div>

      {typeof sp.updated === "string" ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          Order status updated.
        </div>
      ) : null}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-600">
          No orders yet.
        </div>
      ) : (
        <div className="grid gap-3">
          {orders.map((o) => (
            <div key={o.orderId} className="rounded-2xl border border-zinc-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-medium">Order {o.orderId}</div>
                <div className="text-sm text-zinc-600">
                  {new Date(o.createdAt).toLocaleString("tr-TR")} • {o.status}
                </div>
              </div>
              <div className="mt-2 text-sm text-zinc-700">
                Buyer: <span className="font-medium">{o.buyerEmail}</span> •{" "}
                Seller revenue (basic): <span className="font-medium">{formatMoney(o.totalCents)}</span>
              </div>

              <div className="mt-3 grid gap-2">
                {o.items.map((i) => (
                  <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 p-3 text-sm">
                    <div>
                      <Link href={`/products/${i.productId}`} className="font-medium hover:underline">
                        {i.titleSnapshot}
                      </Link>{" "}
                      <span className="text-zinc-500">× {i.quantity}</span>
                    </div>
                    <div className="font-medium">{formatMoney(i.priceCents * i.quantity)}</div>
                  </div>
                ))}
              </div>

              <form action="/api/seller/orders/status" method="post" className="mt-4 flex flex-wrap items-end gap-2">
                <input type="hidden" name="orderId" value={o.orderId} />
                <label className="grid gap-1 text-sm">
                  <span className="text-zinc-700">Update status</span>
                  <select name="status" className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10">
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </label>
                <button className="btn-primary px-5 py-2.5">
                  Save
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

