import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface AdminDocument extends Document {
  email: string;
  passwordHash: string;
  createdAt: Date;
}

const AdminSchema = new Schema<AdminDocument>({
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 254 },
  // bcrypt hash only — the plaintext password is never persisted.
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const AdminModel: Model<AdminDocument> =
  mongoose.models.Admin || mongoose.model<AdminDocument>("Admin", AdminSchema);

export default AdminModel;
