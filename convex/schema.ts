import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
    shows: defineTable({
        tmdbId: v.number(),
        tmdbData: v.record(v.string(), v.any()),
        lastSyncedAt: v.number(),
    }).index("by_tmdbId", ["tmdbId"]),

    seasons: defineTable({
        tmdbId: v.number(),
        tmdbData: v.record(v.string(), v.any()), // omitting episodes. to get episodes in a season will have to query episodes table
        showTmdbId: v.number(),

        lastSyncedAt: v.number(),
    })
        .index("by_showId", ["showTmdbId"])
        .index("by_tmdbId", ["tmdbId"]),

    episodes: defineTable({
        tmdbId: v.number(),
        tmdbData: v.record(v.string(), v.any()), // original tmdb data has long cast/crew descriptions. Skipping for now.
        seasonTmdbId: v.number(),
        showTmdbId: v.number(),
        airDate: v.optional(v.union(v.string(), v.null())), // only precise to the day!
        airDateNumeric: v.optional(v.number()),
        lastSyncedAt: v.number(),
    })
        .index("by_show_season", ["showTmdbId", "seasonTmdbId"])
        .index("by_tmdbId", ["tmdbId"])
        .index("by_airDateString", ["airDate"])
        .index("by_airDateNumeric", ["airDateNumeric"]),

    ...authTables,

    userShowFollows: defineTable({
        userId: v.id("users"),
        showId: v.number(),
    }).index("by_userShow", ["userId", "showId"]),
});
