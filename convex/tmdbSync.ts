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
import { z } from "zod";

// maybe the transaction should be at the season level instead of the show level...
export const addShowToDb = internalAction({
    args: {
        tmdbId: v.number(),
        maxSeasons: v.optional(v.number()), // will sync newest seasons first
    },
    handler: async (ctx, args) => {
        const API_KEY = process.env.TMDB_API_KEY;
        const BASE_URL = `https://api.themoviedb.org/3`;

        const toAddToDb = {
            show: {
                tmdbId: args.tmdbId,
                tmdbData: {}
            },
            seasons: [] as { tmdbId: number, showTmdbId: number, tmdbData: Record<string, any> }[],
            episodes: [] as {
                tmdbId: number,
                seasonTmdbId: number,
                showTmdbId: number,
                tmdbData: Record<string, any>,
                airDate?: string | null,
            }[],
        }


        //
        // 1 get the show data
        const showData = ShowResponse.parse(await fetchJSONOrThrow(`${BASE_URL}/tv/${args.tmdbId}?api_key=${API_KEY}`));
        toAddToDb.show = {
            tmdbId: args.tmdbId,
            tmdbData: showData
        }

        // 2 get the seasons data

        const availableSeasons = showData.seasons.map((s) => s.season_number);

        // fetch the data for all seasons
        for (const seasonNumber of availableSeasons.toReversed().slice(0, args.maxSeasons)) { // todo maybe: make these go in parallel
            const seasonData = SeasonResponse.parse(await fetchJSONOrThrow(`${BASE_URL}/tv/${args.tmdbId}/season/${seasonNumber}?api_key=${API_KEY}`));

            toAddToDb.seasons.push({
                tmdbId: seasonData.id,
                showTmdbId: args.tmdbId,
                tmdbData: omit(seasonData, "episodes")
            })

            const episodesData = seasonData.episodes
            toAddToDb.episodes.push(...episodesData.map((episodeD) => ({
                tmdbId: episodeD.id,
                seasonTmdbId: seasonData.id,
                showTmdbId: args.tmdbId,
                // tmdbData: omit(episodeD, "guest_stars", "crew"),
                tmdbData: episodeD,
                airDate: episodeD.air_date
            })))
        }

        // add all the data we just got into the db
        await ctx.runMutation(internal.tmdbSync.updateShowSeasonsEpisodes, toAddToDb);
    },
});

const ShowResponse = z.looseObject({
    id: z.number(),
    seasons: z.array(z.looseObject({
        // id: z.number(),
        season_number: z.number(),
    })),
})
const SeasonResponse = z.looseObject({
    id: z.number(),
    episodes: z.array(z.looseObject({
        id: z.number(),
        air_date: z.string().nullish(),
    })),
})

export const updateShowSeasonsEpisodes = internalMutation({
    args: {
        show: v.object({
            tmdbId: v.number(),
            tmdbData: v.record(v.string(), v.any()),
        }),
        seasons: v.array(v.object({
            tmdbId: v.number(),
            showTmdbId: v.number(),
            tmdbData: v.record(v.string(), v.any()),
        })),
        episodes: v.array(v.object({
            tmdbId: v.number(),
            seasonTmdbId: v.number(),
            showTmdbId: v.number(),
            tmdbData: v.record(v.string(), v.any()),
            airDate: v.optional(v.union(v.string(), v.null())),
        })),
    },
    handler: async (ctx, args) => {
        await upsertShow(ctx, args.show);
        for (const season of args.seasons) {
            await upsertSeason(ctx, season);
        }
        for (const episode of args.episodes) {
            await upsertEpisode(ctx, episode);
        }
    },
});

async function upsertShow( // mutation helper
    ctx: MutationCtx,
    args: { tmdbId: number; tmdbData: Record<string, any> }
) {
    const existing = await ctx.db
        .query("shows")
        .withIndex("by_tmdbId", (q) => q.eq("tmdbId", args.tmdbId))
        .unique();

    if (existing) {
        await ctx.db.patch(existing._id, {
            tmdbData: args.tmdbData,
            lastSyncedAt: Date.now(),
        });
    } else {
        await ctx.db.insert("shows", {
            tmdbId: args.tmdbId,
            tmdbData: args.tmdbData,
            lastSyncedAt: Date.now(),
        });
    }
}

async function upsertSeason( // mutation helper
    ctx: MutationCtx,
    args: { tmdbId: number; showTmdbId: number; tmdbData: Record<string, any>}
) {
    const existing = await ctx.db
        .query("seasons")
        .withIndex("by_tmdbId", (q) => q.eq("tmdbId", args.tmdbId))
        .unique();

    if (existing) {
        await ctx.db.patch(existing._id, {
            ...args,
            lastSyncedAt: Date.now(),
        });
    } else {
        await ctx.db.insert("seasons", {
            ...args,
            lastSyncedAt: Date.now(),
        });
    }
}

async function upsertEpisode( // mutation helper
    ctx: MutationCtx,
    args: { tmdbId: number; seasonTmdbId: number; showTmdbId: number; tmdbData: Record<string, any>, airDate?: string | null }
) {
    const airDateNumeric = args.airDate ? new Date(args.airDate).getTime() : undefined;


    const existing = await ctx.db
        .query("episodes")
        .withIndex("by_tmdbId", (q) => q.eq("tmdbId", args.tmdbId))
        .unique();

    if (existing) {
        await ctx.db.patch(existing._id, {
            ...args,
            airDateNumeric,
            lastSyncedAt: Date.now(),
        });
    } else {
        await ctx.db.insert("episodes", {
            ...args,
            airDateNumeric,
            lastSyncedAt: Date.now(),
        });
    }
}   