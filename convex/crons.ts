
import { internal } from "./_generated/api";
import { cronJobs } from "convex/server";

const crons = cronJobs();

crons.cron(
    "updateAiringShows this month cron",
    "0 0 */2 * *", // At 00:00 on every 2nd day-of-month.
    internal.tmdbCalendarSync.updateAiringShows,
    {...getMonthDateRange(), "maxSeasons": 2}
)
// crons.daily(
//     "updateAiringShows this month",
//     {
//         hourUTC: 0,
//         minuteUTC: 0,
//     },
//     internal.tmdbCalendarSync.updateAiringShows,
//     {...getMonthDateRange(), "maxSeasons": 2}
// );

crons.weekly(
    "updateAiringShows wider range",
    {
        hourUTC: 0,
        minuteUTC: 0,
        dayOfWeek: "sunday",
    },
    internal.tmdbCalendarSync.updateAiringShows,
    getMonthDateRange(1)
)
crons.weekly(
    "updateAiringShows wider range pt 2",
    {
        hourUTC: 1,
        minuteUTC: 0,
        dayOfWeek: "sunday",
    },
    internal.tmdbCalendarSync.updateAiringShows,
    getMonthDateRange(2)
)
crons.weekly(
    "updateAiringShows wider range pt 3",
    {
        hourUTC: 2,
        minuteUTC: 0,
        dayOfWeek: "sunday",
    },
    internal.tmdbCalendarSync.updateAiringShows,
    getMonthDateRange(3)
)
crons.weekly(
    "this month deep import",
    {
        hourUTC: 0,
        minuteUTC: 0,
        dayOfWeek: "monday",
    },
    internal.tmdbCalendarSync.updateAiringShows,
    {...getMonthDateRange(3), "maxSeasons": 99, "maxPages": 9999999}
)

function getMonthDateRange(months_offset = 0){
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth() + months_offset, 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + months_offset + 1, 0);
    
    return { startDate: startOfMonth.getTime(), endDate: endOfMonth.getTime() };
}



export default crons;