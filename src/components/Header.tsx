import Link from "next/link";
import { Suspense } from "react";
import { brand } from "@/lib/brand";
import { logOut } from "@/app/login/actions";
import { isAdmin } from "@/lib/auth/admin";
import { currentUser } from "@/lib/auth/server";
import { getCart } from "@/lib/catalog";

// Reads the cart cookie, so it streams in after the prerendered shell.
async function CartCount() {
  return <>({(await getCart()).count})</>;
}

// Log in, or the visitor's orders and a log-out button once signed in.
async function Account() {
  const user = await currentUser();
  if (!user) return <Link href="/login" className="link">Log in</Link>;
  return (
    <>
      {isAdmin(user) && <Link href="/admin" className="link">Admin</Link>}
      <Link href="/orders" className="link">
        My orders
      </Link>
      <form action={logOut}>
        <button className="link text-muted hover:text-fg">Log out</button>
      </form>
    </>
  );
}

export function Header() {
  return (
    <header style={{ viewTransitionName: "site-header" }} className="sticky top-0 z-10 border-b border-border bg-bg/90 backdrop-blur">
      <nav className="flex items-center justify-between px-6 py-4 md:px-12">
        <Link href="/" className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
          {brand.name}
        </Link>
        {/* Phones keep just Shop and Cart so the bar never wraps. */}
        <div className="flex items-center gap-4 text-sm whitespace-nowrap sm:gap-6">
          <Link href="/#inside" className="link hidden sm:inline">
            Inside
          </Link>
          <Link href="/#day" className="link hidden sm:inline">
            Your day
          </Link>
          <Link href="/#stores" className="link hidden sm:inline">
            Stores
          </Link>
          <Link href="/shop" className="link">Shop</Link>
          <Suspense fallback={<Link href="/login" className="link">Log in</Link>}>
            <Account />
          </Suspense>
          <Link href="/cart" className="btn bg-fg px-4 py-2 text-bg">
            Cart{" "}
            <Suspense fallback="(0)">
              <CartCount />
            </Suspense>
          </Link>
        </div>
      </nav>
    </header>
  );
}
