import { prisma } from "@/lib/prisma";
import { LinkButton } from "@/components/ui/Button";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
    take: 200,
  });

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
          <p className="text-sm text-zinc-600">View all users (basic).</p>
        </div>
        <LinkButton href="/admin" variant="secondary">
          Dashboard
        </LinkButton>
      </div>

      <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
        <div className="grid grid-cols-4 gap-2 border-b border-zinc-200 bg-zinc-50 px-5 py-3 text-xs font-medium text-zinc-600">
          <div>Email</div>
          <div>Name</div>
          <div>Role</div>
          <div>Created</div>
        </div>
        {users.map((u) => (
          <div key={u.id} className="grid grid-cols-4 gap-2 px-5 py-3 text-sm border-b border-zinc-100">
            <div className="font-medium">{u.email}</div>
            <div className="text-zinc-700">{u.name ?? "-"}</div>
            <div className="text-zinc-700">{u.role}</div>
            <div className="text-zinc-600">{new Date(u.createdAt).toLocaleDateString("tr-TR")}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

