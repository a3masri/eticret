import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = "admin@demo.com";
  const sellerEmail = "seller@demo.com";
  const buyerEmail = "buyer@demo.com";
  const password = "Password123!";

  const [adminHash, sellerHash, buyerHash] = await Promise.all([
    hashPassword(password),
    hashPassword(password),
    hashPassword(password),
  ]);

  const categories = [
    { name: "Electronics", slug: "electronics" },
    { name: "Fashion", slug: "fashion" },
    { name: "Home", slug: "home" },
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: c,
    });
  }

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN" },
    create: {
      email: adminEmail,
      name: "Admin",
      role: "ADMIN",
      passwordHash: adminHash,
      cart: { create: {} },
    },
  });

  const sellerUser = await prisma.user.upsert({
    where: { email: sellerEmail },
    update: { role: "SELLER" },
    create: {
      email: sellerEmail,
      name: "Demo Seller",
      role: "SELLER",
      passwordHash: sellerHash,
      cart: { create: {} },
      seller: {
        create: {
          storeName: "Demo Store",
          description: "Simple demo store profile.",
          status: "APPROVED",
        },
      },
    },
    include: { seller: true },
  });

  await prisma.user.upsert({
    where: { email: buyerEmail },
    update: { role: "BUYER" },
    create: {
      email: buyerEmail,
      name: "Demo Buyer",
      role: "BUYER",
      passwordHash: buyerHash,
      cart: { create: {} },
      addresses: {
        create: {
          fullName: "Demo Buyer",
          phone: "5550000000",
          line1: "Example Street 1",
          city: "Istanbul",
          postalCode: "34000",
          country: "TR",
          isDefault: true,
        },
      },
    },
  });

  const sellerId = sellerUser.seller?.id;
  if (!sellerId) throw new Error("Seller profile missing");

  const [electronics, fashion, home] = await Promise.all([
    prisma.category.findUnique({ where: { slug: "electronics" } }),
    prisma.category.findUnique({ where: { slug: "fashion" } }),
    prisma.category.findUnique({ where: { slug: "home" } }),
  ]);

  const demoProducts = [
    {
      title: "Wireless Headphones",
      description: "Comfortable, great sound, long battery life.",
      priceCents: 19999,
      stock: 25,
      imageUrl:
        "https://images.unsplash.com/photo-1518441902117-f0a0b5e2d7ce?auto=format&fit=crop&w=1200&q=80",
      categoryId: electronics!.id,
    },
    {
      title: "Minimal T-Shirt",
      description: "Soft cotton, everyday fit.",
      priceCents: 7999,
      stock: 60,
      imageUrl:
        "https://images.unsplash.com/photo-1520975958225-70c4f4f0f1f9?auto=format&fit=crop&w=1200&q=80",
      categoryId: fashion!.id,
    },
    {
      title: "Ceramic Mug Set",
      description: "A clean set for your daily coffee/tea.",
      priceCents: 4999,
      stock: 40,
      imageUrl:
        "https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=1200&q=80",
      categoryId: home!.id,
    },
  ];

  for (const p of demoProducts) {
    const existing = await prisma.product.findFirst({ where: { title: p.title } });
    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: { ...p, sellerId, isActive: true },
      });
    } else {
      await prisma.product.create({ data: { ...p, sellerId, isActive: true } });
    }
  }

  console.log("Seed complete:");
  console.log(`- Admin:  ${adminEmail} / ${password}`);
  console.log(`- Seller: ${sellerEmail} / ${password}`);
  console.log(`- Buyer:  ${buyerEmail} / ${password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

