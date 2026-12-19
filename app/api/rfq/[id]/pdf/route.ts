import { NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { siteConfig } from "@/lib/config";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rfq = await db.rfq.findUnique({ where: { id: params.id } });
  if (!rfq) {
    return NextResponse.json({ error: "RFQ not found." }, { status: 404 });
  }

  const isStaff = ["ADMIN", "SALES", "SUPPORT"].includes(user.role);
  if (!isStaff && rfq.customerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header band
    doc.rect(0, 0, doc.page.width, 96).fill("#0B131E");
    doc.fillColor("#C88A2E").fontSize(10).text(siteConfig.tagline.toUpperCase(), 50, 26);
    doc.fillColor("#FFFFFF").fontSize(22).text(siteConfig.name, 50, 42);
    doc.fillColor("#CBD5E1").fontSize(9).text(siteConfig.contact.location, 50, 70);

    doc.fillColor("#FFFFFF").fontSize(11).text("COMMERCIAL QUOTATION / RFQ SUMMARY", 320, 42, {
      align: "right",
      width: 225,
    });
    doc.fillColor("#C88A2E").fontSize(10).text(rfq.reference, 320, 58, {
      align: "right",
      width: 225,
    });

    let y = 122;
    doc.fillColor("#0F172A").fontSize(12).text("Buyer & Enquiry Details", 50, y);
    y += 20;
    doc.fontSize(10).fillColor("#334155");

    const rows: [string, string][] = [
      ["Reference", rfq.reference],
      ["Date", new Date(rfq.createdAt).toLocaleDateString()],
      ["Status", rfq.status],
      ["Buyer Contact", `${rfq.contactName} (${rfq.contactEmail})`],
      ["Company", rfq.company || "N/A"],
      ["Enquiry Type", rfq.enquiryType],
      ["Commodity / Product", rfq.product],
      ["Quantity", rfq.quantity],
      ["Destination Port", rfq.destination],
      ["Loading Port", rfq.loadingPort || "To be confirmed"],
      ["Incoterms", rfq.incoterms || "To be discussed"],
      ["Required Window", rfq.requiredDate || "Flexible"],
    ];

    for (const [label, val] of rows) {
      doc.fillColor("#64748B").text(label, 50, y, { width: 150 });
      doc.fillColor("#0F172A").text(val, 210, y, { width: 335 });
      y += 18;
    }

    y += 10;
    doc.fillColor("#0F172A").fontSize(12).text("Technical Specifications", 50, y);
    y += 18;
    doc.fontSize(10).fillColor("#334155").text(rfq.specifications, 50, y, { width: 495 });
    y = doc.y + 20;

    if (rfq.quotedAmount) {
      doc.rect(50, y, 495, 52).fill("#FBF3E4");
      doc.fillColor("#92400E").fontSize(10).text("COMMERCIAL OFFER", 64, y + 12);
      doc
        .fillColor("#0B131E")
        .fontSize(15)
        .text(`${rfq.currency || "USD"} ${rfq.quotedAmount}`, 64, y + 28);
      y += 70;
    }

    doc
      .fontSize(8.5)
      .fillColor("#64748B")
      .text(
        "Notice: All quotations are subject to final grade verification, supplier lot availability, export/import regulations, and formal sales contract execution. Illustrative specification ranges do not constitute a certified assay.",
        50,
        740,
        { width: 495 }
      );
    doc.text(
      `${siteConfig.name} • ${siteConfig.contact.phone} • ${siteConfig.contact.email} • ${siteConfig.contact.website}`,
      50,
      775,
      { width: 495 }
    );

    doc.end();
  });

  await db.auditLog.create({
    data: {
      actor: user.email,
      action: "RFQ_PDF_DOWNLOADED",
      entity: "Rfq",
      entityId: rfq.id,
      metadata: { reference: rfq.reference },
    },
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${rfq.reference}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
