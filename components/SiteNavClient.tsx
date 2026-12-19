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
            <a href="/products" className={pathname?.startsWith("/products") ? "active" : ""}>
              Commodities
            </a>
            <a href="/about" className={pathname === "/about" ? "active" : ""}>
              About
            </a>
            <a href="/sourcing" className={pathname === "/sourcing" ? "active" : ""}>
              Sourcing
            </a>
            <a href="/logistics" className={pathname === "/logistics" ? "active" : ""}>
              Logistics
            </a>
            <a href="/quality-assurance" className={pathname === "/quality-assurance" ? "active" : ""}>
              Quality
            </a>
            <a href="/contact" className={pathname === "/contact" ? "active" : ""}>
              Contact
            </a>
            {user && (
              <a
                href={isStaff ? "/admin" : "/dashboard"}
                className={pathname === "/dashboard" || pathname === "/admin" ? "active" : ""}
              >
                {isStaff ? "Operations" : "Buyer Portal"}
              </a>
            )}
          </div>

          <div className="nav-actions">
            {user ? (
              <>
                <a className="btn sm secondary" href={isStaff ? "/admin" : "/dashboard"}>
                  {user.name.split(" ")[0]}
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
            ) : (
              <>
                <a className="btn sm secondary" href="/login">
                  Sign in
                </a>
              </>
            )}
            <a className="btn sm" href="/rfq">
              Request Quote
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
          <a href="/products" onClick={() => setOpen(false)}>
            Commodities
          </a>
          <a href="/about" onClick={() => setOpen(false)}>
            About Gulf Minerals
          </a>
          <a href="/sourcing" onClick={() => setOpen(false)}>
            Sourcing &amp; Procurement
          </a>
          <a href="/trading" onClick={() => setOpen(false)}>
            International Trading
          </a>
          <a href="/logistics" onClick={() => setOpen(false)}>
            Logistics &amp; Shipping
          </a>
          <a href="/quality-assurance" onClick={() => setOpen(false)}>
            Quality Assurance
          </a>
          <a href="/industries" onClick={() => setOpen(false)}>
            Industries Served
          </a>
          <a href="/suppliers/register" onClick={() => setOpen(false)}>
            Supplier Registration
          </a>
          <a href="/rfq" onClick={() => setOpen(false)}>
            Request a Quote
          </a>
          <a href="/support" onClick={() => setOpen(false)}>
            Support
          </a>
          <a href="/contact" onClick={() => setOpen(false)}>
            Contact
          </a>
          {user ? (
            <>
              <a href={isStaff ? "/admin" : "/dashboard"} onClick={() => setOpen(false)}>
                {isStaff ? "Operations Console" : "Buyer Portal"}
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
          ) : (
            <div style={{ display: "flex", gap: 10 }}>
              <a className="btn sm secondary" href="/login" onClick={() => setOpen(false)}>
                Sign in
              </a>
              <a className="btn sm" href="/register" onClick={() => setOpen(false)}>
                Register
              </a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
