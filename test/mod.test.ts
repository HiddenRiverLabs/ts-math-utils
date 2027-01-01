/// <reference types="jest" />
import {
  formatNumericValue,
  Interval,
  IntervalNumber,
  IntervalSet,
  type IntervalSetConfig,
  IntervalSetOptions,
  range,
} from "../src/mod";

describe("IntervalSet.createIntervalGap at shared endpoints", () => {
  it.each([
    ["[1, 10]", "[1, 5]", "(5, 10]"],
    ["[1, 10]", "[5, 10]", "[1, 5)"],
    ["(-3, 3)", "(-3, 0]", "(0, 3)"],
    ["(-3, 3)", "[0, 3)", "(-3, 0)"],
    ["[1, 10]", "[1, 1]", "(1, 10]"],
    ["[1, 10]", "[1, 10)", "[10, 10]"],
    ["[1, 10]", "(1, 10)", "[1, 1], [10, 10]"],
    ["[1n, 10n]", "[5n, 10n]", "[1n, 5n)"],
    ["(-Infinity, 7]", "(-Infinity, 4]", "(4, 7]"],
  ])("subtracts %s minus %s to leave %s", (outer, gap, expected) => {
    const set = new IntervalSet({ intervals: [outer] });
    set.createIntervalGap(gap);
    expect(set.toString()).toBe(expected);
  });

  it("keeps a usable range through the source entry point", () => {
    const interval = new Interval({ a: new IntervalNumber(1n), b: new IntervalNumber(3n) });
    const options: IntervalSetConfig = new IntervalSetOptions();
    const set = new IntervalSet({ intervals: [interval], options });
    set.createIntervalGap("[1n, 1n]");
    expect(Array.from(range(set.intervals[0]), formatNumericValue)).toEqual(["2n", "3n"]);
  });

  it("trims each unmerged interval without dropping unrelated ranges", () => {
    const options = { mergeAddedInterval: false };
    const set = new IntervalSet({ intervals: ["[1, 8]", "[1, 10]", "[11, 12]"], options });
    set.createIntervalGap("[1, 5]");
    expect(set.toString()).toBe("(5, 8], (5, 10], [11, 12]");
  });
});
