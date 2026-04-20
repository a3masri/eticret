import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { LinkButton } from "@/components/ui/Button";

export default async function SellerProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  const userId = session!.user.id;
  const sp = await searchParams;

  const seller = await prisma.seller.findUnique({
    where: { userId },
  });

  if (!seller) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-8">
        Seller profile not found.
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Seller profile</h1>
          <p className="text-sm text-zinc-600">Manage your store settings.</p>
        </div>
        <LinkButton href="/seller" variant="secondary">
          Dashboard
        </LinkButton>
      </div>

      {typeof sp.saved === "string" ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          Saved.
        </div>
      ) : null}

      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
        <div className="text-sm text-zinc-600">
          Status: <span className="font-medium text-zinc-900">{seller.status}</span>
        </div>
        <form action="/api/seller/profile/update" method="post" className="mt-4 grid gap-3">
          <label className="grid gap-1 text-sm">
            <span className="text-zinc-700">Store name</span>
            <input
              name="storeName"
              defaultValue={seller.storeName}
              className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
              required
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="text-zinc-700">Description (optional)</span>
            <textarea
              name="description"
              defaultValue={seller.description ?? ""}
              className="min-h-28 rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
            />
          </label>
          <button className="btn-primary px-5 py-2.5">
            Save
          </button>
        </form>
      </div>
    </div>
  );
}

