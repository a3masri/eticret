import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  fullName: z.string().min(2).max(80),
  phone: z.string().min(6).max(30),
  line1: z.string().min(3).max(120),
  line2: z.string().max(120).optional(),
  city: z.string().min(2).max(80),
  state: z.string().max(80).optional(),
  postalCode: z.string().min(3).max(20),
  paymentMethod: z.enum(["COD", "CARD"]).default("COD"),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.redirect(new URL("/auth", req.url));

  const form = await req.formData();
  const json = Object.fromEntries(form.entries());
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.redirect(new URL("/checkout?error=invalid", req.url));
  }

  const userId = session.user.id;

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: { select: { id: true, title: true, priceCents: true, stock: true, sellerId: true, isActive: true } },
        },
      },
    },
  });

  const items = cart?.items ?? [];
  if (!cart || items.length === 0) {
    return NextResponse.redirect(new URL("/cart", req.url));
  }

  // Stock validation (simple, optimistic)
  for (const i of items) {
    if (!i.product.isActive || i.product.stock < i.quantity) {
      return NextResponse.redirect(new URL("/cart?error=stock", req.url));
    }
  }

  const subtotalCents = items.reduce(
    (sum, i) => sum + i.product.priceCents * i.quantity,
    0,
  );

  const { fullName, phone, line1, line2, city, state, postalCode, paymentMethod } =
    parsed.data;

  const order = await prisma.$transaction(async (tx) => {
    const address = await tx.address.create({
      data: {
        userId,
        fullName,
        phone,
        line1,
        line2: line2 || null,
        city,
        state: state || null,
        postalCode,
        country: "TR",
      },
    });

    const created = await tx.order.create({
      data: {
        userId,
        addressId: address.id,
        paymentMethod,
        status: paymentMethod === "CARD" ? "PAID" : "PLACED",
        subtotalCents,
        items: {
          create: items.map((i) => ({
            productId: i.product.id,
            sellerId: i.product.sellerId,
            titleSnapshot: i.product.title,
            priceCents: i.product.priceCents,
            quantity: i.quantity,
          })),
        },
      },
      select: { id: true },
    });

    for (const i of items) {
      await tx.product.update({
        where: { id: i.product.id },
        data: { stock: { decrement: i.quantity } },
      });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return created;
  });

  return NextResponse.redirect(new URL(`/account/orders?placed=${order.id}`, req.url));
}

