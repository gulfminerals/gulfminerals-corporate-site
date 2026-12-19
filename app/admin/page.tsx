import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { db } from "@/lib/db";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import AdminConsoleClient from "@/components/AdminConsoleClient";

export const metadata: Metadata = {
  title: "Operations Console",
  description: "Gulf Minerals staff CRM, RFQ pipeline, supplier review, orders, CMS, and analytics.",
};

export default async function AdminPage() {
  const user = await requireStaff();
  if (!user) redirect("/login");

  const isAdmin = user.role === "ADMIN";

  const [rfqs, tickets, suppliers, products, orders, documents, users, auditLogs] = await Promise.all([
    db.rfq.findMany({ orderBy: { createdAt: "desc" }, take: 150 }),
    db.ticket.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
      include: { replies: { orderBy: { createdAt: "asc" } } },
    }),
    db.supplier.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    db.product.findMany({
      orderBy: { sortOrder: "asc" },
      include: { specifications: { orderBy: { sortOrder: "asc" } } },
    }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    db.document.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    db.user.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, company: true, role: true, createdAt: true },
      take: 200,
    }),
    isAdmin ? db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 }) : Promise.resolve([]),
  ]);

  const staffList = users
    .filter((u) => ["ADMIN", "SALES", "SUPPORT"].includes(u.role))
    .map((u) => ({ id: u.id, name: u.name, role: u.role }));

  return (
    <>
      <SiteNav />
      <main className="container section compact">
        <AdminConsoleClient
          currentUser={{ id: user.id, name: user.name, role: user.role }}
          staffList={staffList}
          rfqs={rfqs.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))}
          tickets={tickets.map((t) => ({
            ...t,
            createdAt: t.createdAt.toISOString(),
            replies: t.replies.map((rep) => ({ ...rep, createdAt: rep.createdAt.toISOString() })),
          }))}
          suppliers={suppliers.map((s) => ({ ...s, createdAt: s.createdAt.toISOString() }))}
          products={products}
          orders={orders.map((o) => ({ ...o, createdAt: o.createdAt.toISOString() }))}
          documents={documents.map((d) => ({ ...d, createdAt: d.createdAt.toISOString() }))}
          users={users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() }))}
          auditLogs={auditLogs.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() }))}
        />
      </main>
      <Footer />
    </>
  );
}
