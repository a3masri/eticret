import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import {
  adminAuth,
  adminDb,
  hasFirebaseAdminCredentials,
} from "@/lib/firebase-admin";

const optionalString = () =>
  z.preprocess((v) => {
    if (typeof v !== "string") return v;
    const t = v.trim();
    return t === "" ? undefined : t;
  }, z.string().min(2).max(80).optional());

const registerSchema = z.object({
  name: optionalString(),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  role: z.enum(["BUYER", "SELLER"]).default("BUYER"),
  storeName: optionalString(),
});

export async function POST(req: Request) {
  try {
    if (!hasFirebaseAdminCredentials) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Firebase Admin credentials missing. Set FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY in .env.",
          code: "missing_admin_credentials",
        },
        { status: 500 },
      );
    }

    const json = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid input", code: "invalid_input" },
        { status: 400 },
      );
    }
    const { name, email, password, role, storeName } = parsed.data;

    try {
      await adminAuth.getUserByEmail(email);
      return NextResponse.json(
        { ok: false, error: "Email already in use", code: "email_exists" },
        { status: 409 },
      );
    } catch (e: any) {
      const code = String(e?.errorInfo?.code || e?.code || "");
      if (code && code !== "auth/user-not-found" && code !== "user-not-found") {
        return NextResponse.json(
          {
            ok: false,
            error: e?.errorInfo?.message || e?.message || "Registration failed",
            code,
          },
          { status: 500 },
        );
      }
    }

    const fbUser = await adminAuth.createUser({
      email,
      password,
      displayName: name?.trim() || undefined,
    });

    await adminDb.collection("users").doc(fbUser.uid).set(
      {
        email,
        name: name ?? null,
        role,
        createdAt: new Date().toISOString(),
      },
      { merge: true },
    );

    if (role === "SELLER") {
      await adminDb.collection("sellers").doc(fbUser.uid).set(
        {
          userId: fbUser.uid,
          storeName: storeName?.trim() || `${name ?? email}'s Store`,
          description: null,
          status: "PENDING",
          createdAt: new Date().toISOString(),
        },
        { merge: true },
      );
    }

    // Mirror to Prisma for compatibility with existing pages/routes during migration.
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json({ ok: true, user: exists });
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name: name ?? null,
        email,
        passwordHash,
        role,
        cart: { create: {} },
        seller:
          role === "SELLER"
            ? {
                create: {
                  storeName: storeName?.trim() || `${name ?? email}'s Store`,
                  status: "PENDING",
                },
              }
            : undefined,
      },
      select: { id: true, email: true, role: true },
    });

    return NextResponse.json({ ok: true, user, firebaseUid: fbUser.uid });
  } catch (e: any) {
    const code = String(e?.errorInfo?.code || e?.code || "register_failed");
    const message =
      e?.errorInfo?.message || e?.message || "Internal registration error";
    return NextResponse.json(
      { ok: false, error: message, code },
      { status: 500 },
    );
  }
}

