"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/Button";
import { formatMoney } from "@/lib/money";

export function CartLineItem({
  item,
}: {
  item: {
    id: string;
    quantity: number;
    product: {
      id: string;
      title: string;
      priceCents: number;
      stock: number;
    };
  };
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_auto] md:items-center">
      <div className="grid gap-1">
        <Link
          href={`/products/${item.product.id}`}
          className="text-[15px] font-semibold hover:underline"
        >
          {item.product.title}
        </Link>
        <div className="text-sm text-zinc-600">
          {formatMoney(item.product.priceCents)} each
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="text-sm text-zinc-700">
          Qty{" "}
          <input
            type="number"
            min={1}
            max={Math.max(1, item.product.stock)}
            defaultValue={item.quantity}
            disabled={pending}
            className="ml-2 w-24 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none shadow-sm"
            onChange={(e) => {
              const qty = Math.max(1, Math.min(99, Number(e.target.value || 1)));
              start(async () => {
                await fetch("/api/cart/update", {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ itemId: item.id, quantity: qty }),
                });
                router.refresh();
              });
            }}
          />
        </label>

        <Button
          type="button"
          variant="ghost"
          disabled={pending}
          onClick={() => {
            start(async () => {
              await fetch("/api/cart/remove", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ itemId: item.id }),
              });
              router.refresh();
            });
          }}
        >
          Remove
        </Button>
      </div>
    </div>
  );
}

