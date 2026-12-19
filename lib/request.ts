export async function parseRequestBody(req: Request): Promise<Record<string, unknown>> {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const json = await req.json();
    return (json && typeof json === "object" ? json : {}) as Record<string, unknown>;
  }
  const form = await req.formData();
  return Object.fromEntries(form.entries());
}

export function isJsonRequest(req: Request): boolean {
  const accept = req.headers.get("accept") || "";
  const contentType = req.headers.get("content-type") || "";
  return contentType.includes("application/json") || accept.includes("application/json");
}
