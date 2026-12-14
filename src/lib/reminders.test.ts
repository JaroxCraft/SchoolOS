/// <reference types="bun" />

import { expect, test } from "bun:test";

import type { Entry, Lesson, Period, Settings, Subject } from "@/db/schema";
import { addDays, toISODate } from "@/lib/dates";
import {
  type DeliveredReminder,
  planReminders,
  reminderEntryIds,
  staleReminders,
} from "@/lib/reminders";

const MONDAY = "2026-11-16";
const MATH = 1;

const periods: Period[] = [
  { id: 11, startTime: "07:30", endTime: "08:15" },
  { id: 12, startTime: "08:20", endTime: "09:05" },
];
const subjects: Subject[] = [
  { id: MATH, name: "Mathe", abbreviation: "M", color: "#ff0000", teacherId: null },
];
// Math Monday to Thursday; Friday and the weekend are free
const lessons: Lesson[] = ([1, 2, 3, 4] as const).map((weekday) => ({
  id: weekday,
  weekday,
  periodId: weekday % 2 === 0 ? 12 : 11,
  subjectId: MATH,
  room: null,
}));
const settings: Settings = {
  id: 1,
  notificationsEnabled: true,
  secondReminderTime: "18:00",
  noLessonSummaryTime: "10:00",
};

// Several entries of every kind due on each of the coming four weeks' days
let nextId = 1;
const entries: Entry[] = Array.from({ length: 28 }, (_, offset) => addDays(MONDAY, offset)).flatMap(
  (date) =>
    (["homework", "exam", "homework"] as const).map((type) => ({
      id: nextId++,
      type,
      title: `${type} ${date}`,
      description: null,
      date,
      periodId: null,
      subjectId: MATH,
      completed: false,
      topic: null,
    }))
);

test("a day never gets more than two reminders", () => {
  const plan = planReminders({
    entries,
    lessons,
    periods,
    subjects,
    settings,
    now: new Date(2026, 10, 16, 6, 0),
  });
  const perDay = new Map<string, number>();
  for (const reminder of plan) {
    const day = toISODate(reminder.date);
    perDay.set(day, (perDay.get(day) ?? 0) + 1);
  }
  // Every day, school day or weekend, has something due and gets both reminders, but no more
  expect(perDay.size).toBe(21);
  expect(Math.max(...perDay.values())).toBe(2);
  expect(Math.min(...perDay.values())).toBe(2);
});

const FRIDAY = addDays(MONDAY, 4);
const NEXT_MONDAY = addDays(MONDAY, 7);
const open = (id: number) => entries.find((entry) => entry.id === id)!;
const done = (id: number) => ({ ...open(id), completed: true });
const delivered = (id: string, schoolDay: string, entryIds: number[]): DeliveredReminder => ({
  id,
  data: { schoolDay, entryIds, at: 0 },
});

test("a reminder goes once the school day it is about has passed", () => {
  const reminder = delivered(`summary-${FRIDAY}`, NEXT_MONDAY, [1]);
  expect(staleReminders([reminder], [open(1)], NEXT_MONDAY)).toEqual([]);
  expect(staleReminders([reminder], [open(1)], addDays(NEXT_MONDAY, 1))).toEqual([reminder.id]);
});

test("a reminder goes once every entry it lists is checked off or deleted, not before", () => {
  const reminder = delivered(`summary-${FRIDAY}`, NEXT_MONDAY, [1, 2]);
  expect(staleReminders([reminder], [done(1), open(2)], FRIDAY)).toEqual([]);
  expect(staleReminders([reminder], [done(1)], FRIDAY)).toEqual([reminder.id]);
  expect(staleReminders([reminder], [done(1), done(2)], FRIDAY)).toEqual([reminder.id]);
});

test("the summary goes once the second reminder of the same day has arrived", () => {
  const summary = delivered(`summary-${FRIDAY}`, NEXT_MONDAY, [1]);
  const second = delivered(`second-${FRIDAY}`, NEXT_MONDAY, [1]);
  const earlierSecond = delivered(`second-${addDays(FRIDAY, -1)}`, FRIDAY, [1]);
  expect(staleReminders([summary, earlierSecond], [open(1)], FRIDAY)).toEqual([]);
  expect(staleReminders([summary, second], [open(1)], FRIDAY)).toEqual([summary.id]);
});

test("a notification without the reminder data stays", () => {
  const unknown: DeliveredReminder = { id: "test", data: { entryIds: [] } };
  expect(staleReminders([unknown, { id: "old", data: undefined }], [], FRIDAY)).toEqual([]);
});

test("a reminder from an older version is read from its single entryId", () => {
  const single: DeliveredReminder = { id: `summary-${FRIDAY}`, data: { entryId: 1, at: 0 } };
  const several: DeliveredReminder = { id: `second-${FRIDAY}`, data: { entryId: null, at: 0 } };
  // A tap opens the single entry, the one about several entries the agenda
  expect(reminderEntryIds(single.data)).toEqual([1]);
  expect(reminderEntryIds(several.data)).toEqual([]);
  expect(staleReminders([single], [open(1)], FRIDAY)).toEqual([]);
  expect(staleReminders([single], [done(1)], FRIDAY)).toEqual([single.id]);
  expect(staleReminders([several], [], FRIDAY)).toEqual([]);
});

test("a planned reminder goes once the entries it lists are checked off", () => {
  const plan = planReminders({
    entries,
    lessons,
    periods,
    subjects,
    settings,
    now: new Date(2026, 10, 20, 6, 0),
  });
  const summary = plan.find((reminder) => reminder.id === `summary-${FRIDAY}`)!;
  // Friday's summary is about Monday and lists what is due over the weekend and on Monday
  expect(summary.schoolDay).toBe(NEXT_MONDAY);
  expect(summary.entryIds).toHaveLength(9);
  const reminder: DeliveredReminder = {
    id: summary.id,
    data: { schoolDay: summary.schoolDay, entryIds: summary.entryIds },
  };
  const checkedOff = entries.map((entry) =>
    summary.entryIds.includes(entry.id) ? { ...entry, completed: true } : entry
  );
  expect(staleReminders([reminder], entries, FRIDAY)).toEqual([]);
  expect(staleReminders([reminder], checkedOff, FRIDAY)).toEqual([summary.id]);
});
