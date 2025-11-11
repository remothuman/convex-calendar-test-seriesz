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

export function getMonthDisplayDays(
    date: Date,
    withSkipDays = false,
    skipDayAfter = "Sat",
) {
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

    let days = eachDayOfInterval({ start: startDate, end: endDate });

    let daysOut = days.map((day) => ({
        date: day,
        dateStr: day.toISOString().split("T")[0],
        dayDisplay: day.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
            weekday: "short",
        }),
        dayOfWeek: day.toLocaleDateString("en-US", {
            weekday: "short",
        }),
        isMainMonth: isSameMonth(day, monthStart),
    }));

    if (withSkipDays) {
        daysOut = daysOut.reduce(
            (acc, day) => {
                acc.push(day);
                if (day.dayOfWeek === skipDayAfter) {
                    acc.push({
                        ...day,
                        dayOfWeek: "SKIP",
                        dateStr: `SKIP + ${day.dateStr}`,
                        dayDisplay: `SKIP + ${day.dayDisplay}`,
                    });
                }
                return acc;
            },
            [] as typeof daysOut,
        );
    }
    return {
        startDateStr: startDate.toISOString().split("T")[0],
        endDateStr: endDate.toISOString().split("T")[0],
        days: daysOut,
        today: new Date().toISOString().split("T")[0], // needs testing
    };
}
