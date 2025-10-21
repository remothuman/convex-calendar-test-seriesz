"use client";
import { useState, useEffect } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  subMonths,
  format,
  isSameMonth,
  isSameDay,
} from "date-fns";
import { getMonthDisplayDays } from "./calendar";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { FunctionReturnType } from "convex/server";

export default function CalendarView() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const { startDateStr, endDateStr, days } = getMonthDisplayDays(currentMonth);
  const data = useQuery(api.calendar.getByAirdateRange, {
    startDate: startDateStr,
    endDate: endDateStr,
  });

  useEffect(() => {
    console.log(data);
  }, [data]);

  return (
    <div className="p-4">
      <div className="flex justify-between mb-2">
        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
          ←
        </button>
        <span className="font-bold">{format(currentMonth, "MMMM yyyy")}</span>
        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
          →
        </button>
      </div>

      <div className="grid grid-cols-7 text-center font-semibold border-b pb-1">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => (
          <DayDisplay key={day.dateStr} data={data} dateStr={day.dateStr}  isMainMonth={day.isMainMonth} />
        ))}
      </div>
    </div>
  );
}

function DayDisplay(props: {
  data: FunctionReturnType<typeof api.calendar.getByAirdateRange> | undefined
  dateStr: string;
  isMainMonth: boolean;
}) {
  if (!props.data) {
    return <div>...</div>
  }

  const getShowData = (showId: number) => props.data?.shows.find((show) => show.tmdbId === showId)
  
  const episodes = props.data?.episodes.filter((event) => event.airDate === props.dateStr) || [];

  const episodesByShowPopularity = episodes.sort((a, b) => {
    const showA = getShowData(a.showTmdbId)
    const showB = getShowData(b.showTmdbId)
    if (!showA || !showB) {
      return 0
    }
    return showB.tmdbData?.popularity - showA.tmdbData?.popularity
  })

  const topEpisodes = episodesByShowPopularity.slice(0, 5)

  
  function getDayName(dateStr: string) {
    const date = new Date(dateStr)
    return date.toLocaleString("en", { weekday: "short", timeZone: "UTC", month: "short", day: "numeric" })
  }

  return (
    <div
      className={`p-0 min-h-20 cursor-pointer 
          ${!props.isMainMonth ? "text-gray-400" : ""}
        `}
    >
      <div className="text-sm">{getDayName(props.dateStr)}</div>
      {topEpisodes.map((event) => (
          <EpisodeDisplay
            episodeData={event}
            showData={props.data?.shows.find(
              (show) => show.tmdbId === event.showTmdbId
            )}
            key={event._id}
          />
        ))}
    </div>
  );
}

function EpisodeDisplay(props: { episodeData: any; showData: any }) {
  const episodeData = props.episodeData.tmdbData;
  const showData = props.showData.tmdbData;
  return (
    <div className="outline-1 outline-gray-400 p-2">
      <h1 className="font-bold text-xs">{showData?.name}</h1>
      <p className="text-xs">
        S{episodeData?.season_number} E{episodeData?.episode_number}
      </p>
      {/* <p className="text-xs">{episodeData?.name}</p> */}
    </div>
  );
}
