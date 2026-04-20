import Link from "next/link";
import { Search, ShoppingCart, Shield, Store, User } from "lucide-react";

import { getSession } from "@/lib/session";
import { LinkButton } from "@/components/ui/Button";

export async function Header() {
  const session = await getSession();
  const role = session?.user.role;

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/70 bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-zinc-950 text-sm font-semibold text-white shadow-sm">
            MV
          </span>
          <span className="font-semibold tracking-tight">MV Shop</span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm text-zinc-700 md:flex">
          <Link
            href="/products"
            className="rounded-xl px-3 py-2 hover:bg-zinc-100 hover:text-black"
          >
            Products
          </Link>
          <Link
            href="/contact"
            className="rounded-xl px-3 py-2 hover:bg-zinc-100 hover:text-black"
          >
            Contact
          </Link>
          {role === "SELLER" ? (
            <Link
              href="/seller"
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-zinc-100"
            >
              <Store className="h-4 w-4" /> Seller dashboard
            </Link>
          ) : null}
          {role === "ADMIN" ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-zinc-100"
            >
              <Shield className="h-4 w-4" /> Admin
            </Link>
          ) : null}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <form action="/products" className="hidden md:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                name="q"
                placeholder="Search products..."
                className="w-72 rounded-xl border border-zinc-200 bg-white pl-9 pr-3 py-2 text-sm outline-none shadow-sm placeholder:text-zinc-400"
              />
            </div>
          </form>

          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-zinc-100"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
          </Link>

          {session ? (
            <Link
              href="/account/profile"
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-zinc-100"
            >
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">
                {session.user.name ?? "Account"}
              </span>
            </Link>
          ) : (
            <LinkButton href="/auth" variant="secondary">
              Login
            </LinkButton>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      <div className="mx-auto max-w-6xl px-4 pb-3 md:hidden">
        <details className="group rounded-2xl border border-zinc-200 bg-white/80 shadow-sm">
          <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-zinc-900">
            Menu
            <span className="ml-2 text-xs text-zinc-500 group-open:hidden">
              tap to open
            </span>
          </summary>
          <div className="grid gap-1 border-t border-zinc-200 px-2 py-2 text-sm">
            <form action="/products" className="px-2 pb-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  name="q"
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 py-2 text-sm outline-none shadow-sm placeholder:text-zinc-400"
                />
              </div>
            </form>
            <Link className="rounded-xl px-3 py-2 hover:bg-zinc-100" href="/products">
              Products
            </Link>
            <Link className="rounded-xl px-3 py-2 hover:bg-zinc-100" href="/contact">
              Contact
            </Link>
            {role === "SELLER" ? (
              <Link className="rounded-xl px-3 py-2 hover:bg-zinc-100" href="/seller">
                Seller dashboard
              </Link>
            ) : null}
            {role === "ADMIN" ? (
              <Link className="rounded-xl px-3 py-2 hover:bg-zinc-100" href="/admin">
                Admin dashboard
              </Link>
            ) : null}
            <Link className="rounded-xl px-3 py-2 hover:bg-zinc-100" href="/cart">
              Cart
            </Link>
            {session ? (
              <Link className="rounded-xl px-3 py-2 hover:bg-zinc-100" href="/account/profile">
                Account
              </Link>
            ) : (
              <Link className="rounded-xl px-3 py-2 hover:bg-zinc-100" href="/auth">
                Login / Register
              </Link>
            )}
          </div>
        </details>
      </div>
    </header>
  );
}

