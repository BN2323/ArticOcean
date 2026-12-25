import { differenceInDays, differenceInHours, differenceInMinutes, format, isThisYear } from "date-fns";

// "now", "18m", "3h", "2d", then "12 Dec" or "12 Dec 2025".
export const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  const now = new Date();
  const minutes = differenceInMinutes(now, date);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 60 * 24) return `${differenceInHours(now, date)}h`;
  if (minutes < 60 * 24 * 7) return `${differenceInDays(now, date)}d`;
  return format(date, isThisYear(date) ? "d MMM" : "d MMM yyyy");
};
