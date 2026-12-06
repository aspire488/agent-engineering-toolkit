import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const sql = readdirSync("supabase/migrations")
  .filter((f) => f.endsWith(".sql"))
  .map((f) => readFileSync(join("supabase/migrations", f), "utf8"))
  .join("\n")
  .toLowerCase();

const walk = (d: string): string[] =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

describe("static security checks (not a substitute for running against a database)", () => {
  it("enables RLS on every created table", () => {
    const tables = [...sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."]+)/g)].map((m) => m[1]);
    expect(tables.length).toBeGreaterThan(0);
    for (const t of tables) {
      expect(sql, `RLS missing for ${t}`).toMatch(
        new RegExp(`alter\\s+table\\s+(?:only\\s+)?${t.replace(/\./g, "\\.")}\\s+enable\\s+row\\s+level\\s+security`),
      );
    }
  });

  it("has select/insert/update/delete policies using (select auth.uid())", () => {
    for (const op of ["select", "insert", "update", "delete"]) {
      expect(sql).toMatch(new RegExp(`create\\s+policy[^;]*for\\s+${op}[^;]*\\(\\s*select\\s+auth\\.uid\\(\\)\\s*\\)\\s*=\\s*user_id`));
    }
  });

  it("no source file references the service-role key", () => {
    const needle = "service" + "_role";
    const hits = walk("src").filter(
      (f) => !f.endsWith("security.test.ts") && readFileSync(f, "utf8").toLowerCase().includes(needle),
    );
    expect(hits).toEqual([]);
  });
});
