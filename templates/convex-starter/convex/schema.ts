import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  tasks: defineTable({
    // identity.tokenIdentifier of the owner (unique across auth providers)
    owner: v.string(),
    title: v.string(),
    done: v.boolean(),
  }).index("by_owner", ["owner"]),
});
