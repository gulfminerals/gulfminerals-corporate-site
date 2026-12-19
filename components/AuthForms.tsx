"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
      } else {
        router.push(data.redirectTo || "/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form-shell narrow" onSubmit={handleSubmit}>
      <div className="eyebrow">Portal Access</div>
      <h1 style={{ fontSize: 30, marginBottom: 8 }}>Sign in</h1>
      <p style={{ marginBottom: 20 }}>
        Access your Gulf Minerals buyer portal or operations console.
      </p>

      {error && <div className="alert error">{error}</div>}

      <div className="field">
        <label htmlFor="login-email">Email address</label>
        <input
          id="login-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </div>

      <div className="field">
        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />
      </div>

      <button className="btn" type="submit" disabled={loading} style={{ width: "100%", marginTop: 12 }}>
        {loading ? "Signing in..." : "Sign in"}
      </button>

      <p style={{ marginTop: 18, fontSize: 14, textAlign: "center" }}>
        New buyer?{" "}
        <a href="/register" style={{ color: "var(--amber-hover)", fontWeight: 600 }}>
          Create a buyer account
        </a>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, company, email, phone, password, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
      } else {
        router.push(data.redirectTo || "/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error while creating account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form-shell narrow" onSubmit={handleSubmit}>
      <div className="eyebrow">Buyer Registration</div>
      <h1 style={{ fontSize: 30, marginBottom: 8 }}>Create buyer account</h1>
      <p style={{ marginBottom: 20 }}>
        Track quotation requests, commercial offers, and support tickets in one place.
      </p>

      {error && <div className="alert error">{error}</div>}

      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      <div className="field">
        <label htmlFor="reg-name">Full name *</label>
        <input
          id="reg-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={2}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="reg-company">Company</label>
        <input
          id="reg-company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="reg-email">Business email *</label>
        <input
          id="reg-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="reg-phone">Phone / WhatsApp</label>
        <input
          id="reg-phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="reg-password">Password (minimum 12 characters) *</label>
        <input
          id="reg-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={12}
          required
          autoComplete="new-password"
        />
      </div>

      <button className="btn" type="submit" disabled={loading} style={{ width: "100%", marginTop: 12 }}>
        {loading ? "Creating account..." : "Create Account"}
      </button>

      <p style={{ marginTop: 18, fontSize: 14, textAlign: "center" }}>
        Already registered?{" "}
        <a href="/login" style={{ color: "var(--amber-hover)", fontWeight: 600 }}>
          Sign in
        </a>
      </p>
    </form>
  );
}
