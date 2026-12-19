"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";

interface NavUser {
  name: string;
  role: string;
}

export default function SiteNavClient({
  brand,
  user,
}: {
  brand: string;
  user: NavUser | null;
}) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isStaff = user && ["ADMIN", "SALES", "SUPPORT"].includes(user.role);

  async function handleLogout() {
    setSigningOut(true);
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { Accept: "application/json" },
    });
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="site-header">
      <div className="container">
        <nav className="nav" aria-label="Primary navigation">
          <a className="logo" href="/">
            <BrandMark size={28} />
            <span>{brand}</span>
          </a>

          <div className="navlinks">
            <a href="/" className={pathname === "/" ? "active" : ""}>
              Home
            </a>
            <a href="/products" className={pathname?.startsWith("/products") ? "active" : ""}>
              Products
            </a>
            <a href="/about" className={pathname === "/about" ? "active" : ""}>
              About
            </a>
            <a href="/contact" className={pathname === "/contact" ? "active" : ""}>
              Contact
            </a>
            {user && (
              <a
                href={isStaff ? "/admin" : "/dashboard"}
                className={pathname === "/dashboard" || pathname === "/admin" ? "active" : ""}
              >
                {isStaff ? "Operations" : "Dashboard"}
              </a>
            )}
          </div>

          <div className="nav-actions">
            {user && (
              <button
                type="button"
                className="btn sm secondary"
                onClick={handleLogout}
                disabled={signingOut}
              >
                {signingOut ? "Signing out..." : "Sign out"}
              </button>
            )}
            <a className="btn sm" href="/quote">
              Request a Quote
            </a>
          </div>

          <button
            type="button"
            className="mobile-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "✕" : "☰"}
          </button>
        </nav>

        <div className={`mobile-menu ${open ? "open" : ""}`}>
          <a href="/" onClick={() => setOpen(false)}>
            Home
          </a>
          <a href="/products" onClick={() => setOpen(false)}>
            Products
          </a>
          <a href="/about" onClick={() => setOpen(false)}>
            About
          </a>
          <a href="/contact" onClick={() => setOpen(false)}>
            Contact
          </a>
          <a href="/quote" onClick={() => setOpen(false)}>
            Request a Quote
          </a>
          {user && (
            <>
              <a href={isStaff ? "/admin" : "/dashboard"} onClick={() => setOpen(false)}>
                {isStaff ? "Operations Console" : "Dashboard"}
              </a>
              <button
                type="button"
                className="btn sm secondary"
                onClick={handleLogout}
                disabled={signingOut}
              >
                {signingOut ? "Signing out..." : "Sign out"}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
