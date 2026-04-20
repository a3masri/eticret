import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(99).default(1),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
    select: { id: true, stock: true, isActive: true },
  });
  if (!product || !product.isActive) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const cart =
    (await prisma.cart.findUnique({ where: { userId: session.user.id } })) ??
    (await prisma.cart.create({ data: { userId: session.user.id } }));

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId: product.id } },
    select: { id: true, quantity: true },
  });

  const nextQty = Math.min(
    product.stock,
    (existing?.quantity ?? 0) + parsed.data.quantity,
  );

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId: product.id } },
    update: { quantity: nextQty },
    create: { cartId: cart.id, productId: product.id, quantity: nextQty },
  });

  return NextResponse.json({ ok: true });
}

