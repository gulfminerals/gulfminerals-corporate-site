"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container section" style={{ textAlign: "center", padding: "88px 24px" }}>
      <div className="eyebrow">Application Error</div>
      <h1 style={{ fontSize: 34, marginBottom: 12 }}>Something went wrong.</h1>
      <p style={{ maxWidth: 520, margin: "0 auto 24px" }}>
        An unexpected error occurred while loading this page. Please try again or contact
        support if the issue persists.
      </p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <button type="button" className="btn" onClick={() => reset()}>
          Try Again
        </button>
        <a className="btn secondary" href="/">
          Return Home
        </a>
      </div>
    </main>
  );
}
