import type { Metadata } from "next";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin Login — LeadDesk Mini",
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center px-4">
      <div className="glass-panel animate-fade-in-up w-full max-w-sm p-8">
        <h1 className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-xl font-semibold text-transparent">
          Admin Sign In
        </h1>
        <p className="mt-1 text-sm text-gray-500">Sign in with your admin credentials to view leads.</p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
