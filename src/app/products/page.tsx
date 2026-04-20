import Link from "next/link";

import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { LinkButton } from "@/components/ui/Button";
import { getStorefrontProducts } from "@/lib/storefront-data";

function toInt(v: string | undefined) {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : undefined;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const category = typeof sp.category === "string" ? sp.category : "";
  const min = toInt(typeof sp.min === "string" ? sp.min : undefined);
  const max = toInt(typeof sp.max === "string" ? sp.max : undefined);

  const { categories, products } = await getStorefrontProducts({
    q,
    categorySlug: category || undefined,
    minTry: min,
    maxTry: max,
    limit: 60,
  });

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Products</h1>
          <p className="text-sm text-zinc-600">
            Search and filter by category and price.
          </p>
        </div>
        <div className="text-sm text-zinc-600">
          Showing <span className="font-medium text-zinc-900">{products.length}</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr] lg:items-start">
        <form className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm lg:sticky lg:top-24">
          <div className="font-semibold">Filters</div>
          <div className="mt-4 grid gap-3">
            <Input
              name="q"
              label="Search"
              defaultValue={q}
              placeholder="e.g. wireless"
            />
            <Select name="category" label="Category" defaultValue={category || ""}>
              <option value="">All</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-1">
              <Input
                name="min"
                label="Min price (TRY)"
                defaultValue={min?.toString() ?? ""}
                inputMode="numeric"
                placeholder="0"
              />
              <Input
                name="max"
                label="Max price (TRY)"
                defaultValue={max?.toString() ?? ""}
                inputMode="numeric"
                placeholder="9999"
              />
            </div>
            <button className="btn-primary w-full">
              Apply filters
            </button>
            <LinkButton href="/products" variant="secondary" className="w-full">
              Reset
            </LinkButton>
            <div className="text-xs text-zinc-500">
              Tip:{" "}
              <Link href="/products?q=wireless" className="underline">
                q=wireless
              </Link>{" "}
              or{" "}
              <Link href="/products?category=electronics" className="underline">
                category=electronics
              </Link>
              .
            </div>
          </div>
        </form>

        {products.length === 0 ? (
          <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-sm text-zinc-600 shadow-sm">
            No products found. Try adjusting your filters.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

