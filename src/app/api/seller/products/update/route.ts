import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { adminDb } from "@/lib/firebase-admin";

const schema = z.object({
  id: z.string().min(1),
  title: z.string().min(2).max(120),
  description: z.string().min(10).max(4000),
  priceTry: z.coerce.number().min(0).max(1_000_000),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  imageUrl: z.string().url().optional().or(z.literal("")),
  categoryId: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "SELLER") {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const firebaseUid = session.user.firebaseUid;
  if (!firebaseUid) {
    return NextResponse.json(
      { ok: false, error: "Missing firebase user in session" },
      { status: 400 },
    );
  }

  const form = await req.formData();
  const json = Object.fromEntries(form.entries());
  const parsed = schema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  const productRef = adminDb.collection("products").doc(parsed.data.id);
  const productSnap = await productRef.get();
  if (!productSnap.exists) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
  const product = productSnap.data() as Record<string, unknown>;
  if (String(product.sellerId ?? "") !== firebaseUid) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const priceCents = Math.round(parsed.data.priceTry * 100);

  await productRef.set({
    categoryId: parsed.data.categoryId,
    title: parsed.data.title,
    description: parsed.data.description,
    priceCents,
    stock: parsed.data.stock,
    imageUrl: parsed.data.imageUrl ? String(parsed.data.imageUrl) : null,
    isActive: false,
    approvalStatus: "PENDING",
    updatedAt: new Date().toISOString(),
  }, { merge: true });

  return NextResponse.redirect(new URL(`/seller/products?updated=${parsed.data.id}`, req.url));
}

