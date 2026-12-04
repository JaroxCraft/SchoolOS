/// <reference types="bun" />

import { expect, test } from "bun:test";

import {
  channelIdFor,
  obsoleteChannelIds,
  parseNotificationSounds,
  soundFileName,
} from "@/lib/notification-sounds";

test("an event with a file uses its own sound channel, the others the default one", () => {
  const sounds = { summary: soundFileName("summary") };
  expect(channelIdFor("summary", sounds)).toBe("reminders_summary_sound");
  expect(channelIdFor("second", sounds)).toBe("reminders_second");
});

test("channels that are not in use are obsolete, including the one of the first release", () => {
  expect(obsoleteChannelIds({ summary: "reminder_summary.wav" }).sort()).toEqual([
    "reminders",
    "reminders_second_sound",
    "reminders_summary",
  ]);
  expect(obsoleteChannelIds({})).toContain("reminders_summary_sound");
  expect(obsoleteChannelIds({})).not.toContain("reminders_summary");
});

test("only known events with a file name are taken from the config", () => {
  expect(
    parseNotificationSounds({ summary: "reminder_summary.wav", second: "", other: "x.wav" })
  ).toEqual({ summary: "reminder_summary.wav" });
  expect(parseNotificationSounds(undefined)).toEqual({});
});
