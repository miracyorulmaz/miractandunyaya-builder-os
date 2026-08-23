import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { rootDirectory } from "../config.mjs";
import { requireDatabase } from "./script-runtime.mjs";

const sql = await requireDatabase();
const source = await readFile(resolve(rootDirectory, "apps/api/db/001-initial.sql"), "utf8");
const statements = source.split(/;\s*(?:\r?\n|$)/u).map((statement) => statement.trim()).filter(Boolean);
for (const statement of statements) await sql.query(statement);
console.log(`Applied ${statements.length} database statements.`);
