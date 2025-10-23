"use client";
import { useState } from "react";
import { getMonthDisplayDays } from "../calendar/calendarHelpers";
import clsx from "clsx";
import Link from "next/link";

export default function Page() {
    const date = new Date();
    return (
        <>
            <h1 className="m-4 text-center text-lg">{"October"}</h1>
            <div className="mx-4.5 mb-2">
                <label>
                    {/* <span className="mr-1.5">Show</span> */}
                    <select className="">
                        <option value="all">Show All Shows</option>
                        <option value="watching">Show My Shows</option>
                    </select>
                </label>
            </div>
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
    return (
        <div className="mx-4 grid grid-cols-2 text-blue-300 sm:grid-cols-4 lg:grid-cols-7">
            {days.map((day) => (
                <div
                    className={clsx(
                        "m-0.5 min-h-24 outline outline-gray-700",
                        day.isMainMonth ? "" : "opacity-25",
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
    const isFirstDayOfMonth = day.date.getDate() === 1;
    return (
        <div className="flex items-center justify-between gap-1 border-b border-gray-700 px-1 pt-0.5">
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
                    month: isFirstDayOfMonth ? "short" : undefined,
                    // weekday: "short",
                })}
                {suffix}
            </span>
        </div>
    );
}

function DayContent({ day }: { day: Day }) {
    const [expanded, setExpanded] = useState(false);
    return (
        <div className="px-1 pt-0.5 pb-0">
            {[1, 2, 3, 4, 5].map((n) => (
                <ShowEntry
                    key={n}
                    day={day}
                    data={{
                        title: `Breaking Bad `,
                        season: 1,
                        ep: 1,
                    }}
                />
            ))}

            <button
                className={clsx(
                    "w-full cursor-pointer text-center transition-all duration-200 hover:opacity-50",
                    expanded ? "border-b" : "",
                )}
                title="View more"
                onClick={() => setExpanded(!expanded)}
            >
                {expanded ? "^" : "v"}
            </button>

            {expanded && (
                <>
                    {[6, 7, 8, 9, 10, 11, 12, 13].map((n) => (
                        <ShowEntry
                            key={n}
                            day={day}
                            data={{
                                title: `Mike Judge's Beavis and Butt-Head`,
                                season: 1,
                                ep: 1,
                                multiEntry: {
                                    endSeason: 1,
                                    endEp: 2,
                                },
                                isPremiere: false,
                                isFinale: false,
                            }}
                        />
                    ))}
                </>
            )}
        </div>
    );
}

function ShowEntry({
    day,
    data,
}: {
    day: Day;
    data: {
        title: string;
        season: number;
        ep: number;
        isPremiere: boolean;
        isFinale: boolean;
        multiEntry?: {
            endSeason: number;
            endEp: number;
        };
    };
}) {
    const [favorite, setFavorite] = useState(false);
    function handleClick() {
        setFavorite(!favorite);
    }
    // note: hover ux is not mobile accessible. on mobile users can click onto the show page and star it fromZ
    return (
        <div
            className={clsx(
                "group border-gray-5 relative flex items-center justify-between border-b border-gray-700 pb-1",
                favorite ? "text-green-500" : "",
                data.isPremiere ? "text-green-500" : "",
                data.isFinale ? "text-orange-500" : "",
            )}
        >
            {/* {favorite ? "⭐" : ""} */}
            <span className={""}>
                <div className="leading-snug font-bold hover:underline">
                    <Link href={`/show/${data.title}`}>{data.title}</Link>
                </div>
                <div className="text-sm leading-none hover:underline">
                    <Link
                        href={`/show/${data.title}/season/${data.season}/episode/${data.ep}`}
                    >
                        {data.season}x{data.ep}
                        {data.multiEntry &&
                            ` - ${data.multiEntry.endSeason}x${data.multiEntry.endEp}`}
                    </Link>
                </div>
            </span>
            <button
                className={clsx(
                    "absolute right-0 flex cursor-pointer flex-col items-center justify-center rounded-lg opacity-0 group-hover:opacity-100",
                    "h-[70%] bg-black/90 p-1",
                    "active:text-green-500",
                )}
                onClick={handleClick}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                >
                    <path
                        fill="currentColor"
                        d="m12 20.9l4.95-4.95a7 7 0 1 0-9.9 0zm0 2.828l-6.364-6.364a9 9 0 1 1 12.728 0zM11 10V7h2v3h3v2h-3v3h-2v-3H8v-2z"
                    />
                </svg>
                {/* <button className="">W</button> */}
            </button>
        </div>
    );
    // todo maybe: optional option to show description
}
