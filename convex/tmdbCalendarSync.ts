import {
    action,
    internalMutation,
    internalAction,
    MutationCtx,
    ActionCtx,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { fetchJSONOrThrow, omit } from "./utils";
import * as z from "zod";

// export const updateAiringShowsPublic = action({
//     args: {
//         startDate: v.union(v.number(), v.string()), // to be passed into new Date()
//         endDate: v.union(v.number(), v.string()),
//     },
//     handler: async (ctx, args) => {
//         await ctx.runAction(internal.tmdbCalendarSync.updateAiringShows, {...args, maxSeasons: 1, maxPages: 1});
//     },
// });

export const updateAiringShows = internalAction({
    args: {
        startDate: v.union(v.number(), v.string()), // to be passed into new Date()
        endDate: v.union(v.number(), v.string()),
        maxSeasons: v.optional(v.number()),
        maxPages: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        console.log("triggered airing shows update!")
        // return "out of order"
        const BASE_URL = `https://api.themoviedb.org/3`;
        const api_key = process.env.TMDB_API_KEY;

        const startDate = dateToDateString(new Date(args.startDate));
        const endDate = dateToDateString(new Date(args.endDate));

        const url = `${BASE_URL}/discover/tv?api_key=${api_key}&air_date.gte=${startDate}&air_date.lte=${endDate}&sort_by=popularity.desc`;

        let page = 1;
        while (true) {
            let res = DiscoverResponse.parse(await fetchJSONOrThrow(`${url}&page=${page}`));
            for (const show of res.results) {
                // consider skipping show
                if (show?.original_language && !show.original_language.includes("en")) {
                    console.log("Skipping show for not being originally in english: ", show.id, show?.name);
                    continue;
                }

                console.log("Adding show: ", show.id, show?.name);
                await ctx.runAction(internal.tmdbSync.addShowToDb, {
                    tmdbId: show.id,
                    maxSeasons: args.maxSeasons || 3,
                });
                // awaiting because convex reccomends it, and we also don't want to get rate limited on tmdb, and fast timing is not important for this task

                // // maybe schedule action then we will not time out if we have a million shows
                // await ctx.scheduler.runAfter(1, internal.tmdbSync.addShowToDb, {
                //     tmdbId: show.id,
                //     // maxSeasons: 1
                // });
                // on the other hand more actions = more $$ / faster approaching limits
            }
            console.log("added page", res.page);
            page++;
            if (page > res.total_pages || (args.maxPages && page > args.maxPages)) {
                break;
            }
        }
    },
});

const DiscoverResponse = z.object({
    page: z.number(),
    total_results: z.number(),
    total_pages: z.number(),
    results: z.array(
        z.looseObject({
            id: z.number(),
            languages: z.array(z.string()).nullish(),
            original_language: z.string().nullish(),
        })
    ),
});

function dateToDateString(date: Date) {
    return date.toISOString().split("T")[0];
}
