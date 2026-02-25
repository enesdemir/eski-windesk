/**
 * Duration utility functions for formatting and converting time durations
 */

/**
 * Translation keys type for duration formatting
 */
export type DurationTranslations = {
  days: string;
  day: string;
  hours: string;
  hour: string;
  minutes: string;
  minute: string;
};

/**
 * Converts a duration string (DDD:HH:MM or DDD:HH:MM:SS format) to a human-readable format
 * @param duration - Duration string in format "days:hours:minutes" or "days:hours:minutes:seconds"
 * @param translations - Object containing translated strings for time units
 * @returns Formatted duration string or "-" if invalid
 * 
 * @example
 * formatDuration("02:05:30", { days: "days", day: "day", hours: "hours", hour: "hour", minutes: "minutes", minute: "minute" })
 * // Returns: "2 days 5 hours 30 minutes"
 */
export const formatDuration = (duration: string, translations: DurationTranslations): string => {
  if (!duration || duration === "-") {
    return "-";
  }

  const parts = duration.split(":");
  if (parts.length !== 3) {
    return duration;
  }

  const days = parseInt(parts[0], 10);
  const hours = parseInt(parts[1], 10);
  const minutes = parseInt(parts[2], 10);

  const result = [];

  result.push(`${days} ${days !== 1 ? translations.days : translations.day}`);
  result.push(`${hours} ${hours !== 1 ? translations.hours : translations.hour}`);
  result.push(`${minutes} ${minutes !== 1 ? translations.minutes : translations.minute}`);

  return result.join(" ");
};

/**
 * Creates a duration formatter function with pre-configured translations
 * This is useful for components that need to format multiple durations with the same translations
 * 
 * @param translationFn - Translation function (usually from useTranslation hook)
 * @returns A function that formats duration strings with the configured translations
 * 
 * @example
 * const formatDurationWithTranslations = createDurationFormatter(t);
 * const formatted = formatDurationWithTranslations("02:05:30");
 * // Returns: "2 gün 5 saat 30 dakika" (in Turkish)
 */
export const createDurationFormatter = (translationFn: (key: string) => string) => {
  return (duration: string): string => {
    return formatDuration(duration, {
      days: translationFn("days"),
      day: translationFn("day"),
      hours: translationFn("hours"),
      hour: translationFn("hour"),
      minutes: translationFn("minutes"),
      minute: translationFn("minute"),
    });
  };
};

/**
 * Converts seconds to duration string in format DDD:HH:MM:SS
 * @param realTime - Time in seconds
 * @returns Duration string in format "days:hours:minutes:seconds" (zero-padded)
 * 
 * @example
 * convertSecondsToDuration(90061)
 * // Returns: "01:01:01:01" (1 day, 1 hour, 1 minute, 1 second)
 */
export const convertSecondsToDuration = (realTime: number): string => {
  const totalSeconds = Math.round(Math.max(0, realTime));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (num: number) => String(num).padStart(2, "0");

  return `${pad(days)}:${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
};

/**
 * Calculates the difference between two dates and returns as formatted duration string
 * @param endDate - End date (ISO string or Date object)
 * @param startDate - Start date (ISO string or Date object)
 * @returns Duration string in format "days:hours:minutes:seconds"
 * 
 * @example
 * getTimeDifferenceDuration("2024-01-02T00:00:00Z", "2024-01-01T00:00:00Z")
 * // Returns: "01:00:00:00" (1 day difference)
 */
export const getTimeDifferenceDuration = (endDate: string | Date, startDate: string | Date): string => {
  const timeDiff = new Date(endDate).getTime() - new Date(startDate).getTime();
  return convertSecondsToDuration(Math.abs(timeDiff) / 1000);
};

/**
 * Sums two time duration strings in format DDD:HH:MM
 * @param time1 - First duration string (defaults to "000:00:00" if not provided)
 * @param time2 - Second duration string (defaults to "000:00:00" if not provided)
 * @returns Sum of durations in format "DDD:HH:MM" (zero-padded)
 * 
 * @example
 * sumTimeStrings("001:23:45", "002:10:30")
 * // Returns: "004:10:15" (3 days 34 hours 15 minutes = 4 days 10 hours 15 minutes)
 */
export const sumTimeStrings = (time1?: string, time2?: string): string => {
  if (!time1) time1 = "000:00:00";
  if (!time2) time2 = "000:00:00";

  const [days1, hours1, minutes1] = time1.split(":").map(Number);
  const [days2, hours2, minutes2] = time2.split(":").map(Number);

  let totalMinutes = minutes1 + minutes2;
  let totalHours = hours1 + hours2 + Math.floor(totalMinutes / 60);
  let totalDays = days1 + days2 + Math.floor(totalHours / 24);

  totalMinutes %= 60;
  totalHours %= 24;

  const formattedDays = String(totalDays).padStart(3, "0");
  const formattedHours = String(totalHours).padStart(2, "0");
  const formattedMinutes = String(totalMinutes).padStart(2, "0");

  return `${formattedDays}:${formattedHours}:${formattedMinutes}`;
};
