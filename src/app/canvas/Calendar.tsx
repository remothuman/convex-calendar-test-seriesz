"use client";
import { useState } from "react";
import { getMonthDisplayDays } from "../calendar/calendarHelpers";
import clsx from "clsx";
import Link from "next/link";
import type { FunctionReturnType } from "convex/server";
import type { api } from "../../../convex/_generated/api";
import SignInButton from "../SignIn";

type CalendarData = FunctionReturnType<typeof api.calendar.getByAirdateRange>;

export function CalendarView(props: {
    date: Date;
    calendarData: CalendarData;
}) {
    return (
        <>
            <SignInButton
                redirectTo={"/canvas/"}
                className="mr-3 ml-auto w-fit"
            />
            <br />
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
            <Calendar date={props.date} data={props.calendarData} />
            <div className="mt-[100vh]"></div>
        </>
    );
}

function Calendar(props: { date: Date; data: CalendarData }) {
    const { startDateStr, endDateStr, days, today } = getMonthDisplayDays(
        props.date,
        true,
    );
    return (
        <div className="mx-4 grid grid-cols-2 text-blue-300 sm:grid-cols-4 lg:grid-cols-7">
            {days.map((day) => (
                <Day
                    day={day}
                    today={today}
                    data={props.data}
                    key={day.dateStr}
                />
            ))}
        </div>
    );
}

type Day = ReturnType<typeof getMonthDisplayDays>["days"][number];
function Day({
    day,
    today,
    data,
}: {
    day: Day;
    today: string;
    data: CalendarData;
}) {
    return (
        <div
            className={clsx(
                "m-0.5 min-h-24 outline outline-gray-700",
                day.isMainMonth ? "" : "opacity-25",
                day.dayOfWeek === "SKIP" ? "opacity-50 lg:hidden" : "",
                day.dateStr === today ? "outline-yellow-500" : "",
            )}
        >
            {day.dayOfWeek === "SKIP" ? (
                ""
            ) : (
                <>
                    <DayTop day={day} isToday={day.dateStr === today} />
                    <DayContent day={day} data={data} />
                </>
            )}
        </div>
    );
}

function DayTop({ day, isToday }: { day: Day; isToday: boolean }) {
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
        <div
            className={clsx(
                "flex items-center justify-between gap-1 border-b border-gray-700 px-1 pt-0.5",
                isToday ? "bg-yellow-500 font-bold text-black" : "",
            )}
        >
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

function getOrganizedShowEntries(day: Day, data: CalendarData) {
    const entries = data.episodes
        .filter((entry) => entry.airDate === day.dateStr)
        .map((episode) => ({
            episode,
            show: data.shows.find((show) => show.tmdbId === episode.showTmdbId),
            endingEpisode: undefined as number | undefined,
        }))
        .sort(
            (a, b) =>
                a.show?.tmdbData?.popularity - b.show?.tmdbData?.popularity,
        )
        .toReversed();
    // group shows together
    const entries2: typeof entries = [];
    for (const entry of entries) {
        const lastItem = entries2[entries2.length - 1];
        if (lastItem && lastItem.show?.tmdbId === entry.show?.tmdbId) {
            lastItem.endingEpisode = entry.episode.tmdbData.episode_number;
        } else {
            entries2.push(entry);
        }
    }
    return entries2;
}

function DayContent({ day, data }: { day: Day; data: CalendarData }) {
    const [expanded, setExpanded] = useState(false);

    const showEntries = getOrganizedShowEntries(day, data);

    function ShowEntries(props: { entries: typeof showEntries }) {
        return (
            <>
                {props.entries.map(({ episode, show, endingEpisode }) => (
                    <ShowEntry
                        key={episode.tmdbId}
                        day={day}
                        data={{
                            title: show?.tmdbData?.name,
                            season: episode.tmdbData.season_number,
                            ep: episode.tmdbData.episode_number,
                            isPremiere: episode.tmdbData.episode_number === 1,
                            isFinale:
                                episode.tmdbData.episode_number ===
                                show?.tmdbData.number_of_episodes,
                            multiEntry: endingEpisode
                                ? {
                                      endSeason: episode.tmdbData.season_number,
                                      endEp: endingEpisode,
                                  }
                                : undefined,
                            link: `https://www.themoviedb.org/tv/${episode.showTmdbId}-${show?.tmdbData?.name.replace(" ", "-")}`,
                        }}
                    />
                ))}
            </>
        );
    }
    return (
        <div className="px-1 pt-0.5 pb-0">
            <ShowEntries entries={showEntries.slice(0, 5)} />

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

            {expanded && <ShowEntries entries={showEntries.slice(5)} />}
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
        link: string;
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
                // Set the base color first, then override with specific colors
                favorite
                    ? "text-green-500"
                    : data.isPremiere
                      ? "text-green-500"
                      : data.isFinale
                        ? "text-orange-500"
                        : "text-slate-300",
            )}
        >
            {/* {favorite ? "⭐" : ""} */}
            <span className={""}>
                <div className="leading-snug font-bold hover:underline">
                    {/* <Link href={`/show/${data.title}`}>{data.title}</Link> */}
                    <a href={data.link} target="_blank">
                        {data.title}
                    </a>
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
    // todo maybe: optional option to show episode name
}
