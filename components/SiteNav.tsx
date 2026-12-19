import { getSession } from "@/lib/auth";
import { siteConfig } from "@/lib/config";
import SiteNavClient from "@/components/SiteNavClient";

export default async function SiteNav({ brand }: { brand?: string }) {
  const user = await getSession();
  return (
    <SiteNavClient
      brand={brand || siteConfig.name}
      user={user ? { name: user.name, role: user.role } : null}
    />
  );
}
