import type { Entry, EntryType, Period } from "@/db/schema";
import { addDays, minutesOf } from "@/lib/dates";
import type { Now } from "@/lib/schedule";

export type EntryLists = {
  open: Entry[];
  done: Entry[];
};

export function placeEntries(
  entries: Entry[],
  placedBefore: ReadonlyMap<number, boolean> = new Map()
): EntryLists {
  const open: Entry[] = [];
  const done: Entry[] = [];
  for (const entry of entries) {
    const isDone = placedBefore.get(entry.id) ?? entry.completed;
    if (isDone) done.push(entry);
    else open.push(entry);
  }
  return { open, done: done.reverse() };
}

export function isOverdue(entry: Entry, now: Now, periods: Period[]): boolean {
  if (entry.completed) return false;
  if (entry.date < now.date) return true;
  if (entry.date !== now.date) return false;
  // Due in a lesson today: overdue once that period has ended, whatever the type
  const period = periods.find(({ id }) => id === entry.periodId);
  return period !== undefined && now.minutes >= minutesOf(period.endTime);
}

// Open and due today or tomorrow, from the day before until it is overdue (the end of its lesson
// today, or the end of today without one)
export function isDueSoon(entry: Entry, now: Now, periods: Period[]): boolean {
  if (entry.completed || isOverdue(entry, now, periods)) return false;
  return entry.date === now.date || entry.date === addDays(now.date, 1);
}

const EVENT_TYPES_BEFORE_CHECK_OFF: readonly EntryType[] = ["exam", "presentation", "other"];

export function completePastEvents<T extends Pick<Entry, "type" | "date" | "completed">>(
  entries: T[],
  today: string
): T[] {
  return entries.map((entry) =>
    EVENT_TYPES_BEFORE_CHECK_OFF.includes(entry.type) && entry.date < today
      ? { ...entry, completed: true }
      : entry
  );
}
