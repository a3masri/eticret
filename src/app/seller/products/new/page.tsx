import { adminDb } from "@/lib/firebase-admin";
import { getSession } from "@/lib/session";
import { LinkButton } from "@/components/ui/Button";

export default async function SellerAddProductPage() {
  const session = await getSession();
  const firebaseUid = session?.user.firebaseUid;
  if (!firebaseUid) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-8">
        Seller profile not found.
      </div>
    );
  }

  const [sellerSnap, categoriesSnap] = await Promise.all([
    adminDb.collection("sellers").doc(firebaseUid).get(),
    adminDb.collection("categories").get(),
  ]);

  const seller = sellerSnap.exists
    ? (sellerSnap.data() as Record<string, unknown>)
    : null;
  const categories = categoriesSnap.docs
    .map((d) => {
      const data = d.data() as Record<string, unknown>;
      return { id: d.id, name: String(data.name ?? "Category") };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Add product</h1>
          <p className="text-sm text-zinc-600">
            Create a new product for your store.
          </p>
        </div>
        <LinkButton href="/seller/products" variant="secondary">
          Back
        </LinkButton>
      </div>

      {String(seller?.status ?? "PENDING") !== "APPROVED" ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Your seller status is <span className="font-medium">{String(seller?.status ?? "PENDING")}</span>.{" "}
          New products will be submitted for admin approval first.
        </div>
      ) : null}

      <form action="/api/seller/products/create" method="post" className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-4">
        <label className="grid gap-1 text-sm">
          <span className="text-zinc-700">Title</span>
          <input
            name="title"
            className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
            required
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-zinc-700">Category</span>
          <select
            name="categoryId"
            className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="grid gap-1 text-sm">
            <span className="text-zinc-700">Price (TRY)</span>
            <input
              name="priceTry"
              defaultValue="0"
              inputMode="decimal"
              className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
              required
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="text-zinc-700">Stock</span>
            <input
              name="stock"
              defaultValue="0"
              inputMode="numeric"
              className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
              required
            />
          </label>
        </div>
        <label className="grid gap-1 text-sm">
          <span className="text-zinc-700">Image URL (optional)</span>
          <input
            name="imageUrl"
            placeholder="https://..."
            className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-zinc-700">Description</span>
          <textarea
            name="description"
            className="min-h-32 rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
            required
          />
        </label>

        <button className="btn-primary">
          Create product
        </button>
      </form>
    </div>
  );
}

