import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ALLOWED_MIME_TYPES, getMaxUploadBytes, savePrivateDocument } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in required to upload documents." }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const title = String(form.get("title") || "").trim();
  const docType = String(form.get("docType") || "OTHER").trim();
  const rfqId = String(form.get("rfqId") || "").trim() || null;
  const productId = String(form.get("productId") || "").trim() || null;
  const isPublicRaw = String(form.get("isPublic") || "false");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please select a file to upload." }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported file type. Allowed: PDF, PNG, JPG, WEBP, CSV, XLSX, DOCX." },
      { status: 400 }
    );
  }

  const maxBytes = getMaxUploadBytes();
  if (file.size > maxBytes) {
    return NextResponse.json(
      { error: `File exceeds maximum size of ${Math.round(maxBytes / (1024 * 1024))} MB.` },
      { status: 400 }
    );
  }

  const isStaff = ["ADMIN", "SALES", "SUPPORT"].includes(user.role);
  if (rfqId && !isStaff) {
    const rfq = await db.rfq.findUnique({ where: { id: rfqId } });
    if (!rfq || rfq.customerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const validTypes = [
    "ASSAY_REPORT",
    "COA",
    "TECHNICAL_SPEC",
    "PURCHASE_REQUIREMENT",
    "QUOTATION_PDF",
    "OTHER",
  ];
  const resolvedDocType = validTypes.includes(docType) ? docType : "OTHER";

  const buffer = Buffer.from(await file.arrayBuffer());
  const storageKey = await savePrivateDocument(buffer, file.name);

  const document = await db.document.create({
    data: {
      title: title || file.name,
      docType: resolvedDocType as
        | "ASSAY_REPORT"
        | "COA"
        | "TECHNICAL_SPEC"
        | "PURCHASE_REQUIREMENT"
        | "QUOTATION_PDF"
        | "OTHER",
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      storageKey,
      uploadedBy: user.email,
      isPublic: isStaff ? isPublicRaw === "true" : false,
      rfqId,
      productId: isStaff ? productId : null,
      customerId: user.id,
    },
  });

  await db.auditLog.create({
    data: {
      actor: user.email,
      action: "DOCUMENT_UPLOADED",
      entity: "Document",
      entityId: document.id,
      metadata: { title: document.title, docType: document.docType, sizeBytes: document.sizeBytes },
    },
  });

  return NextResponse.json({ ok: true, document });
}
