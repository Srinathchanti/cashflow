// CashFlow smoke tests — static sanity checks, no app execution.
// Run: node tests/smoke.test.mjs
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");
let failures = 0;
function check(name, ok) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) failures++;
}

const index = read("index.html");
const landing = read("landing.html");

// Auth / account safety markers
check("password minimum is 10 (signup + reset)", (index.match(/length < 10/g) || []).length >= 2);
check("no 6-character password rule remains", !/length < 6/.test(index));
check("privacy policy linked from app", index.includes("/privacy.html"));
check("terms linked from app", index.includes("/terms.html"));
check("delete-account UI present", index.includes("cfDeleteAccount"));
check("onboarding sample-data present", index.includes("cfAddSampleData") && index.includes("[Sample]"));

// Secrets hygiene
check("no service_role key/string in index", !/service_role/i.test(index));
check("no sb_secret key in index", !/sb_secret_/.test(index));
check("only publishable Supabase key present", /sb_publishable_/.test(index));

// Every external script tag carries SRI; lazy libs keep their digests too
const scriptTags = index.match(/<script src="https:[^"]+"[^>]*>/g) || [];
check("external scripts exist", scriptTags.length >= 2);
check("all external scripts have SRI integrity", scriptTags.every((t) => /integrity="sha(256|384|512)-/.test(t)));
check("lazy export libs keep SRI digests", (index.match(/integrity:"sha(256|384|512)-/g) || []).length >= 4);
check("heavy libs are lazy-loaded, not static", !/<script src="[^"]*(papaparse|xlsx|jspdf)/i.test(index));

// XSS helper
check("esc() escaping helper present", /function esc\(s\)/.test(index));

// Landing front door + auth-hash forwarding
check("landing forwards auth hash to /app", landing.includes("access_token") && landing.includes('"/app"'));
check("landing CTAs point to /app", (landing.match(/href="\/app"/g) || []).length >= 2);
check("support email is real (no placeholder)", !read("privacy.html").includes("support@example.com") && !read("terms.html").includes("support@example.com"));

// Config files parse and route correctly
const vercel = JSON.parse(read("vercel.json"));
const rewrites = Object.fromEntries((vercel.rewrites || []).map((r) => [r.source, r.destination]));
check("vercel rewrite / -> landing", rewrites["/"] === "/landing.html");
check("vercel rewrite /app -> index", rewrites["/app"] === "/index.html");
const csp = JSON.stringify(vercel.headers || []);
check("CSP header present", csp.includes("Content-Security-Policy"));
check("HSTS header present", csp.includes("Strict-Transport-Security"));
const manifest = JSON.parse(read("manifest.json"));
check("manifest start_url is /app", manifest.start_url === "/app");
for (const f of ["privacy.html", "terms.html", "landing.html", "favicon.svg", "robots.txt", "SECURITY.md", "supabase/delete_account.sql"]) {
  check(`exists: ${f}`, existsSync(join(root, f)));
}

if (failures) {
  console.error(`\n${failures} smoke check(s) failed`);
  process.exit(1);
}
console.log("\nAll smoke checks passed");
