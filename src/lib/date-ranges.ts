// Business timezone: Asia/Kolkata (UTC+05:30, no daylight saving time)
const IST_OFFSET_MINUTES = 330;
const IST_OFFSET_MS = IST_OFFSET_MINUTES * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export interface DateRange {
  start: Date;
  end: Date;
}

export interface RevenueDateRanges {
  today: DateRange;
  yesterday: DateRange;
  thisWeek: DateRange;
  lastWeek: DateRange;
  thisMonth: DateRange;
  lastSevenDays: Array<{ label: string; key: string; start: Date; end: Date }>;
}

// Shift UTC timestamp by +5:30 so UTC getters represent IST wall-clock components
function toShiftedIST(date: Date): Date {
  return new Date(date.getTime() + IST_OFFSET_MS);
}

// Convert IST wall-clock year, month (0-11), and day back to actual UTC Date at 00:00:00 IST
function istMidnightToUTC(year: number, month: number, day: number): Date {
  const utcMidnight = Date.UTC(year, month, day, 0, 0, 0, 0);
  return new Date(utcMidnight - IST_OFFSET_MS);
}

export function getISTDateKey(date: Date): string {
  const ist = toShiftedIST(date);
  const year = ist.getUTCFullYear();
  const month = String(ist.getUTCMonth() + 1).padStart(2, "0");
  const day = String(ist.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getRevenueDateRanges(now: Date = new Date()): RevenueDateRanges {
  const istNow = toShiftedIST(now);
  const year = istNow.getUTCFullYear();
  const month = istNow.getUTCMonth();
  const day = istNow.getUTCDate();

  const todayStart = istMidnightToUTC(year, month, day);
  const yesterdayStart = new Date(todayStart.getTime() - ONE_DAY_MS);

  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const jsDay = istNow.getUTCDay();
  const daysSinceMonday = jsDay === 0 ? 6 : jsDay - 1;

  const thisWeekStart = new Date(todayStart.getTime() - daysSinceMonday * ONE_DAY_MS);
  const lastWeekStart = new Date(thisWeekStart.getTime() - 7 * ONE_DAY_MS);
  const thisMonthStart = istMidnightToUTC(year, month, 1);

  const lastSevenDays: Array<{
    label: string;
    key: string;
    start: Date;
    end: Date;
  }> = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const bucketStart = new Date(todayStart.getTime() - offset * ONE_DAY_MS);
    const bucketEnd =
      offset === 0 ? now : new Date(bucketStart.getTime() + ONE_DAY_MS);
    const istBucket = toShiftedIST(bucketStart);
    const label = istBucket.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    });

    lastSevenDays.push({
      label,
      key: getISTDateKey(bucketStart),
      start: bucketStart,
      end: bucketEnd,
    });
  }

  return {
    today: { start: todayStart, end: now },
    yesterday: { start: yesterdayStart, end: todayStart },
    thisWeek: { start: thisWeekStart, end: now },
    lastWeek: { start: lastWeekStart, end: thisWeekStart },
    thisMonth: { start: thisMonthStart, end: now },
    lastSevenDays,
  };
}
