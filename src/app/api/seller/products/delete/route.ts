import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { adminDb } from "@/lib/firebase-admin";

const schema = z.object({ id: z.string().min(1) });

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
  const parsed = schema.safeParse(Object.fromEntries(form.entries()));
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

  await productRef.delete();
  return NextResponse.redirect(new URL("/seller/products?deleted=1", req.url));
}

