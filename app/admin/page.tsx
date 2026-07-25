import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/adminSession";
import { connectToDatabase } from "@/lib/db";
import Lead, { serializeLead } from "@/models/Lead";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard — LeadDesk Mini",
};

export default async function AdminPage() {
  // proxy.ts already gates this route; re-checking here follows Next.js's
  // guidance to never rely on proxy/middleware as the sole auth boundary.
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  await connectToDatabase();
  const leads = await Lead.find().sort({ createdAt: -1 });

  return (
    <div className="min-h-full">
      <AdminDashboard initialLeads={leads.map(serializeLead)} />
    </div>
  );
}
