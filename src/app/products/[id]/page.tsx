import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatMoney } from "@/lib/money";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { getStorefrontProductById } from "@/lib/storefront-data";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const product = await getStorefrontProductById(id);
  if (!product) return notFound();

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_420px] lg:items-start">
      <div className="grid gap-4">
        <div className="text-sm text-zinc-600">
          <Link href="/products" className="hover:underline">
            Products
          </Link>{" "}
          <span className="px-1 text-zinc-400">/</span>
          <Link
            href={`/products?category=${product.categorySlug}`}
            className="hover:underline"
          >
            {product.categoryName}
          </Link>
        </div>

        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
        <div className="relative aspect-[4/3] bg-zinc-100">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.title}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-sm text-zinc-500">
              No image
            </div>
          )}
        </div>
        </div>

        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="font-semibold">Description</div>
          <p className="mt-2 text-sm leading-6 text-zinc-700 whitespace-pre-line">
            {product.description}
          </p>
        </div>
      </div>

      <aside className="grid gap-4 lg:sticky lg:top-24">
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight">{product.title}</h1>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <div className="text-3xl font-semibold tracking-tight">
              {formatMoney(product.priceCents)}
            </div>
            <div className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700">
              VAT incl.
            </div>
          </div>

          <div className="mt-4 grid gap-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-zinc-600">Seller</span>
              <span className="font-medium">{product.sellerName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-600">Stock</span>
              <span
                className={
                  product.stock > 0 ? "font-medium text-emerald-700" : "font-medium text-red-700"
                }
              >
                {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <AddToCartButton
              productId={product.id}
              disabled={product.stock <= 0}
              variant="primary"
              label={product.stock > 0 ? "Add to cart" : "Unavailable"}
            />
          </div>

          <div className="mt-3 text-xs text-zinc-500">
            Secure checkout • Fast UI • Demo payment options
          </div>
        </div>
      </aside>
    </div>
  );
}

