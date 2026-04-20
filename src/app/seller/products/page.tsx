import Link from "next/link";

import { adminDb } from "@/lib/firebase-admin";
import { getSession } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { LinkButton } from "@/components/ui/Button";

export default async function SellerProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  const firebaseUid = session?.user.firebaseUid;
  const sp = await searchParams;

  if (!firebaseUid) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-8">
        Seller profile not found.
      </div>
    );
  }

  const [sellerSnap, categoriesSnap, productsSnap] = await Promise.all([
    adminDb.collection("sellers").doc(firebaseUid).get(),
    adminDb.collection("categories").get(),
    adminDb.collection("products").where("sellerId", "==", firebaseUid).get(),
  ]);
  if (!sellerSnap.exists) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-8">
        Seller profile not found.
      </div>
    );
  }
  const seller = sellerSnap.data() as Record<string, unknown>;
  const categories = categoriesSnap.docs
    .map((d) => {
      const data = d.data() as Record<string, unknown>;
      return { id: d.id, name: String(data.name ?? "Category") };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  const products = productsSnap.docs
    .map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        title: String(data.title ?? "Untitled"),
        priceCents: Number(data.priceCents ?? 0),
        stock: Number(data.stock ?? 0),
        isActive: Boolean(data.isActive),
        categoryId: String(data.categoryId ?? ""),
        imageUrl: (data.imageUrl as string | null) ?? null,
        description: String(data.description ?? ""),
        approvalStatus: String(data.approvalStatus ?? "PENDING"),
        createdAt: String(data.createdAt ?? ""),
      };
    })
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const notice =
    typeof sp.created === "string"
      ? "Product created."
      : typeof sp.updated === "string"
        ? "Product updated."
        : typeof sp.deleted === "string"
          ? "Product deleted."
          : "";

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">My products</h1>
          <p className="text-sm text-zinc-600">
            Add, edit, or delete your products.
          </p>
        </div>
        <div className="flex gap-2">
          <LinkButton href="/seller" variant="secondary">
            Dashboard
          </LinkButton>
          <LinkButton href="/seller/products/new">Add product</LinkButton>
        </div>
      </div>

      {notice ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          {notice}
        </div>
      ) : null}

      {products.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-600">
          No products yet.{" "}
          <Link href="/seller/products/new" className="underline">
            Add your first product
          </Link>
          .
        </div>
      ) : (
        <div className="grid gap-3">
          {products.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-zinc-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-medium">{p.title}</div>
                <div className="text-sm text-zinc-600">
                  {formatMoney(p.priceCents)} • Stock {p.stock} •{" "}
                  {p.approvalStatus}
                </div>
              </div>

              <form action="/api/seller/products/update" method="post" className="mt-4 grid gap-3 md:grid-cols-6">
                <input type="hidden" name="id" value={p.id} />
                <label className="md:col-span-2 grid gap-1 text-sm">
                  <span className="text-zinc-700">Title</span>
                  <input
                    name="title"
                    defaultValue={p.title}
                    className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
                    required
                  />
                </label>
                <label className="md:col-span-2 grid gap-1 text-sm">
                  <span className="text-zinc-700">Category</span>
                  <select
                    name="categoryId"
                    defaultValue={p.categoryId}
                    className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 text-sm">
                  <span className="text-zinc-700">Price (TRY)</span>
                  <input
                    name="priceTry"
                    defaultValue={(p.priceCents / 100).toFixed(2)}
                    inputMode="decimal"
                    className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
                    required
                  />
                </label>
                <label className="grid gap-1 text-sm">
                  <span className="text-zinc-700">Stock</span>
                  <input
                    name="stock"
                    defaultValue={p.stock}
                    inputMode="numeric"
                    className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
                    required
                  />
                </label>

                <label className="md:col-span-4 grid gap-1 text-sm">
                  <span className="text-zinc-700">Image URL (optional)</span>
                  <input
                    name="imageUrl"
                    defaultValue={p.imageUrl ?? ""}
                    className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
                  />
                </label>
                <div className="md:col-span-2 grid gap-1 text-sm">
                  <span className="text-zinc-700">Approval</span>
                  <div className="rounded-lg border border-zinc-200 px-3 py-2">
                    {p.approvalStatus}
                  </div>
                </div>

                <label className="md:col-span-6 grid gap-1 text-sm">
                  <span className="text-zinc-700">Description</span>
                  <textarea
                    name="description"
                    defaultValue={p.description}
                    className="min-h-24 rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
                    required
                  />
                </label>

                <div className="md:col-span-6 flex flex-wrap items-center gap-2">
                  <button className="btn-primary px-5 py-2.5">
                    Save
                  </button>
                  <div className="text-xs text-amber-700">
                    Editing re-submits this product for admin approval.
                  </div>
                </div>
              </form>

              <form action="/api/seller/products/delete" method="post" className="mt-2">
                <input type="hidden" name="id" value={p.id} />
                <button className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm hover:bg-zinc-50">
                  Delete product
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

