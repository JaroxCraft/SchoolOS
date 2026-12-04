import type { Entry, Lesson, Period, Settings, Subject } from "@/db/schema";
import { t } from "@/i18n";
import {
  addDays,
  dateAt,
  daysBetween,
  formatDate,
  type IsoDate,
  isoWeekday,
  minutesOf,
  toISODate,
  weekdayName,
} from "@/lib/dates";
import { ENTRY_TYPE_INFO } from "@/lib/entry-types";
import { findById } from "@/lib/find";
import { nextSchoolDay, schoolEnd } from "@/lib/schedule";
import { joinDetails } from "@/lib/text";

// Days planned ahead. iOS keeps at most 64 pending notifications per app and a day has at most
// two; the plan is renewed whenever the data changes or a new day begins in the open app.
const REMINDER_DAYS = 21;
export const AFTER_SCHOOL_MINUTES = 30;
// The rest is counted as "and 2 more"
const MAX_LINES_PER_NOTIFICATION = 4;

// Reminder ids, followed by the day they are sent
const SUMMARY = "summary-";
const SECOND = "second-";

export type Reminder = {
  id: string;
  date: Date;
  title: string;
  body: string;
  // The school day it is about and every entry it lists
  schoolDay: IsoDate;
  entryIds: number[];
};

export type ReminderData = {
  entries: Entry[];
  lessons: Lesson[];
  periods: Period[];
  subjects: Subject[];
  settings: Settings;
  now: Date;
};

// "Prüfung · Mathematik · Bruchrechnen", with the date if the entry is due before the school day
function entryLine(entry: Entry, subject: Subject | undefined, schoolDay: IsoDate): string {
  const date = entry.date === schoolDay ? undefined : formatDate(entry.date);
  return joinDetails(ENTRY_TYPE_INFO[entry.type].label, subject?.name, entry.title, date)!;
}

function joinLines(lines: string[]): string {
  if (lines.length <= MAX_LINES_PER_NOTIFICATION) return lines.join("\n");
  const shown = lines.slice(0, MAX_LINES_PER_NOTIFICATION - 1);
  return [...shown, t.notifications.more(lines.length - shown.length)].join("\n");
}

// Every day with something open that is due by the next school day gets a summary after school
// (or at a fixed time on days without lessons) and the same notification again in the evening.
// The title is the school day, the body lists the entries.
export function planReminders({
  entries,
  lessons,
  periods,
  subjects,
  settings,
  now,
}: ReminderData): Reminder[] {
  if (!settings.notificationsEnabled) return [];

  const open = entries.filter((entry) => !entry.completed);
  const today = toISODate(now);
  const reminders: Reminder[] = [];

  for (let offset = 0; offset < REMINDER_DAYS; offset++) {
    const day = addDays(today, offset);
    const schoolDay = nextSchoolDay(day, lessons);
    const due = open.filter((entry) => entry.date > day && entry.date <= schoolDay);
    if (due.length === 0) continue;

    const content = {
      title: t.notifications.title({
        isTomorrow: daysBetween(day, schoolDay) === 1,
        weekday: weekdayName(isoWeekday(schoolDay)),
      }),
      body: joinLines(
        due.map((entry) => entryLine(entry, findById(subjects, entry.subjectId), schoolDay))
      ),
      schoolDay,
      entryIds: due.map((entry) => entry.id),
    };

    const end = schoolEnd(isoWeekday(day), lessons, periods);
    const summaryDate =
      end !== null
        ? dateAt(day, end + AFTER_SCHOOL_MINUTES)
        : dateAt(day, minutesOf(settings.noLessonSummaryTime));
    reminders.push({ id: SUMMARY + day, date: summaryDate, ...content });

    // Dropped when the summary comes later the same day
    const secondDate = dateAt(day, minutesOf(settings.secondReminderTime));
    if (secondDate > summaryDate) {
      reminders.push({ id: SECOND + day, date: secondDate, ...content });
    }
  }

  return reminders.filter((reminder) => reminder.date > now);
}

// The data of a delivered reminder (see scheduleReminders)
export type ReminderNotificationData = Record<string, unknown> | undefined;

// A reminder in the notification center as the system reports it: the id it was scheduled with
// and its data
export type DeliveredReminder = {
  id: string;
  data: ReminderNotificationData;
};

// The entries a delivered reminder lists. Older versions of the app only stored `entryId`, set
// when the reminder listed a single entry.
export function reminderEntryIds(data: ReminderNotificationData): unknown[] {
  if (Array.isArray(data?.entryIds)) return data.entryIds;
  return data?.entryId != null ? [data.entryId] : [];
}

// The delivered reminders that tell nothing anymore: the school day they are about has passed,
// every entry they list has been checked off or deleted since, or they are the summary of a day
// whose second reminder has arrived. One with only some entries done stays, as its text cannot
// be changed.
export function staleReminders(
  delivered: DeliveredReminder[],
  entries: Entry[],
  today: IsoDate
): string[] {
  const open = new Set<unknown>(entries.filter((entry) => !entry.completed).map(({ id }) => id));
  const ids = new Set(delivered.map(({ id }) => id));
  return delivered
    .filter(({ id, data }) => {
      if (typeof data?.schoolDay === "string" && data.schoolDay < today) return true;
      const entryIds = reminderEntryIds(data);
      if (entryIds.length > 0 && !entryIds.some((entryId) => open.has(entryId))) return true;
      return id.startsWith(SUMMARY) && ids.has(SECOND + id.slice(SUMMARY.length));
    })
    .map(({ id }) => id);
}
