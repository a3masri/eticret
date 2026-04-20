import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { adminDb } from "@/lib/firebase-admin";

const schema = z.object({
  name: z.string().min(2).max(40),
  slug: z
    .string()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9-]+$/),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { ok: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const form = await req.formData();
    const parsed = schema.safeParse(Object.fromEntries(form.entries()));

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid form data" },
        { status: 400 }
      );
    }

    const { name, slug } = parsed.data;

    const existing = await adminDb
      .collection("categories")
      .where("slug", "==", slug)
      .limit(1)
      .get();

    if (!existing.empty) {
      return NextResponse.json(
        { ok: false, error: "Category slug already exists" },
        { status: 400 }
      );
    }

    const docRef = adminDb.collection("categories").doc();

    await docRef.set({
      id: docRef.id,
      name,
      slug,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    console.log("CATEGORY CREATED IN FIREBASE:", {
      id: docRef.id,
      name,
      slug,
    });

    return NextResponse.redirect(new URL("/admin/categories?created=1", req.url));
  } catch (error) {
    console.error("CREATE_CATEGORY_FIREBASE_ERROR:", error);

    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}