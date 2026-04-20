import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatMoney } from "@/lib/money";

export default async function SellerDashboardHome() {
  const session = await getSession();
  const userId = session!.user.id;

  const seller = await prisma.seller.findUnique({
    where: { userId },
    include: { user: true },
  });

  if (!seller) {
    return (
      <div className="rounded-3xl border border-zinc-200 bg-white p-10 shadow-sm">
        <h1 className="text-3xl font-semibold tracking-tight">Seller dashboard</h1>
        <p className="mt-2 text-sm text-zinc-600">
          No seller profile found for this account.
        </p>
      </div>
    );
  }

  const [productCount, orderItems] = await Promise.all([
    prisma.product.count({ where: { sellerId: seller.id } }),
    prisma.orderItem.findMany({
      where: { sellerId: seller.id },
      include: { order: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const totalSales = orderItems.reduce(
    (sum, i) => sum + i.priceCents * i.quantity,
    0,
  );

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Seller dashboard</h1>
          <p className="text-sm text-zinc-600">
            Store: <span className="font-medium">{seller.storeName}</span>{" "}
            <span className="text-zinc-500">({seller.status})</span>
          </p>
        </div>
        <nav className="flex flex-wrap gap-2 text-sm">
          <Link href="/seller/products" className="rounded-xl bg-white px-3 py-2 hover:bg-zinc-50 shadow-sm ring-1 ring-inset ring-zinc-200">
            My products
          </Link>
          <Link href="/seller/orders" className="rounded-xl bg-white px-3 py-2 hover:bg-zinc-50 shadow-sm ring-1 ring-inset ring-zinc-200">
            Orders
          </Link>
          <Link href="/seller/profile" className="rounded-xl bg-white px-3 py-2 hover:bg-zinc-50 shadow-sm ring-1 ring-inset ring-zinc-200">
            Profile
          </Link>
        </nav>
      </div>

      {seller.status !== "APPROVED" ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 shadow-sm">
          Your seller account is <span className="font-medium">{seller.status}</span>.{" "}
          You can edit your profile, but product publishing may be limited until approved.
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-zinc-600">Products</div>
          <div className="mt-2 text-2xl font-semibold">{productCount}</div>
        </div>
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-zinc-600">Order items</div>
          <div className="mt-2 text-2xl font-semibold">{orderItems.length}</div>
        </div>
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-zinc-600">Sales (basic)</div>
          <div className="mt-2 text-2xl font-semibold">{formatMoney(totalSales)}</div>
        </div>
      </div>
    </div>
  );
}

