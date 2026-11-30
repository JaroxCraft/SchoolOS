/// <reference types="bun" />

import { describe, expect, test } from "bun:test";

import { matchesSearch } from "@/lib/search";

describe("matchesSearch", () => {
  test("finds a query across punctuation and spaces", () => {
    expect(matchesSearch("nt", ["n+t"])).toBe(true);
    expect(matchesSearch("nt", ["N-T"])).toBe(true);
    expect(matchesSearch("nt", ["n t"])).toBe(true);
    expect(matchesSearch("n+t", ["nt"])).toBe(true);
    expect(matchesSearch("n t", ["Natur & Technik n+t"])).toBe(true);
  });

  test("still finds plain substrings, ignoring case", () => {
    expect(matchesSearch("tech", ["Natur und Technik"])).toBe(true);
    expect(matchesSearch("MATH", ["Mathematik"])).toBe(true);
    expect(matchesSearch("xyz", ["Mathematik"])).toBe(false);
  });

  test("ignores diacritics in both query and text", () => {
    expect(matchesSearch("a", ["ä"])).toBe(true);
    expect(matchesSearch("ubu", ["Übung"])).toBe(true);
    expect(matchesSearch("Ü", ["ubung"])).toBe(true);
    expect(matchesSearch("ae", ["ä"])).toBe(false);
  });

  test("an empty or blank query matches everything", () => {
    expect(matchesSearch("", ["Mathematik"])).toBe(true);
    expect(matchesSearch("   ", [])).toBe(true);
  });

  test("a punctuation-only query matches texts containing it", () => {
    expect(matchesSearch("+", ["n+t"])).toBe(true);
    expect(matchesSearch("+", ["Mathematik"])).toBe(false);
  });

  test("matches any of several texts and skips missing ones", () => {
    expect(matchesSearch("mue", [null, undefined, "Müller", "Mue"])).toBe(true);
    expect(matchesSearch("x", [null, undefined])).toBe(false);
  });
});
