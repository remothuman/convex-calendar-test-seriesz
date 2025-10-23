import { getMonthDisplayDays } from "../calendar/calendarHelpers";
import clsx from "clsx";

export default function Page() {
    const date = new Date();
    return (
        <>
            <h1 className="m-4 text-center text-lg">{"October"}</h1>
            <Calendar date={date} />
            <div className="mt-[100vh]"></div>
        </>
    );
}

function niceDay(date: Date) {
    return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        weekday: "short",
    });
}

function Calendar(props: { date: Date }) {
    const { startDateStr, endDateStr, days } = getMonthDisplayDays(
        props.date,
        true,
    );

    /*
        VIEWS
        1 day per row

        2/1 days per row

        4/3 days per row

        7 days per row

    */
    return (
        <div className="m-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
            {days.map((day) => (
                <div
                    className={clsx(
                        "m-0.5 min-h-24 outline outline-gray-500",
                        day.isMainMonth ? "" : "invisible opacity-25",
                        day.dayOfWeek === "SKIP" ? "opacity-50 lg:hidden" : "",
                    )}
                    key={day.dateStr}
                >
                    {day.dayOfWeek === "SKIP" ? (
                        ""
                    ) : (
                        <>
                            <DayTop day={day} />
                            <DayContent day={day} />
                        </>
                    )}
                </div>
            ))}
        </div>
    );
}

type Day = ReturnType<typeof getMonthDisplayDays>["days"][number];
function DayTop({ day }: { day: Day }) {
    // prettier-ignore
    const suffix =
        day.date.getDate() % 10 === 1
            ? "st"
            : day.date.getDate() % 10 === 2
                ? "nd"
                : day.date.getDate() % 10 === 3
                    ? "rd"
                    : "th";
    return (
        <div className="flex items-center justify-between gap-1 border-b border-gray-500 px-0 px-1 pt-0.5">
            <span>
                <span className="">
                    {/* can add lg:hidden */}
                    {day.date.toLocaleDateString(undefined, {
                        weekday: "short",
                    })}
                </span>
            </span>
            <span className="">
                {day.date.toLocaleDateString(undefined, {
                    day: "numeric",
                    // month: "numeric",
                    // weekday: "short",
                })}
                {suffix}
            </span>
        </div>
    );
}

function DayContent({ day }: { day: Day }) {
    return <div className="p-1">content....</div>;
}
