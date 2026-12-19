import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import CustomerDashboardClient from "@/components/CustomerDashboardClient";

export const metadata: Metadata = {
  title: "Buyer Portal",
  description: "View your Gulf Minerals quotation requests, orders, documents, and support tickets.",
};

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");

  const [rfqs, tickets, orders, documents] = await Promise.all([
    db.rfq.findMany({
      where: { customerId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    db.ticket.findMany({
      where: { customerId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        replies: {
          where: { internal: false },
          orderBy: { createdAt: "asc" },
        },
      },
    }),
    db.order.findMany({
      where: { OR: [{ customerId: user.id }, { customerEmail: user.email }] },
      orderBy: { createdAt: "desc" },
      include: { events: { orderBy: { createdAt: "desc" } } },
    }),
    db.document.findMany({
      where: { customerId: user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <>
      <SiteNav />
      <main className="container section compact">
        <CustomerDashboardClient
          user={{
            name: user.name,
            email: user.email,
            company: user.company,
            phone: user.phone,
          }}
          rfqs={rfqs.map((r) => ({
            ...r,
            createdAt: r.createdAt.toISOString(),
          }))}
          tickets={tickets.map((t) => ({
            ...t,
            createdAt: t.createdAt.toISOString(),
            replies: t.replies.map((rep) => ({
              id: rep.id,
              author: rep.author,
              message: rep.message,
              createdAt: rep.createdAt.toISOString(),
            })),
          }))}
          orders={orders.map((o) => ({
            ...o,
            createdAt: o.createdAt.toISOString(),
            events: o.events.map((e) => ({
              ...e,
              createdAt: e.createdAt.toISOString(),
            })),
          }))}
          documents={documents.map((d) => ({
            id: d.id,
            title: d.title,
            docType: d.docType,
            fileName: d.fileName,
            sizeBytes: d.sizeBytes,
            createdAt: d.createdAt.toISOString(),
          }))}
        />
      </main>
      <Footer />
    </>
  );
}
