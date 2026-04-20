import { prisma } from "@/lib/prisma";
import { LinkButton } from "@/components/ui/Button";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  const notice =
    typeof sp.created === "string"
      ? "Category created."
      : typeof sp.deleted === "string"
        ? "Category deleted."
        : "";

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Categories</h1>
          <p className="text-sm text-zinc-600">Create and delete categories.</p>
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

      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
        <div className="font-medium">Add category</div>
        <form action="/api/admin/categories/create" method="post" className="mt-3 grid gap-3 md:grid-cols-3 md:items-end">
          <label className="grid gap-1 text-sm">
            <span className="text-zinc-700">Name</span>
            <input name="name" className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10" required />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="text-zinc-700">Slug</span>
            <input name="slug" placeholder="e.g. sports" className="rounded-lg border border-zinc-200 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10" required />
          </label>
          <button className="btn-primary px-5 py-2.5">
            Create
          </button>
        </form>
        <div className="mt-2 text-xs text-zinc-500">Slug must be lowercase and URL-friendly (a-z, 0-9, dash).</div>
      </div>

      <div className="grid gap-2">
        {categories.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-white p-4">
            <div>
              <div className="font-medium">{c.name}</div>
              <div className="text-sm text-zinc-600">{c.slug}</div>
            </div>
            <form action="/api/admin/categories/delete" method="post">
              <input type="hidden" name="id" value={c.id} />
              <button className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm hover:bg-zinc-50">
                Delete
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}

