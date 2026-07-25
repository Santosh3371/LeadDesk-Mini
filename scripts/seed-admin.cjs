#!/usr/bin/env node
// One-time (re-runnable) script to create or update the admin account used
// to sign in at /login. Run with: npm run seed:admin
//
// Reads MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD (and optional DNS_SERVERS)
// from .env.local. ADMIN_PASSWORD is only ever used here to compute a
// bcrypt hash — the plaintext is never stored, and the app never reads
// ADMIN_PASSWORD again after seeding.

const fs = require("fs");
const path = require("path");

function loadEnvLocal() {
  const envPath = path.join(__dirname, "..", ".env.local");
  const content = fs.readFileSync(envPath, "utf8");
  const env = {};
  for (const line of content.split("\n")) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) env[match[1]] = match[2].trim();
  }
  return env;
}

async function main() {
  let env;
  try {
    env = loadEnvLocal();
  } catch {
    console.error("Could not read .env.local. Copy .env.local.example to .env.local first.");
    process.exit(1);
  }

  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, DNS_SERVERS } = env;

  if (!MONGODB_URI) {
    console.error("MONGODB_URI is not set in .env.local.");
    process.exit(1);
  }
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("ADMIN_EMAIL and ADMIN_PASSWORD must both be set in .env.local before seeding.");
    process.exit(1);
  }
  if (ADMIN_PASSWORD.length < 8) {
    console.error("ADMIN_PASSWORD should be at least 8 characters.");
    process.exit(1);
  }

  // Must run before `require("mongoose")` — see scripts/dns-preload.cjs for why.
  if (DNS_SERVERS) {
    const servers = DNS_SERVERS.split(",").map((server) => server.trim()).filter(Boolean);
    if (servers.length > 0) {
      require("dns").setServers(servers);
    }
  }

  const mongoose = require("mongoose");
  const bcrypt = require("bcryptjs");

  const AdminSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  });
  const Admin = mongoose.models.Admin || mongoose.model("Admin", AdminSchema);

  await mongoose.connect(MONGODB_URI);

  const email = ADMIN_EMAIL.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const admin = await Admin.findOneAndUpdate(
    { email },
    { $set: { passwordHash }, $setOnInsert: { email, createdAt: new Date() } },
    { upsert: true, returnDocument: "after" }
  );

  console.log(`Admin account ready: ${admin.email}`);
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((error) => {
  console.error("Seeding failed:", error.message);
  process.exit(1);
});
