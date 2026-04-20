import { prisma } from "@/lib/prisma";
import { LinkButton } from "@/components/ui/Button";

export default async function AdminSellersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const sellers = await prisma.seller.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: true, products: true },
    take: 200,
  });

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Sellers</h1>
          <p className="text-sm text-zinc-600">Approve or block sellers.</p>
        </div>
        <LinkButton href="/admin" variant="secondary">
          Dashboard
        </LinkButton>
      </div>

      {typeof sp.updated === "string" ? (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 shadow-sm">
          Seller updated.
        </div>
      ) : null}

      <div className="grid gap-3">
        {sellers.map((s) => (
          <div key={s.id} className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold">{s.storeName}</div>
              <div className="text-sm text-zinc-600">{s.status}</div>
            </div>
            <div className="mt-1 text-sm text-zinc-700">
              Owner: <span className="font-medium">{s.user.email}</span> • Products:{" "}
              <span className="font-medium">{s.products.length}</span>
            </div>
            <form action="/api/admin/sellers/status" method="post" className="mt-3 flex flex-wrap items-end gap-2">
              <input type="hidden" name="sellerId" value={s.id} />
              <label className="grid gap-1 text-sm">
                <span className="text-zinc-700">Status</span>
                <select
                  name="status"
                  defaultValue={s.status}
                  className="rounded-xl border border-zinc-200 bg-white px-3 py-2 outline-none shadow-sm"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="BLOCKED">BLOCKED</option>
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

