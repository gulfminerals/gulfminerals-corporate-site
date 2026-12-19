import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { processRfqSubmission, type RfqServiceDeps } from "../lib/rfq-service";

function createMockDeps(
  sendImpl: RfqServiceDeps["sendEmail"]
): {
  deps: RfqServiceDeps;
  createdRfqs: Record<string, unknown>[];
  updatedNotes: { id: string; notes: string }[];
  auditLogs: { action: string; metadata?: Record<string, unknown> }[];
} {
  const createdRfqs: Record<string, unknown>[] = [];
  const updatedNotes: { id: string; notes: string }[] = [];
  const auditLogs: { action: string; metadata?: Record<string, unknown> }[] = [];

  return {
    createdRfqs,
    updatedNotes,
    auditLogs,
    deps: {
      createRfq: async (data) => {
        createdRfqs.push(data);
        return { id: "rfq_test_1" };
      },
      updateRfqNotes: async (id, notes) => {
        updatedNotes.push({ id, notes });
      },
      createAuditLog: async (entry) => {
        auditLogs.push({ action: entry.action, metadata: entry.metadata });
      },
      sendEmail: sendImpl,
      salesRecipient: "sales@gulfminerals.com",
    },
  };
}

describe("Phase 1 RFQ & Quote Service", () => {
  it("accepts a simplified /quote submission and records successful email delivery", async () => {
    const { deps, createdRfqs, updatedNotes, auditLogs } = createMockDeps(async () => ({
      sent: true,
    }));

    const res = await processRfqSubmission(
      {
        source: "simple_quote",
        product: "Chromite",
        grade: "Industrial",
        quantity: "100–500 MT",
        purchaseFrequency: "One-time purchase",
        destination: "United Arab Emirates",
        company: "Gulf Steel LLC",
        contactName: "Tariq Al Mansoor",
        contactEmail: "tariq@gulfsteel.example",
        message: "42% Cr2O3 lumps",
      },
      null,
      deps
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
    assert.match(String(res.body.reference), /^GM-RFQ-/);
    assert.equal(createdRfqs.length, 1);
    assert.equal(updatedNotes.length, 0);
    assert.equal(auditLogs.length, 2);
    assert.equal(auditLogs[0].action, "RFQ_CREATED");
    assert.equal(auditLogs[1].action, "RFQ_EMAIL_STATUS");
    assert.equal(auditLogs[1].metadata?.customerEmailSent, true);
    assert.equal(auditLogs[1].metadata?.salesEmailSent, true);
    assert.equal(auditLogs[1].metadata?.grade, undefined);
    assert.equal(auditLogs[0].metadata?.grade, "Industrial");
    assert.equal(auditLogs[0].metadata?.purchaseFrequency, "One-time purchase");
  });

  it("saves the RFQ and returns a reference even when SMTP throws, without leaking internal errors", async () => {
    const { deps, createdRfqs, updatedNotes, auditLogs } = createMockDeps(async () => {
      throw new Error("ECONNREFUSED secret-smtp-host:587");
    });

    const res = await processRfqSubmission(
      {
        source: "simple_quote",
        product: "Silica Sand",
        quantity: "1,000 MT",
        destination: "Sohar Port",
        contactName: "Amina Hassan",
        contactEmail: "amina@glassworks.example",
      },
      null,
      deps
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
    assert.match(String(res.body.reference), /^GM-RFQ-/);
    assert.equal(createdRfqs.length, 1);
    assert.equal(updatedNotes.length, 1);
    assert.match(updatedNotes[0].notes, /\[Notification Alert\]/);
    assert.equal(auditLogs[1].metadata?.customerEmailSent, false);
    assert.equal(auditLogs[1].metadata?.salesEmailSent, false);
    assert.equal(JSON.stringify(res.body).includes("secret-smtp-host"), false);
  });

  it("rejects invalid /quote payload with 400", async () => {
    const { deps, createdRfqs } = createMockDeps(async () => ({ sent: true }));
    const res = await processRfqSubmission(
      {
        source: "simple_quote",
        product: "Urea",
        quantity: "",
        destination: "Dubai",
        contactName: "Buyer",
        contactEmail: "not-an-email",
      },
      null,
      deps
    );

    assert.equal(res.status, 400);
    assert.equal(createdRfqs.length, 0);
  });

  it("silently drops honeypot spam submissions without persisting", async () => {
    const { deps, createdRfqs } = createMockDeps(async () => ({ sent: true }));
    const res = await processRfqSubmission(
      {
        source: "simple_quote",
        product: "Chromite",
        quantity: "100 MT",
        destination: "Dubai",
        contactName: "Bot",
        contactEmail: "bot@example.com",
        website: "https://spam.example",
      },
      null,
      deps
    );

    assert.equal(res.status, 200);
    assert.equal(createdRfqs.length, 0);
  });

  it("enforces technical specifications on advanced_rfq submissions", async () => {
    const { deps, createdRfqs } = createMockDeps(async () => ({ sent: true }));
    const res = await processRfqSubmission(
      {
        source: "advanced_rfq",
        enquiryType: "Bulk Minerals & Ores",
        product: "Iron Ore",
        quantity: "10,000 MT",
        destination: "Qingdao",
        contactName: "Buyer",
        contactEmail: "buyer@example.com",
        specifications: "",
      },
      null,
      deps
    );

    assert.equal(res.status, 400);
    assert.equal(createdRfqs.length, 0);
  });
});
