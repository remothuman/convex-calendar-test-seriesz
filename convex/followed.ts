import { paginationOptsValidator } from "convex/server";
import { query, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getFollowedShows = async (ctx: QueryCtx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
        return null;
    }

    const showFollowIds = (
        await ctx.db
            .query("userShowFollows")
            .withIndex("by_userShow", (q) => q.eq("userId", userId))
            .collect()
    ).map((showFollow) => showFollow.showId);

    return showFollowIds;
    // returns all the users followed shows
    // todo later: filter only shows with episodes in a certain month or something smarter
    // used in query.ts
};
