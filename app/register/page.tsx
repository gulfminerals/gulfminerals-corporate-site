import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { RegisterForm } from "@/components/AuthForms";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create Buyer Account",
  description: "Register for a Gulf Minerals buyer portal account.",
};

export default async function RegisterPage() {
  const user = await getSession();
  if (user) {
    redirect(user.role === "CUSTOMER" ? "/dashboard" : "/admin");
  }

  return (
    <>
      <SiteNav />
      <main className="container">
        <RegisterForm />
      </main>
      <Footer />
    </>
  );
}
