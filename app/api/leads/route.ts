import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Lead, { serializeLead } from "@/models/Lead";
import { hasErrors, validateLeadForm } from "@/lib/validation";
import { isAdminAuthenticated } from "@/lib/adminSession";

/** Public: create a lead from the landing page form. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { name, email, budget, message } = body as Record<string, unknown>;
  const values = {
    name: typeof name === "string" ? name : "",
    email: typeof email === "string" ? email : "",
    budget: typeof budget === "string" ? budget : "",
    message: typeof message === "string" ? message : "",
  };

  // Never trust the client: re-run the same validation rules server-side.
  const errors = validateLeadForm(values);
  if (hasErrors(errors)) {
    return NextResponse.json({ error: "Validation failed.", fieldErrors: errors }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const lead = await Lead.create({
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      budget: values.budget.trim(),
      message: values.message.trim(),
    });

    return NextResponse.json({ lead: serializeLead(lead) }, { status: 201 });
  } catch (error) {
    console.error("Failed to create lead:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

/** Admin only: list all leads, newest first. */
export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const leads = await Lead.find().sort({ createdAt: -1 });
    return NextResponse.json({ leads: leads.map(serializeLead) });
  } catch (error) {
    console.error("Failed to fetch leads:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
