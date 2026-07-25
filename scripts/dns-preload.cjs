// Preloaded via `node --require` before any other module (including the
// mongodb driver) loads, so dns.setServers() takes effect in time. Some
// Windows setups (VPNs, virtual adapters) leave Node's DNS resolver pointed
// at a non-functional 127.0.0.1, breaking mongodb+srv:// SRV lookups.
// Opt-in only: reads DNS_SERVERS straight out of .env.local, since Next's
// own .env loading hasn't run yet at this point.
const fs = require("fs");
const path = require("path");

try {
  const envPath = path.join(__dirname, "..", ".env.local");
  const content = fs.readFileSync(envPath, "utf8");
  const match = content.match(/^DNS_SERVERS=(.*)$/m);
  if (match) {
    const servers = match[1]
      .trim()
      .split(",")
      .map((server) => server.trim())
      .filter(Boolean);
    if (servers.length > 0) {
      require("dns").setServers(servers);
      console.log("[dns-preload] Using custom DNS servers:", servers);
    }
  }
} catch {
  // .env.local may not exist yet (e.g. first run before setup) — ignore.
}
