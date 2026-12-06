import { v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { cleanTitle } from "./lib";

// Ownership is enforced here, on the server. Client-supplied owner ids are never trusted.
async function requireOwner(ctx: QueryCtx | MutationCtx): Promise<string> {
  const identity = await ctx.auth.getUserIdentity();
  if (identity === null) throw new Error("Unauthenticated: configure an auth provider and sign in.");
  return identity.tokenIdentifier;
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    const owner = await requireOwner(ctx);
    return await ctx.db.query("tasks").withIndex("by_owner", (q) => q.eq("owner", owner)).order("desc").collect();
  },
});

export const add = mutation({
  args: { title: v.string() },
  handler: async (ctx, { title }) => {
    const owner = await requireOwner(ctx);
    const clean = cleanTitle(title);
    if (!clean) throw new Error("Title required");
    return await ctx.db.insert("tasks", { owner, title: clean, done: false });
  },
});

export const setDone = mutation({
  args: { id: v.id("tasks"), done: v.boolean() },
  handler: async (ctx, { id, done }) => {
    const owner = await requireOwner(ctx);
    const task = await ctx.db.get(id);
    if (!task || task.owner !== owner) throw new Error("Not found");
    await ctx.db.patch(id, { done });
  },
});

export const remove = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, { id }) => {
    const owner = await requireOwner(ctx);
    const task = await ctx.db.get(id);
    if (!task || task.owner !== owner) throw new Error("Not found");
    await ctx.db.delete(id);
  },
});
