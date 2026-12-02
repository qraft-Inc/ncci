/** Applies migrations to the local PGlite database (.data/ncci-local.pglite). */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { migrate } from "../src/index.ts";

mkdirSync(join(process.cwd(), ".data"), { recursive: true });
const db = new PGlite(join(process.cwd(), ".data", "ncci-local.pglite"));
console.log("Applied:", (await migrate(db)).join(", ") || "nothing (up to date)");
await db.close();
