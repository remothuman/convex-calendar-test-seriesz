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

export function getMonthDisplayDays(date: Date) {
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const days = eachDayOfInterval({ start: startDate, end: endDate });

    return {
        startDateStr: startDate.toISOString().split("T")[0],
        endDateStr: endDate.toISOString().split("T")[0],
        days: days.map((day) => ({
            date: day,
            dateStr: day.toISOString().split("T")[0],
            isMainMonth: isSameMonth(day, monthStart),
        })),
    };
}

// GET THE CONVEX DATA FOR THE MONTH