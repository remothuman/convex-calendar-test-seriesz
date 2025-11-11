import { paginationOptsValidator } from "convex/server";
import { query, QueryCtx } from "./_generated/server";
import { v } from "convex/values";

//  note only queries called by actions/clients are cached sadly not other queries although they might have added that idk (its according to kapa ai referencing convex team member discord messages)

export const getStartingDataForMonth = query({
    args: {
        month: v.string(), // YYYY-MM
    },
    handler: async (ctx, args) => {
        return null;

        // for every day in the month, query the top 5 episodes (by show popularity)

        // should maybe add this as data and then as an index huh.
    },
});
// or actually not having even number each day could be fine too

// todo: maybe we should change this to just input month, then we calculate relevant dates, so its more restricted. I don't want someone dossing me calling this costing me bandwidth and stuff. then maybe we do not support month > 2 years around present. so theres only 48 possible valid params that do work and it will get cached.
export const getByAirdateRange = query({
    args: {
        startDate: v.string(), // YYYY-MM-DD
        endDate: v.string(), // YYYY-MM-DD
    },
    handler: async (ctx, args) => {
        const episodes = await getEpisodesByAirdateRange(
            ctx,
            args.startDate,
            args.endDate,
        );
        // maybe: filter out only the top 5 per ech day, add a loadMore function

        // get associated shows (need for show name, other data)
        const showIds = new Set(episodes.map((e) => e.showTmdbId));
        const shows = await getShows(ctx, showIds);

        // maybe: sort episodes by airdate and/or show popularity &/or filter out only the top 5 shows per day

        return {
            episodes: episodes,
            shows: shows,
        };
    },
});

async function getEpisodesByAirdateRange(
    ctx: QueryCtx,
    startDate: string,
    endDate: string,
    leewayHours: number = 24,
) {
    // query helper
    const leewayMS = leewayHours * 60 * 60 * 1000;
    const startDateNum =
        new Date(`${startDate}T00:00:00.000Z`).getTime() - leewayMS;
    const endDateNum =
        new Date(`${endDate}T23:59:59.999Z`).getTime() + leewayMS;
    const episodes = await ctx.db
        .query("episodes")
        .withIndex("by_airDateNumeric", (q) =>
            q
                .gte("airDateNumeric", startDateNum)
                .lte("airDateNumeric", endDateNum),
        )
        .collect();
    return episodes;
}
async function getShows(ctx: QueryCtx, showIds: Iterable<number>) {
    // query helper
    const shows = [];
    for (const showId of showIds) {
        const show = await ctx.db
            .query("shows")
            .withIndex("by_tmdbId", (q) => q.eq("tmdbId", showId))
            .unique();
        if (show) {
            shows.push(show);
        } else {
            console.log(`Show ${showId} not found`);
        }
    }
    return shows;
}

// export const getByAirdate = query({
//     args: {
//         startDate: v.string(),
//         endDate: v.string(),
//         sortBy: v.optional(v.union(v.literal("showPopularity"), v.literal("airDate"))),
//     },
//     handler: async (ctx, args) => {
//         // Handle 'today' value and parse date strings as UTC to avoid timezone issues
//         const parseDateForQuery = (dateInput: string) => {
//             // if (dateInput === 'today') {
//             //     // Use current date in UTC
//             //     const now = new Date();
//             //     return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
//             // }

//             const dateString = dateInput.toString();
//             const [year, month, day] = dateString.split('-').map(Number);
//             return new Date(Date.UTC(year, month - 1, day));
//         };

//         const startDate = parseDateForQuery(args.startDate);
//         const endDate = parseDateForQuery(args.endDate);

//         startDate.setUTCHours(0, 0, 0, 0);
//         endDate.setUTCHours(23, 59, 59, 999);
//         const startDateNum = startDate.getTime();
//         const endDateNum = endDate.getTime();

//         const episodes =  await ctx.db
//             .query("episodes")
//             .withIndex("by_airDateNumeric", (q) =>
//                 q
//                     .gte("airDateNumeric", startDateNum)
//                     .lte("airDateNumeric", endDateNum)
//             )
//             .collect();

//         // get associated shows
//         const showIds = new Set(episodes.map((e) => e.showTmdbId));
//         const shows = [];
//         for (const showId of showIds) {
//             const show = await ctx.db.query("shows").withIndex("by_tmdbId", (q) => q.eq("tmdbId", showId)).unique();
//             if (show) {
//                 shows.push(show);
//             }
//         }

//         // Sort episodes based on show popularity if requested
//         let sortedEpisodes = [...episodes];
//         if (args.sortBy === "showPopularity") {
//             // Create a map of show popularity for quick lookup
//             const showPopularityMap = new Map();
//             shows.forEach(show => {
//                 if (show) {
//                     showPopularityMap.set(show.tmdbId, show.tmdbData?.popularity || 0);
//                 }
//             });

//             sortedEpisodes.sort((a, b) => {
//                 const aPopularity = showPopularityMap.get(a.showTmdbId) || 0;
//                 const bPopularity = showPopularityMap.get(b.showTmdbId) || 0;
//                 return bPopularity - aPopularity; // Descending order (highest first)
//             });
//         }
//         // Default sortBy is "airDate" or undefined, so we keep the original order from the database

//         return {
//             test: "test999",
//             episodes: sortedEpisodes,
//             shows: shows,
//         }
//     },
// })
