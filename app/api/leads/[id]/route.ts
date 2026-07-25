import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import Lead, { serializeLead } from "@/models/Lead";
import { isAdminAuthenticated } from "@/lib/adminSession";
import { LEAD_STATUSES } from "@/types/lead";

/** Admin only: update a lead's status. */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid lead id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const status = (body as Record<string, unknown> | null)?.status;
  if (typeof status !== "string" || !LEAD_STATUSES.includes(status as (typeof LEAD_STATUSES)[number])) {
    return NextResponse.json(
      { error: `Status must be one of: ${LEAD_STATUSES.join(", ")}.` },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();
    const lead = await Lead.findByIdAndUpdate(id, { status }, { new: true });

    if (!lead) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }

    return NextResponse.json({ lead: serializeLead(lead) });
  } catch (error) {
    console.error("Failed to update lead:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
