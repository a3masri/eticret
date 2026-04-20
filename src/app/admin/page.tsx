import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { LinkButton } from "@/components/ui/Button";
import { formatMoney } from "@/lib/money";

export default async function AdminDashboardHome() {
  const [users, sellers, products, orders] = await Promise.all([
    prisma.user.count(),
    prisma.seller.count(),
    prisma.product.count(),
    prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" }, take: 200 }),
  ]);

  const revenue = orders.reduce((sum, o) => sum + o.subtotalCents, 0);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Admin dashboard</h1>
          <p className="text-sm text-zinc-600">Basic marketplace management.</p>
        </div>
        <nav className="flex flex-wrap gap-2 text-sm">
          <Link href="/admin/users" className="rounded-xl bg-white px-3 py-2 hover:bg-zinc-50 shadow-sm ring-1 ring-inset ring-zinc-200">
            Users
          </Link>
          <Link href="/admin/sellers" className="rounded-xl bg-white px-3 py-2 hover:bg-zinc-50 shadow-sm ring-1 ring-inset ring-zinc-200">
            Sellers
          </Link>
          <Link href="/admin/products" className="rounded-xl bg-white px-3 py-2 hover:bg-zinc-50 shadow-sm ring-1 ring-inset ring-zinc-200">
            Products
          </Link>
          <Link href="/admin/categories" className="rounded-xl bg-white px-3 py-2 hover:bg-zinc-50 shadow-sm ring-1 ring-inset ring-zinc-200">
            Categories
          </Link>
          <Link href="/admin/orders" className="rounded-xl bg-white px-3 py-2 hover:bg-zinc-50 shadow-sm ring-1 ring-inset ring-zinc-200">
            Orders
          </Link>
        </nav>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-zinc-600">Users</div>
          <div className="mt-2 text-2xl font-semibold">{users}</div>
        </div>
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-zinc-600">Sellers</div>
          <div className="mt-2 text-2xl font-semibold">{sellers}</div>
        </div>
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-zinc-600">Products</div>
          <div className="mt-2 text-2xl font-semibold">{products}</div>
        </div>
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-zinc-600">Revenue (basic)</div>
          <div className="mt-2 text-2xl font-semibold">{formatMoney(revenue)}</div>
        </div>
      </div>

      <div className="rounded-3xl border border-zinc-200 bg-white p-5 text-sm text-zinc-700 shadow-sm">
        This admin area is intentionally minimal: manage sellers, categories, products, users, and view orders.
      </div>

      <div className="flex flex-wrap gap-2">
        <LinkButton href="/admin/sellers" variant="secondary">
          Approve / Block sellers
        </LinkButton>
        <LinkButton href="/admin/categories" variant="secondary">
          Manage categories
        </LinkButton>
      </div>
    </div>
  );
}

