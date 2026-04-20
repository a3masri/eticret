import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ ok: false }, { status: 401 });

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  const item = await prisma.cartItem.findUnique({
    where: { id: parsed.data.itemId },
    include: { cart: true, product: { select: { stock: true } } },
  });
  if (!item || item.cart.userId !== session.user.id) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const qty = Math.min(item.product.stock, parsed.data.quantity);
  await prisma.cartItem.update({ where: { id: item.id }, data: { quantity: qty } });
  return NextResponse.json({ ok: true });
}

