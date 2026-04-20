import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { adminDb } from "@/lib/firebase-admin";

const schema = z.object({
  id: z.string().min(1),
  approvalStatus: z.enum(["PENDING", "APPROVED", "REJECTED"]),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const form = await req.formData();
  const parsed = schema.safeParse(Object.fromEntries(form.entries()));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  await adminDb.collection("products").doc(parsed.data.id).set(
    {
      approvalStatus: parsed.data.approvalStatus,
      isActive: parsed.data.approvalStatus === "APPROVED",
      updatedAt: new Date().toISOString(),
    },
    { merge: true },
  );

  return NextResponse.redirect(new URL("/admin/products?updated=1", req.url));
}

