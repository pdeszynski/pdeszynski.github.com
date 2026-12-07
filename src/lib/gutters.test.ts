import { expect, test } from "vitest";
import { guttersBeside } from "./gutters";

test("keeps both gutters clear of the text", () => {
  expect(guttersBeside(384, 1056, 1920)).toEqual([{ from: 0, to: 336 }, { from: 1104, to: 1920 }]);
});

test("drops a gutter that is too narrow", () => {
  expect(guttersBeside(35, 707, 1024)).toEqual([{ from: 755, to: 1024 }]);
});

test("leaves small screens without trails", () => {
  expect(guttersBeside(20, 370, 390)).toEqual([]);
});
