import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { ADMIN_SESSION_COOKIE, verifySessionToken, type SessionPayload } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import Admin from "@/models/Admin";

/**
 * Route handlers and Server Components must check this themselves rather
 * than trust proxy.ts alone — a matcher change could silently drop coverage.
 */
export async function getAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

/**
 * Looks up the admin by email and compares the bcrypt hash. Returns the
 * admin's email on success, or null on any failure (unknown email, wrong
 * password) — callers should show the same generic error either way so the
 * response doesn't reveal whether an email is registered.
 */
export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<string | null> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) return null;

  await connectToDatabase();
  const admin = await Admin.findOne({ email: normalizedEmail });
  if (!admin) return null;

  const isMatch = await bcrypt.compare(password, admin.passwordHash);
  return isMatch ? admin.email : null;
}
