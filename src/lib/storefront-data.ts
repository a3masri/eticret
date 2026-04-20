import { adminDb } from "@/lib/firebase-admin";

export type StorefrontCategory = {
  id: string;
  name: string;
  slug: string;
};

export type StorefrontProduct = {
  id: string;
  sellerId: string;
  sellerName: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  title: string;
  description: string;
  priceCents: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
};

function toCents(value: unknown) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.trunc(n));
}

function toStringSafe(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

export async function getStorefrontCategories() {
  const snap = await adminDb.collection("categories").get();
  const categories: StorefrontCategory[] = snap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    return {
      id: d.id,
      name: toStringSafe(data.name, "Category"),
      slug: toStringSafe(data.slug, d.id),
    };
  });

  categories.sort((a, b) => a.name.localeCompare(b.name));
  return categories;
}

export async function getStorefrontProducts(params?: {
  q?: string;
  categorySlug?: string;
  minTry?: number;
  maxTry?: number;
  limit?: number;
}) {
  const [productsSnap, sellersSnap, categories] = await Promise.all([
    adminDb.collection("products").where("isActive", "==", true).get(),
    adminDb.collection("sellers").get(),
    getStorefrontCategories(),
  ]);

  const sellersById = new Map(
    sellersSnap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return [d.id, toStringSafe(data.storeName, "Seller")] as const;
    }),
  );
  const categoriesById = new Map(categories.map((c) => [c.id, c] as const));
  const categoriesBySlug = new Map(categories.map((c) => [c.slug, c] as const));

  let products: StorefrontProduct[] = productsSnap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    const categoryId = toStringSafe(data.categoryId, "");
    const category = categoriesById.get(categoryId);
    const sellerId = toStringSafe(data.sellerId, "");

    return {
      id: d.id,
      sellerId,
      sellerName: sellersById.get(sellerId) ?? "Seller",
      categoryId,
      categoryName: category?.name ?? "Category",
      categorySlug: category?.slug ?? "",
      title: toStringSafe(data.title, "Untitled product"),
      description: toStringSafe(data.description, ""),
      priceCents: toCents(data.priceCents),
      stock: Math.max(0, toCents(data.stock)),
      imageUrl: toStringSafe(data.imageUrl, "") || null,
      isActive: Boolean(data.isActive),
      createdAt: toStringSafe(data.createdAt, ""),
    };
  });

  const q = params?.q?.trim().toLowerCase() ?? "";
  if (q) {
    products = products.filter((p) =>
      `${p.title} ${p.description}`.toLowerCase().includes(q),
    );
  }

  const categorySlug = params?.categorySlug ?? "";
  if (categorySlug) {
    const category = categoriesBySlug.get(categorySlug);
    if (category) {
      products = products.filter((p) => p.categoryId === category.id);
    } else {
      products = [];
    }
  }

  if (params?.minTry != null) {
    const minCents = Math.max(0, Math.trunc(params.minTry * 100));
    products = products.filter((p) => p.priceCents >= minCents);
  }
  if (params?.maxTry != null) {
    const maxCents = Math.max(0, Math.trunc(params.maxTry * 100));
    products = products.filter((p) => p.priceCents <= maxCents);
  }

  products.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const limit = params?.limit ?? 60;
  return { products: products.slice(0, limit), categories };
}

export async function getStorefrontProductById(id: string) {
  const doc = await adminDb.collection("products").doc(id).get();
  if (!doc.exists) return null;

  const data = doc.data() as Record<string, unknown>;
  if (!Boolean(data.isActive)) return null;

  const [categoryDoc, sellerDoc] = await Promise.all([
    adminDb.collection("categories").doc(toStringSafe(data.categoryId, "")).get(),
    adminDb.collection("sellers").doc(toStringSafe(data.sellerId, "")).get(),
  ]);

  const categoryData = (categoryDoc.exists ? categoryDoc.data() : {}) as
    | Record<string, unknown>
    | undefined;
  const sellerData = (sellerDoc.exists ? sellerDoc.data() : {}) as
    | Record<string, unknown>
    | undefined;

  return {
    id: doc.id,
    sellerId: toStringSafe(data.sellerId, ""),
    sellerName: toStringSafe(sellerData?.storeName, "Seller"),
    categoryId: toStringSafe(data.categoryId, ""),
    categoryName: toStringSafe(categoryData?.name, "Category"),
    categorySlug: toStringSafe(categoryData?.slug, ""),
    title: toStringSafe(data.title, "Untitled product"),
    description: toStringSafe(data.description, ""),
    priceCents: toCents(data.priceCents),
    stock: Math.max(0, toCents(data.stock)),
    imageUrl: toStringSafe(data.imageUrl, "") || null,
    isActive: Boolean(data.isActive),
    createdAt: toStringSafe(data.createdAt, ""),
  } satisfies StorefrontProduct;
}

