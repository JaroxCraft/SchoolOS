/// <reference types="bun" />

import { describe, expect, test } from "bun:test";

import { overview } from "@/i18n/de/overview";

const { countdown } = overview.lessons;
const startsIn = (minutes: number) => countdown({ kind: "startsIn", minutes });

describe("overview.lessons.countdown", () => {
  test("minutes under an hour", () => {
    expect(startsIn(1)).toBe("in 1 Min.");
    expect(startsIn(59)).toBe("in 59 Min.");
  });

  test("hours and minutes under a day, without 0 minutes", () => {
    expect(startsIn(60)).toBe("in 1 Std.");
    expect(startsIn(15 * 60 + 5)).toBe("in 15 Std. 5 Min.");
    expect(startsIn(24 * 60 - 1)).toBe("in 23 Std. 59 Min.");
  });

  test("days and hours from a day, without minutes or 0 hours", () => {
    expect(startsIn(24 * 60)).toBe("in 1 T.");
    expect(startsIn(2 * 24 * 60 + 15 * 60 + 59)).toBe("in 2 T. 15 Std.");
  });

  test("time left in the current lesson", () => {
    expect(countdown({ kind: "endsIn", minutes: 23 })).toBe("noch 23 Min.");
  });
});
