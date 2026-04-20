import Link from "next/link";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { LinkButton } from "@/components/ui/Button";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session?.user?.id) redirect("/auth");

  const sp = await searchParams;
  const placed = typeof sp.placed === "string" ? sp.placed : "";

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
    take: 50,
  });

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Order history</h1>
          <p className="text-sm text-zinc-600">Your recent orders.</p>
        </div>
        <LinkButton href="/account/profile" variant="secondary">
          Back to profile
        </LinkButton>
      </div>

      {placed ? (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 shadow-sm">
          Order placed successfully. Order ID: <span className="font-medium">{placed}</span>
        </div>
      ) : null}

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-sm text-zinc-600 shadow-sm">
          You have no orders yet.
          <div className="mt-3">
            <Link href="/products" className="underline underline-offset-4">
              Browse products
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {orders.map((o) => (
            <div key={o.id} className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-semibold">Order {o.id}</div>
                <div className="text-sm text-zinc-600">
                  {new Date(o.createdAt).toLocaleString("tr-TR")} • {o.status}
                </div>
              </div>
              <div className="mt-2 text-sm text-zinc-700">
                Items: {o.items.reduce((sum, i) => sum + i.quantity, 0)} • Total:{" "}
                <span className="font-semibold">{formatMoney(o.subtotalCents)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

