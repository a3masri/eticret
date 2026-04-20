import Link from "next/link";

import { formatMoney } from "@/lib/money";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import type { StorefrontProduct } from "@/lib/storefront-data";

export function ProductCard({ product }: { product: StorefrontProduct }) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/products/${product.id}`} className="block">
        <div className="relative aspect-[4/3] bg-zinc-100">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-sm text-zinc-500">
              No image
            </div>
          )}

          {product.stock <= 0 ? (
            <div className="absolute left-3 top-3 rounded-full bg-zinc-950 px-3 py-1 text-xs font-medium text-white shadow-sm">
              Out of stock
            </div>
          ) : null}
        </div>

        <div className="grid gap-1 p-4">
          <div className="line-clamp-1 text-[15px] font-semibold">
            {product.title}
          </div>
          <div className="text-sm text-zinc-600">
            Sold by <span className="text-zinc-900">{product.sellerName}</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <div className="text-lg font-semibold tracking-tight">
              {formatMoney(product.priceCents)}
            </div>
            <div className="text-xs text-zinc-500">VAT incl.</div>
          </div>
        </div>
      </Link>

      <div className="px-4 pb-4">
        <AddToCartButton
          productId={product.id}
          disabled={product.stock <= 0}
          variant="secondary"
          label={product.stock > 0 ? "Add to cart" : "Unavailable"}
        />
      </div>
    </div>
  );
}