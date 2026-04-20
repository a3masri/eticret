import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  sellerId: z.string().min(1),
  status: z.enum(["PENDING", "APPROVED", "BLOCKED"]),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const form = await req.formData();
  const parsed = schema.safeParse(Object.fromEntries(form.entries()));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  await prisma.seller.update({
    where: { id: parsed.data.sellerId },
    data: { status: parsed.data.status },
  });

  // If blocked, deactivate products
  if (parsed.data.status === "BLOCKED") {
    await prisma.product.updateMany({
      where: { sellerId: parsed.data.sellerId },
      data: { isActive: false },
    });
  }

  return NextResponse.redirect(new URL("/admin/sellers?updated=1", req.url));
}

