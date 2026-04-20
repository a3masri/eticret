import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-zinc-200/70 bg-white/60 backdrop-blur">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div className="grid gap-2">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-zinc-950 text-sm font-semibold text-white shadow-sm">
              MV
            </span>
            <div className="font-semibold">MV Shop</div>
          </div>
          <p className="text-sm leading-6 text-zinc-600">
            A clean multi-vendor demo store with buyer, seller, and admin roles.
            Built with Next.js + Tailwind + Prisma.
          </p>
        </div>
        <div className="grid gap-2 text-sm">
          <div className="font-medium text-zinc-900">Links</div>
          <Link href="/products" className="text-zinc-600 hover:text-black hover:underline">
            Products
          </Link>
          <Link href="/contact" className="text-zinc-600 hover:text-black hover:underline">
            Contact
          </Link>
          <Link href="/auth" className="text-zinc-600 hover:text-black hover:underline">
            Login / Register
          </Link>
        </div>
        <div className="grid gap-2 text-sm">
          <div className="font-medium text-zinc-900">Contact</div>
          <div className="text-zinc-600">Email: support@mvshop.local</div>
          <div className="text-zinc-600">Phone: +90 555 000 00 00</div>
        </div>
      </div>
      <div className="border-t border-zinc-200/70 py-5 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} MV Shop. All rights reserved.
      </div>
    </footer>
  );
}

