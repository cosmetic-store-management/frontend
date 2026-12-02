export type ReportDateRangeKey = "today" | "week" | "month" | "year";

export interface ReportDateRange {
  startDate: string;
  endDate: string;
}

/**
 * Pure domain helper: tính khoảng thời gian báo cáo từ mốc hiện tại.
 */
export function getReportDateRange(
  range: ReportDateRangeKey,
  now: Date = new Date(),
): ReportDateRange {
  const start = new Date(now);

  if (range === "today") {
    start.setHours(0, 0, 0, 0);
  } else if (range === "week") {
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);
  } else if (range === "month") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  } else {
    start.setMonth(0, 1);
    start.setHours(0, 0, 0, 0);
  }

  return {
    startDate: start.toISOString(),
    endDate: now.toISOString(),
  };
}
