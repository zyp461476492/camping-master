import fs from "node:fs";
import path from "node:path";

const html = fs.readFileSync("dist/index.html", "utf8");
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
  .map((m) => m[1])
  .filter((u) => !u.startsWith("http"));

let ok = true;
for (const r of refs) {
  const p = path.join("dist", r);
  if (!fs.existsSync(p)) {
    console.log("MISSING:", r);
    ok = false;
  } else {
    console.log("OK:", r);
  }
}
process.exit(ok ? 0 : 1);
