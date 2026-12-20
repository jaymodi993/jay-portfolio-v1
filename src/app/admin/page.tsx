import { isAdminAuthenticated } from "@/lib/auth";
import { getEnvStatus, getSiteDataFresh } from "@/lib/store";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminShell from "@/components/admin/AdminShell";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const env = getEnvStatus();

  if (!authed) {
    return <AdminLogin passwordConfigured={env.adminPassword} mode={env.mode} />;
  }

  const data = await getSiteDataFresh();
  return <AdminShell initialData={data} env={env} />;
}
