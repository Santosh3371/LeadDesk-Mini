import mongoose, { Schema, type Document, type Model } from "mongoose";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "@/types/lead";

export interface LeadDocument extends Document {
  name: string;
  email: string;
  budget: string;
  message: string;
  status: LeadStatus;
  createdAt: Date;
}

const LeadSchema = new Schema<LeadDocument>({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  budget: { type: String, required: true, trim: true, maxlength: 100 },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  status: {
    type: String,
    enum: LEAD_STATUSES,
    default: "New",
  },
  createdAt: { type: Date, default: Date.now },
});

LeadSchema.index({ createdAt: -1 });

const LeadModel: Model<LeadDocument> =
  mongoose.models.Lead || mongoose.model<LeadDocument>("Lead", LeadSchema);

export default LeadModel;

export function serializeLead(doc: LeadDocument): Lead {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    budget: doc.budget,
    message: doc.message,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
  };
}
