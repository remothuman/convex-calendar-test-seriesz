import { unstable_cache } from "next/cache";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";
import { CalendarView } from "../Calendar";
import { getMonthDisplayDays } from "@/app/calendar/calendarHelpers";

export const revalidate = 60 * 60 * 24; // 1 day
export const generateStaticParams = () => {
    return [{ monthPath: ["10-2025"] }];
};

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

    return (
        <CalendarView
            calendarData={monthData}
            date={new Date(Number(year), Number(month) - 1, 2)}
        />
    );
}
