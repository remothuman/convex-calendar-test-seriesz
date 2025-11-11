import { unstable_cache } from "next/cache";
import { getMonthDisplayDays } from "../calendarHelpers";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";
import Calendar from "./Calendar";

export const revalidate = 60 * 60 * 24; // 1 day
export const generateStaticParams = () => {
    return [{ monthPath: ["10-2025"] }];
};

// const getMonthData = unstable_cache(async (month: string|number, year: string|number)=>{
//     const {startDateStr, endDateStr} = getMonthDisplayDays(new Date(Number(year), Number(month) - 1, 2))
//     return fetchQuery(api.calendar.getByAirdateRange, {startDate: startDateStr, endDate: endDateStr})
// }, [], {
//     revalidate: 60 * 60 * 24 // 1 day
// }) // can not unstable cache > 2MiB

function getMonthData(month: string | number, year: string | number) {
    const { startDateStr, endDateStr } = getMonthDisplayDays(
        new Date(Number(year), Number(month) - 1, 2),
    );
    return fetchQuery(api.calendar.getByAirdateRange, {
        startDate: startDateStr,
        endDate: endDateStr,
    });
} // can not unstable cache > 2MiB, hopefully the full page data will be cached, and convex does its own caching too but that would add one more hop of the (cached) data

export default async function Page(props: {
    params: Promise<{ monthPath: string[] }>;
}) {
    const monthPath = (await props.params).monthPath;

    const [month, year] = monthPath
        ? monthPath[0].split("-")
        : [
              (new Date().getMonth() + 1).toString(),
              new Date().getFullYear().toString(),
          ];

    const monthData = await getMonthData(month, year);

    return <Calendar calendarData={monthData} month={month} year={year} />;
}
