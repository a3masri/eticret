import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type AppRole = "BUYER" | "SELLER" | "ADMIN";

async function verifyWithFirebase(email: string, password: string) {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) return { ok: false as const, error: "Missing Firebase API key" };

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        returnSecureToken: true,
      }),
    },
  );

  if (!res.ok) return { ok: false as const, error: "Invalid credentials" };
  return { ok: true as const };
}

async function getRoleByFirebaseUid(uid: string): Promise<AppRole> {
  const snap = await adminDb.collection("users").doc(uid).get();
  const data = snap.data();
  const role = String(data?.role ?? "").toUpperCase();
  if (role === "SELLER" || role === "ADMIN" || role === "BUYER") return role;
  return "BUYER";
}

async function ensureFirebaseUserDoc(params: {
  uid: string;
  email: string;
  name?: string | null;
  role?: AppRole;
}) {
  const role = params.role ?? "BUYER";
  await adminDb
    .collection("users")
    .doc(params.uid)
    .set(
      {
        email: params.email,
        name: params.name ?? null,
        role,
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    );
}

async function ensureFirebaseSellerDoc(params: {
  uid: string;
  email: string;
  name?: string | null;
  storeName?: string;
}) {
  const suggestedStore =
    params.storeName?.trim() || `${params.name ?? params.email}'s Store`;
  await adminDb
    .collection("sellers")
    .doc(params.uid)
    .set(
      {
        userId: params.uid,
        storeName: suggestedStore,
        description: null,
        status: "PENDING",
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    );
}

async function ensurePrismaMirror(params: {
  email: string;
  name?: string | null;
  role: AppRole;
}) {
  const existing = await prisma.user.findUnique({ where: { email: params.email } });
  if (existing) return existing;

  return prisma.user.create({
    data: {
      email: params.email,
      name: params.name ?? params.email,
      passwordHash: "FIREBASE_AUTH_MANAGED",
      role: params.role,
      cart: { create: {} },
    },
  });
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        firebaseIdToken: { label: "Firebase ID Token", type: "text" },
      },
      async authorize(raw) {
        const firebaseIdToken =
          typeof (raw as any)?.firebaseIdToken === "string"
            ? (raw as any).firebaseIdToken
            : undefined;
        const requestedRoleRaw =
          typeof (raw as any)?.registerRole === "string"
            ? String((raw as any).registerRole).toUpperCase()
            : "";
        const requestedRole: AppRole =
          requestedRoleRaw === "SELLER" || requestedRoleRaw === "BUYER"
            ? (requestedRoleRaw as AppRole)
            : "BUYER";
        const storeName =
          typeof (raw as any)?.storeName === "string"
            ? String((raw as any).storeName)
            : "";

        let fbUser: { uid: string; email?: string | null; displayName?: string | null } | null = null;

        if (firebaseIdToken) {
          const decoded = await adminAuth.verifyIdToken(firebaseIdToken).catch(() => null);
          if (!decoded?.uid) return null;
          fbUser = await adminAuth.getUser(decoded.uid);
        } else {
          const parsed = credentialsSchema.safeParse(raw);
          if (!parsed.success) return null;

          const authCheck = await verifyWithFirebase(
            parsed.data.email,
            parsed.data.password,
          );
          if (!authCheck.ok) return null;
          fbUser = await adminAuth.getUserByEmail(parsed.data.email);
        }

        if (!fbUser?.email) return null;
        const userDocRef = adminDb.collection("users").doc(fbUser.uid);
        const existingUserDoc = await userDocRef.get();
        const hasUserDoc = existingUserDoc.exists;
        const role = hasUserDoc
          ? await getRoleByFirebaseUid(fbUser.uid)
          : requestedRole;

        await ensureFirebaseUserDoc({
          uid: fbUser.uid,
          email: fbUser.email,
          name: fbUser.displayName,
          role,
        });
        if (!hasUserDoc && role === "SELLER") {
          await ensureFirebaseSellerDoc({
            uid: fbUser.uid,
            email: fbUser.email,
            name: fbUser.displayName,
            storeName,
          });
        }

        const dbUser = await ensurePrismaMirror({
          email: fbUser.email,
          name: fbUser.displayName,
          role,
        });

        return {
          id: dbUser.id,
          name: dbUser.name ?? dbUser.email,
          email: dbUser.email,
          image: dbUser.image ?? undefined,
          role,
          firebaseUid: fbUser.uid,
        } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.firebaseUid = (user as any).firebaseUid;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = (token as any).role ?? "BUYER";
        session.user.firebaseUid = (token as any).firebaseUid;
      }
      return session;
    },
  },
};

