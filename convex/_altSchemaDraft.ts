// import { defineSchema, defineTable } from "convex/server";
// import { v } from "convex/values";

// export default defineSchema({
//   // ============================================================
//   // 📺 SHOWS
//   // ------------------------------------------------------------
//   // TMDB endpoint:
//   //   GET https://api.themoviedb.org/3/tv/{tv_id}
//   //   (Example: https://api.themoviedb.org/3/tv/1396)
//   // ============================================================
//   shows: defineTable({
//     tmdbId: v.number(), // TMDB show ID
//     name: v.string(),
//     overview: v.optional(v.string()),
//     firstAirDate: v.optional(v.string()), // YYYY-MM-DD
//     lastAirDate: v.optional(v.string()),
//     numberOfSeasons: v.optional(v.number()),
//     numberOfEpisodes: v.optional(v.number()),
//     popularity: v.optional(v.number()),
//     voteAverage: v.optional(v.number()),
//     voteCount: v.optional(v.number()),
//     posterPath: v.optional(v.string()),
//     backdropPath: v.optional(v.string()),
//     homepage: v.optional(v.string()),
//     status: v.optional(v.string()), // e.g., "Returning Series"
//     originalLanguage: v.optional(v.string()),
//     genres: v.optional(v.array(v.object({ id: v.number(), name: v.string() }))),
//     syncStatus: v.optional(v.union(v.literal("partial"), v.literal("full"))),
//     lastSyncedAt: v.optional(v.number()), // timestamp (ms)
//   }).index("by_tmdbId", ["tmdbId"]),

//   // ============================================================
//   // 📦 SEASONS
//   // ------------------------------------------------------------
//   // TMDB endpoint:
//   //   GET https://api.themoviedb.org/3/tv/{tv_id}/season/{season_number}
//   //   (Example: https://api.themoviedb.org/3/tv/1396/season/1)
//   // ============================================================
//   seasons: defineTable({
//     showId: v.id("shows"),
//     tmdbId: v.number(), // TMDB season ID (from the season object)
//     seasonNumber: v.number(),
//     name: v.optional(v.string()),
//     overview: v.optional(v.string()),
//     airDate: v.optional(v.string()),
//     posterPath: v.optional(v.string()),
//     episodeCount: v.optional(v.number()),
//     lastSyncedAt: v.optional(v.number()),
//   })
//     .index("by_show", ["showId"])
//     .index("by_tmdbId", ["tmdbId"]),

//   // ============================================================
//   // 🎬 EPISODES
//   // ------------------------------------------------------------
//   // TMDB endpoint:
//   //   GET https://api.themoviedb.org/3/tv/{tv_id}/season/{season_number}/episode/{episode_number}
//   //   (Example: https://api.themoviedb.org/3/tv/1396/season/1/episode/1)
//   // ============================================================
//   episodes: defineTable({
//     seasonId: v.id("seasons"),
//     tmdbId: v.number(), // TMDB episode ID
//     episodeNumber: v.number(),
//     name: v.optional(v.string()),
//     overview: v.optional(v.string()),
//     airDate: v.optional(v.string()),
//     runtime: v.optional(v.number()),
//     stillPath: v.optional(v.string()),
//     voteAverage: v.optional(v.number()),
//     voteCount: v.optional(v.number()),
//     lastSyncedAt: v.optional(v.number()),
//   })
//     .index("by_season", ["seasonId"])
//     .index("by_tmdbId", ["tmdbId"]),

//   // ============================================================
//   // 👤 USER SHOW STATUS (may add)
//   // ============================================================
//   // 

//   // ============================================================
//   // 📅 USER SEASON STATUS
//   // ------------------------------------------------------------
//   // Tracks a user’s progress on a specific season
//   // ============================================================
//   userSeasonStatus: defineTable({
//     userId: v.id("users"),
//     seasonId: v.id("seasons"),
//     status: v.union(
//       v.literal("interested"),
//       v.literal("watching"),
//       v.literal("watched")
//     ),
//     updatedAt: v.number(),
//   })
//     .index("by_user_and_season", ["userId", "seasonId"])
//     .index("by_season", ["seasonId"]),

//   // ============================================================
//   // 🎞️ USER EPISODE STATUS
//   // ------------------------------------------------------------
//   // Tracks whether a user has watched or marked interest in
//   // a specific episode
//   // ============================================================
//   userEpisodeStatus: defineTable({
//     userId: v.id("users"),
//     episodeId: v.id("episodes"),
//     status: v.union(v.literal("interested"), v.literal("watched")),
//     updatedAt: v.number(),
//   })
//     .index("by_user_and_episode", ["userId", "episodeId"])
//     .index("by_episode", ["episodeId"]),

//   // ============================================================
//   // ✍️ REVIEWS
//   // ------------------------------------------------------------
//   // Optional: user reviews or ratings for a show/season/episode
//   // ============================================================
//   // reviews: defineTable({
//   //   userId: v.id("users"),
//   //   showId: v.optional(v.id("shows")),
//   //   seasonId: v.optional(v.id("seasons")),
//   //   episodeId: v.optional(v.id("episodes")),
//   //   rating: v.optional(v.number()), // 1–10
//   //   text: v.optional(v.string()),
//   //   createdAt: v.number(),
//   //   updatedAt: v.number(),
//   // })
//   //   .index("by_user", ["userId"])
//   //   .index("by_show", ["showId"])
//   //   .index("by_season", ["seasonId"])
//   //   .index("by_episode", ["episodeId"]),

//   // ============================================================
//   // 🙍 USERS
//   // ------------------------------------------------------------
//   // Local user identity table for linking user actions
//   // ============================================================
//   users: defineTable({
//     username: v.string(),
//     displayName: v.optional(v.string()),
//     avatarUrl: v.optional(v.string()),
//   }).index("by_username", ["username"]),
// });
