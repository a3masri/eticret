import Link from "next/link";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { LinkButton } from "@/components/ui/Button";

export default async function ProfilePage() {
  const session = await getSession();
  if (!session?.user?.id) redirect("/auth");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }, seller: true },
  });

  if (!user) redirect("/auth");

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">My account</h1>
          <p className="text-sm text-zinc-600">Profile, addresses, and orders.</p>
        </div>
        <div className="flex gap-2">
          <LinkButton href="/account/orders" variant="secondary">
            Order history
          </LinkButton>
          <SignOutButton />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold">Profile</div>
          <div className="mt-3 grid gap-2 text-sm">
            <div>
              <span className="text-zinc-600">Name:</span>{" "}
              <span className="font-medium">{user.name ?? "-"}</span>
            </div>
            <div>
              <span className="text-zinc-600">Email:</span>{" "}
              <span className="font-medium">{user.email}</span>
            </div>
            <div>
              <span className="text-zinc-600">Role:</span>{" "}
              <span className="font-medium">{user.role}</span>
            </div>
            {user.role === "SELLER" && user.seller ? (
              <div>
                <span className="text-zinc-600">Store:</span>{" "}
                <span className="font-medium">{user.seller.storeName}</span>{" "}
                <span className="text-zinc-500">({user.seller.status})</span>
              </div>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            {user.role === "SELLER" ? (
              <Link href="/seller" className="underline underline-offset-4">
                Go to Seller dashboard
              </Link>
            ) : null}
            {user.role === "ADMIN" ? (
              <Link href="/admin" className="underline underline-offset-4">
                Go to Admin dashboard
              </Link>
            ) : null}
          </div>
        </section>

        <section className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold">Addresses</div>
          <div className="mt-3 grid gap-3">
            {user.addresses.length === 0 ? (
              <div className="text-sm text-zinc-600">No saved addresses.</div>
            ) : (
              user.addresses.map((a) => (
                <div key={a.id} className="rounded-2xl border border-zinc-200 p-4 text-sm">
                  <div className="font-medium">
                    {a.fullName}{" "}
                    {a.isDefault ? (
                      <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                        Default
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1 text-zinc-600">
                    {a.line1}
                    {a.line2 ? `, ${a.line2}` : ""}, {a.city} {a.postalCode}
                  </div>
                  <div className="text-zinc-600">Phone: {a.phone}</div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

