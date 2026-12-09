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

// .link plus an invisible ring that grows the tap area to about 44px without moving the underline.
const tap = "link relative before:absolute before:-inset-x-1.5 before:-inset-y-3 before:content-['']";

// Log in, or the visitor's orders and a log-out button once signed in.
async function Account() {
  const user = await currentUser();
  if (!user) return <Link href="/login" className={tap}>Log in</Link>;
  return (
    <>
      {isAdmin(user) && <Link href="/admin" className={tap}>Admin</Link>}
      <Link href="/orders" className={tap}>
        My orders
      </Link>
      <form action={logOut}>
        <button className={`${tap} text-muted hover:text-fg`}>Log out</button>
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
          <Link href="/#inside" className={`${tap} hidden sm:inline`}>
            Inside
          </Link>
          <Link href="/#day" className={`${tap} hidden sm:inline`}>
            Your day
          </Link>
          <Link href="/#specs" className={`${tap} hidden sm:inline`}>
            Details
          </Link>
          <Link href="/shop" className={tap}>Shop</Link>
          <Suspense fallback={<Link href="/login" className={tap}>Log in</Link>}>
            <Account />
          </Suspense>
          <Link href="/cart" className="btn min-h-11 bg-fg px-4 py-2 text-bg">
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
