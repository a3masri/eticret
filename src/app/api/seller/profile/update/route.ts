import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  storeName: z.string().min(2).max(80),
  description: z.string().max(1000).optional().or(z.literal("")),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "SELLER") {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const form = await req.formData();
  const parsed = schema.safeParse(Object.fromEntries(form.entries()));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  await prisma.seller.update({
    where: { userId: session.user.id },
    data: {
      storeName: parsed.data.storeName,
      description: parsed.data.description ? String(parsed.data.description) : null,
    },
  });

  return NextResponse.redirect(new URL("/seller/profile?saved=1", req.url));
}

