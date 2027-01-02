import { expect, test } from "bun:test";

import { testerNotes } from "./release-notes.mjs";

test("turns a Release Please changelog into plain tester notes", () => {
  const body = [
    "## [1.4.0](https://github.com/JaroxCraft/SchoolOS/compare/v1.3.0...v1.4.0) (2026-12-14)",
    "",
    "",
    "### Features",
    "",
    "* **agenda:** filter by subject ([#70](https://github.com/JaroxCraft/SchoolOS/issues/70)) ([3c135f9](https://github.com/JaroxCraft/SchoolOS/commit/3c135f9))",
    "* keep the details on one line ([abc1234](https://github.com/JaroxCraft/SchoolOS/commit/abc1234))",
    "* **entries:** red circle for overdue entries ([#51](https://github.com/JaroxCraft/SchoolOS/issues/51), [#52](https://github.com/JaroxCraft/SchoolOS/issues/52)) ([#60](https://github.com/JaroxCraft/SchoolOS/issues/60)) ([55bbdd1](https://github.com/JaroxCraft/SchoolOS/commit/55bbdd1))",
    "",
    "",
    "### Bug Fixes",
    "",
    "* **rows:** open (and close) the menu ([#71](https://github.com/JaroxCraft/SchoolOS/issues/71))",
  ].join("\n");

  expect(testerNotes(body)).toBe(
    [
      "Features",
      "",
      "- agenda: filter by subject",
      "- keep the details on one line",
      "- entries: red circle for overdue entries",
      "",
      "Bug Fixes",
      "",
      "- rows: open (and close) the menu",
    ].join("\n")
  );
});

test("an empty release gives no notes, a long one is cut to TestFlight's limit", () => {
  expect(testerNotes("")).toBe("");
  expect(testerNotes(`* ${"x".repeat(5000)}`)).toHaveLength(4000);
});
