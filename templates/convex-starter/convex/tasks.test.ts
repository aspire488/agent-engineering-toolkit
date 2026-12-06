/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob(["./**/*.ts", "!./**/*.test.ts"]);
const setup = () => convexTest(schema, modules);

describe("tasks ownership", () => {
  it("rejects unauthenticated calls", async () => {
    const t = setup();
    await expect(t.mutation(api.tasks.add, { title: "x" })).rejects.toThrow(/Unauthenticated/);
    await expect(t.query(api.tasks.list, {})).rejects.toThrow(/Unauthenticated/);
  });

  it("isolates users", async () => {
    const t = setup();
    const alice = t.withIdentity({ subject: "alice", issuer: "https://test" });
    const bob = t.withIdentity({ subject: "bob", issuer: "https://test" });
    const id = await alice.mutation(api.tasks.add, { title: "  mine  " });
    expect((await alice.query(api.tasks.list, {})).map((x) => x.title)).toEqual(["mine"]);
    expect(await bob.query(api.tasks.list, {})).toEqual([]);
    await expect(bob.mutation(api.tasks.setDone, { id, done: true })).rejects.toThrow(/Not found/);
    await expect(bob.mutation(api.tasks.remove, { id })).rejects.toThrow(/Not found/);
    await alice.mutation(api.tasks.setDone, { id, done: true });
    expect((await alice.query(api.tasks.list, {}))[0].done).toBe(true);
  });

  it("rejects empty titles", async () => {
    const t = setup().withIdentity({ subject: "a", issuer: "https://test" });
    await expect(t.mutation(api.tasks.add, { title: "  " })).rejects.toThrow(/Title required/);
  });
});
