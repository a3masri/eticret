import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { getSession } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const firebaseUid = session?.user?.firebaseUid;

    if (!firebaseUid) {
      return NextResponse.json(
        { ok: false, error: "No seller session found" },
        { status: 401 }
      );
    }

    const formData = await req.formData();

    const title = String(formData.get("title") ?? "").trim();
    const categoryId = String(formData.get("categoryId") ?? "").trim();
    const priceTry = Number(formData.get("priceTry") ?? 0);
    const stock = Number(formData.get("stock") ?? 0);
    const imageUrl = String(formData.get("imageUrl") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();

    if (!title) {
      return NextResponse.json(
        { ok: false, error: "Title is required" },
        { status: 400 }
      );
    }

    if (!categoryId) {
      return NextResponse.json(
        { ok: false, error: "Category is required" },
        { status: 400 }
      );
    }

    if (!description) {
      return NextResponse.json(
        { ok: false, error: "Description is required" },
        { status: 400 }
      );
    }

    if (!Number.isFinite(priceTry) || priceTry < 0) {
      return NextResponse.json(
        { ok: false, error: "Invalid price" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { ok: false, error: "Invalid stock" },
        { status: 400 }
      );
    }

    const sellerSnap = await adminDb.collection("sellers").doc(firebaseUid).get();
    if (!sellerSnap.exists) {
      return NextResponse.json(
        { ok: false, error: "Seller profile not found" },
        { status: 400 }
      );
    }

    const categorySnap = await adminDb.collection("categories").doc(categoryId).get();
    if (!categorySnap.exists) {
      return NextResponse.json(
        { ok: false, error: "Category not found" },
        { status: 400 }
      );
    }

    const seller = sellerSnap.data() as Record<string, unknown>;
    const category = categorySnap.data() as Record<string, unknown>;

    const productRef = adminDb.collection("products").doc();

    await productRef.set({
      id: productRef.id,
      sellerId: firebaseUid,
      title,
      categoryId,
      categoryName: String(category.name ?? "Category"),
      priceTry,
      stock,
      imageUrl,
      description,
      status: String(seller.status ?? "PENDING") === "APPROVED" ? "APPROVED" : "PENDING",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("CREATE_PRODUCT_ERROR", error);

    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}