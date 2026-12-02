/**
 * Creates (or refreshes) a local, file-backed PGlite database with synthetic data.
 * Usage: npm run db:seed:pglite [-- --env=demo] [-- --reset]
 * The database lives in .data/ (git-ignored). Synthetic data only.
 */
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { generateSyntheticDataset } from "@ncci/synthetic-data";
import { assertEnvironmentDataPolicy, migrate, seedReference, seedSynthetic, setEnvironment, type EnvironmentName } from "../src/index.ts";

const args = new Map(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=") as [string, string]));
const env = (args.get("env") ?? "local") as EnvironmentName;
if (env === "production" || env === "staging") throw new Error("This script only creates local or demo databases.");

const dir = join(process.cwd(), ".data", `ncci-${env}.pglite`);
if (args.has("reset") && existsSync(dir)) rmSync(dir, { recursive: true, force: true });
mkdirSync(join(process.cwd(), ".data"), { recursive: true });

const db = new PGlite(dir);
const applied = await migrate(db);
await setEnvironment(db, env);
await seedReference(db);
const facilities = (await db.query<{ n: number }>("select count(*)::int as n from core.facility")).rows[0]!.n;
if (facilities === 0) await seedSynthetic(db, generateSyntheticDataset());
await assertEnvironmentDataPolicy(db);
console.log(`Database ready at ${dir} (env=${env}); migrations applied now: ${applied.join(", ") || "none"}.`);
await db.close();
