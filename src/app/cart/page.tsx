import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { CartLineItem } from "@/components/cart/CartLineItem";
import { LinkButton } from "@/components/ui/Button";

export default async function CartPage() {
  const session = await getSession();
  if (!session?.user?.id) {
    return (
      <div className="rounded-3xl border border-zinc-200 bg-white p-10 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Your cart</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Please log in to use the cart.
        </p>
        <div className="mt-4">
          <LinkButton href="/auth" variant="secondary">
            Login / Register
          </LinkButton>
        </div>
      </div>
    );
  }

  const cart = await prisma.cart.findUnique({
    where: { userId: session.user.id },
    include: {
      items: {
        orderBy: { createdAt: "desc" },
        include: {
          product: { select: { id: true, title: true, priceCents: true, stock: true } },
        },
      },
    },
  });

  const items = cart?.items ?? [];
  const subtotal = items.reduce((sum, i) => sum + i.product.priceCents * i.quantity, 0);

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Your cart</h1>
          <p className="text-sm text-zinc-600">
            Update quantities or remove items.
          </p>
        </div>
        <Link href="/products" className="text-sm hover:underline">
          Continue shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-sm text-zinc-600 shadow-sm">
          Your cart is empty.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="grid gap-3">
            {items.map((i) => (
              <CartLineItem
                key={i.id}
                item={{
                  id: i.id,
                  quantity: i.quantity,
                  product: i.product,
                }}
              />
            ))}
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <div className="text-sm font-semibold">Summary</div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-zinc-600">Subtotal</span>
              <span className="font-medium">{formatMoney(subtotal)}</span>
            </div>
            <div className="mt-4">
              <LinkButton href="/checkout" className="w-full">
                Checkout
              </LinkButton>
              <div className="mt-2 text-xs text-zinc-500">
                Shipping/taxes are omitted in this basic demo.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

