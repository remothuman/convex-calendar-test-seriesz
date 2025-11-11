import { paginationOptsValidator } from "convex/server";
import { query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { getFollowedShows } from "./followed";

export const getByAirdatePaginated = query({
    // ????
    args: {
        airDate: v.string(), // YYYY-MM-DD - keep this consistent to allow for caching to work
        paginationOpts: paginationOptsValidator,
    },
    handler: async (ctx, args) => {
        const { startDateNum, endDateNum } = convertToDateNums(args.airDate);

        const episodesRes = await ctx.db
            .query("episodes")
            .withIndex("by_airDateNumeric", (q) =>
                q
                    .gte("airDateNumeric", startDateNum)
                    .lte("airDateNumeric", endDateNum),
            )
            // .collect();
            .paginate(args.paginationOpts);

        const episodes = episodesRes.page;

        const userFollowedShowIds = (await getFollowedShows(ctx)) || [];

        // get associated shows
        const showIds = new Set(episodes.map((e) => e.showTmdbId)).union(
            new Set(userFollowedShowIds),
        );
        const shows = [];
        for (const showId of showIds) {
            const show = await ctx.db
                .query("shows")
                .withIndex("by_tmdbId", (q) => q.eq("tmdbId", showId))
                .unique();
            if (show) {
                shows.push(show);
            }
        }

        // Sort episodes based on show popularity
        let sortedEpisodes = [...episodes];
        // Create a map of show popularity for quick lookup
        const showPopularityMap = new Map();
        shows.forEach((show) => {
            if (show) {
                showPopularityMap.set(
                    show.tmdbId,
                    show.tmdbData?.popularity || 0,
                );
            }
        });

        sortedEpisodes.sort((a, b) => {
            const aPopularity = showPopularityMap.get(a.showTmdbId) || 0;
            const bPopularity = showPopularityMap.get(b.showTmdbId) || 0;
            return bPopularity - aPopularity; // Descending order (highest first)
        });

        return {
            ...episodesRes,
            // page: {
            //     episodes: sortedEpisodes,
            //     shows: shows,
            // }
        };
    },
});

function convertToDateNums(airDate: string) {
    const parseDateForQuery = (dateInput: string) => {
        const dateString = dateInput.toString();
        const [year, month, day] = dateString.split("-").map(Number);
        return new Date(Date.UTC(year, month - 1, day));
    };

    const startDate = parseDateForQuery(airDate);
    const endDate = parseDateForQuery(airDate);

    startDate.setUTCHours(0, 0, 0, 0);
    endDate.setUTCHours(23, 59, 59, 999);
    const startDateNum = startDate.getTime();
    const endDateNum = endDate.getTime();
    return { startDateNum, endDateNum };
}

// // WIP

// export const testQuery = query({
//     args: {
//         input: v.string(),
//     },
//     handler: async (ctx, args) => {
//         return args.input;
//     },
// });

// // todo: maybe make paginated query
// /**
//  *
//  * startData and endDate should be formatted YYYY-MM-DD
//  *
//  * TODO: test and make sure the timezone is consistent. query without time just 10-17 - 10-19 eg -- should be inclusive of both. make sure it lines up with where we convert 10-17 to timestamp
// */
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
