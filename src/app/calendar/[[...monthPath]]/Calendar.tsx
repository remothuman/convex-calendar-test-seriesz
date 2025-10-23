import type { FunctionReturnType } from "convex/server";
import type { api } from "../../../../convex/_generated/api";
import { getMonthDisplayDays } from "../calendarHelpers";
import Link from "next/link";
import { DayDisplay } from "@/app/calendarDraft/Calendar";

export default function Calendar(props: {
    calendarData: FunctionReturnType<typeof api.calendar.getByAirdateRange>;
    month: string;
    year: string;
}) {
    const { startDateStr, endDateStr, days } = getMonthDisplayDays(new Date(Number(props.year), Number(props.month) - 1, 2));
    

    
    return <div>
        <div className="flex justify-between mb-2">
            <Link href={`/calendar/${Number(props.month) - 1}-${props.year}`}>
                ←
            </Link>
            <span className="font-bold">{props.month} {props.year}</span>
            <Link href={`/calendar/${Number(props.month) + 1}-${props.year}`}>
                →
            </Link>
        </div>
        <div className="grid grid-cols-7 gap-1 font-semibold border-b pb-1">
            {days.map((day) => (
                <DayDisplay key={day.dateStr} data={props.calendarData} dateStr={day.dateStr} isMainMonth={day.isMainMonth} />
            ))}
        </div>
    </div>;
}
