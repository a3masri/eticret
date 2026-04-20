import Link from "next/link";

import { ProductCard } from "@/components/ProductCard";
import { LinkButton } from "@/components/ui/Button";
import { getStorefrontProducts } from "@/lib/storefront-data";

export default async function Home() {
  const { categories, products } = await getStorefrontProducts({ limit: 6 });
  const featured = products;

  return (
    <div className="grid gap-12">
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-zinc-50 via-white to-zinc-100" />
        <div className="relative grid gap-10 p-8 md:grid-cols-2 md:items-center md:p-10">
          <div className="grid gap-5">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-medium text-zinc-700 shadow-sm ring-1 ring-inset ring-zinc-200">
              Multi-vendor marketplace demo
            </div>
            <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
              A premium shopping UI, fast and clean.
            </h1>
            <p className="max-w-prose text-zinc-600">
              Buyers can browse and order. Sellers manage products and orders.
              Admins run the marketplace — all with role-based access.
            </p>
            <div className="flex flex-wrap gap-2">
              <LinkButton href="/products">Shop now</LinkButton>
              <LinkButton href="/auth" variant="secondary">
                Login / Register
              </LinkButton>
            </div>

            <div className="grid gap-2 text-sm text-zinc-600">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-900" />
                Responsive, modern layout
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-900" />
                Basic security + role gating
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-900" />
                Simple, readable code
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="text-sm font-semibold">Why shoppers like it</div>
            <div className="mt-4 grid gap-3 text-sm">
              <div className="rounded-2xl bg-zinc-50 px-4 py-3 ring-1 ring-inset ring-zinc-200">
                <div className="font-medium">Fast discovery</div>
                <div className="mt-1 text-zinc-600">
                  Search + category and price filters keep shopping quick.
                </div>
              </div>
              <div className="rounded-2xl bg-zinc-50 px-4 py-3 ring-1 ring-inset ring-zinc-200">
                <div className="font-medium">Trusted checkout</div>
                <div className="mt-1 text-zinc-600">
                  Clean cart flow, clear totals, and easy address entry.
                </div>
              </div>
              <div className="rounded-2xl bg-zinc-50 px-4 py-3 ring-1 ring-inset ring-zinc-200">
                <div className="font-medium">Multi-vendor ready</div>
                <div className="mt-1 text-zinc-600">
                  Seller and admin dashboards are built in from day one.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Shop by category</h2>
            <p className="text-sm text-zinc-600">Browse by category.</p>
          </div>
          <Link href="/products" className="text-sm hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.slug}`}
              className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">New arrivals</h2>
            <p className="text-sm text-zinc-600">Freshly added items.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
