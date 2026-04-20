import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { LinkButton } from "@/components/ui/Button";

export default async function CheckoutPage() {
  const session = await getSession();
  if (!session?.user?.id) redirect("/auth");

  const [cart, addresses] = await Promise.all([
    prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: {
        items: {
          include: { product: { select: { id: true, title: true, priceCents: true, stock: true, sellerId: true } } },
        },
      },
    }),
    prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const items = cart?.items ?? [];
  const subtotal = items.reduce((sum, i) => sum + i.product.priceCents * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-zinc-200 bg-white p-10 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Your cart is empty.
        </p>
        <div className="mt-4">
          <LinkButton href="/products" variant="secondary">
            Browse products
          </LinkButton>
        </div>
      </div>
    );
  }

  const defaultAddress = addresses[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_420px] lg:items-start">
      <div className="grid gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>
          <p className="text-sm text-zinc-600">
            Simple checkout form (basic demo).
          </p>
        </div>

        <form
          action="/api/checkout"
          method="post"
          className="grid gap-4 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm"
        >
          <div className="grid gap-3 md:grid-cols-2">
            <Input
              name="fullName"
              label="Full name"
              defaultValue={defaultAddress?.fullName ?? session.user.name ?? ""}
              required
            />
            <Input
              name="phone"
              label="Phone"
              defaultValue={defaultAddress?.phone ?? ""}
              required
            />
          </div>
          <Input name="line1" label="Address line 1" defaultValue={defaultAddress?.line1 ?? ""} required />
          <Input name="line2" label="Address line 2 (optional)" defaultValue={defaultAddress?.line2 ?? ""} />
          <div className="grid gap-3 md:grid-cols-3">
            <Input name="city" label="City" defaultValue={defaultAddress?.city ?? ""} required />
            <Input name="state" label="State (optional)" defaultValue={defaultAddress?.state ?? ""} />
            <Input name="postalCode" label="Postal code" defaultValue={defaultAddress?.postalCode ?? ""} required />
          </div>

          <Select name="paymentMethod" label="Payment method" defaultValue="COD">
            <option value="COD">Cash on delivery</option>
            <option value="CARD">Card (demo)</option>
          </Select>

          <button className="btn-primary">
            Place order
          </button>
        </form>
      </div>

      <aside className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
        <div className="text-sm font-semibold">Order summary</div>
        <div className="mt-3 grid gap-2 text-sm">
          {items.map((i) => (
            <div key={i.id} className="flex items-start justify-between gap-4">
              <div className="text-zinc-700">
                {i.product.title}{" "}
                <span className="text-zinc-500">× {i.quantity}</span>
              </div>
              <div className="font-medium">
                {formatMoney(i.product.priceCents * i.quantity)}
              </div>
            </div>
          ))}
          <div className="mt-2 flex items-center justify-between border-t border-zinc-200 pt-4">
            <span className="text-zinc-600">Subtotal</span>
            <span className="text-base font-semibold">{formatMoney(subtotal)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}

