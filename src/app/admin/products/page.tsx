import Link from "next/link";

import { adminDb } from "@/lib/firebase-admin";
import { LinkButton } from "@/components/ui/Button";
import { formatMoney } from "@/lib/money";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const [productsSnap, sellersSnap, categoriesSnap] = await Promise.all([
    adminDb.collection("products").get(),
    adminDb.collection("sellers").get(),
    adminDb.collection("categories").get(),
  ]);
  const sellers = new Map(
    sellersSnap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return [d.id, String(data.storeName ?? "Seller")] as const;
    }),
  );
  const categories = new Map(
    categoriesSnap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return [d.id, String(data.name ?? "Category")] as const;
    }),
  );
  const products = productsSnap.docs
    .map((d) => {
      const data = d.data() as Record<string, unknown>;
      const sellerId = String(data.sellerId ?? "");
      const categoryId = String(data.categoryId ?? "");
      return {
        id: d.id,
        title: String(data.title ?? "Untitled"),
        priceCents: Number(data.priceCents ?? 0),
        stock: Number(data.stock ?? 0),
        isActive: Boolean(data.isActive),
        approvalStatus: String(data.approvalStatus ?? "PENDING"),
        sellerName: sellers.get(sellerId) ?? "Seller",
        categoryName: categories.get(categoryId) ?? "Category",
        createdAt: String(data.createdAt ?? ""),
      };
    })
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 200);

  const notice =
    typeof sp.updated === "string"
      ? "Product updated."
      : typeof sp.deleted === "string"
        ? "Product deleted."
        : "";

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <p className="text-sm text-zinc-600">Manage all products.</p>
        </div>
        <LinkButton href="/admin" variant="secondary">
          Dashboard
        </LinkButton>
      </div>

      {notice ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          {notice}
        </div>
      ) : null}

      <div className="grid gap-3">
        {products.map((p) => (
          <div key={p.id} className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-medium">
                <Link href={`/products/${p.id}`} className="hover:underline">
                  {p.title}
                </Link>
              </div>
              <div className="text-sm text-zinc-600">
                {formatMoney(p.priceCents)} • Stock {p.stock} •{" "}
                {p.approvalStatus}
              </div>
            </div>
            <div className="mt-1 text-sm text-zinc-700">
              Seller: <span className="font-medium">{p.sellerName}</span> •{" "}
              Category: <span className="font-medium">{p.categoryName}</span>
            </div>

            <div className="mt-3 flex flex-wrap items-end gap-2">
              <form action="/api/admin/products/toggle" method="post" className="flex items-end gap-2">
                <input type="hidden" name="id" value={p.id} />
                <label className="grid gap-1 text-sm">
                  <span className="text-zinc-700">Approval</span>
                  <select
                    name="approvalStatus"
                    defaultValue={p.approvalStatus}
                    className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </label>
                <button className="btn-primary px-5 py-2.5">
                  Update
                </button>
              </form>

              <form action="/api/admin/products/delete" method="post">
                <input type="hidden" name="id" value={p.id} />
                <button className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm hover:bg-zinc-50">
                  Delete
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

