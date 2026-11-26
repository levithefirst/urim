// Loads web/.env.local into process.env for command-line scripts (Next.js does this itself).
import { existsSync, readFileSync } from "node:fs";
const file = new URL("../.env.local", import.meta.url);
if (existsSync(file)) {
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
