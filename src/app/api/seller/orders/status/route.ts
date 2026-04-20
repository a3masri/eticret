import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["SHIPPED", "DELIVERED", "CANCELLED"]),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "SELLER") {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const form = await req.formData();
  const parsed = schema.safeParse(Object.fromEntries(form.entries()));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  const seller = await prisma.seller.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!seller) return NextResponse.json({ ok: false }, { status: 404 });

  const owns = await prisma.orderItem.findFirst({
    where: { orderId: parsed.data.orderId, sellerId: seller.id },
    select: { id: true },
  });
  if (!owns) return NextResponse.json({ ok: false }, { status: 403 });

  await prisma.order.update({
    where: { id: parsed.data.orderId },
    data: { status: parsed.data.status },
  });

  return NextResponse.redirect(new URL("/seller/orders?updated=1", req.url));
}

