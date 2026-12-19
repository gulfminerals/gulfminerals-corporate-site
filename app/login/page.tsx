import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { LoginForm } from "@/components/AuthForms";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to the Gulf Minerals buyer portal or operations console.",
};

export default async function LoginPage() {
  const user = await getSession();
  if (user) {
    redirect(user.role === "CUSTOMER" ? "/dashboard" : "/admin");
  }

  return (
    <>
      <SiteNav />
      <main className="container">
        <LoginForm />
      </main>
      <Footer />
    </>
  );
}
