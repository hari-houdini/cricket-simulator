import { describe, expect, it } from "vitest";

import { moveInOrder, nearestTile } from "./xi-order";

describe("moveInOrder", () => {
  it("moves an id forwards and backwards, keeping the rest in order", () => {
    expect(moveInOrder(["a", "b", "c", "d"], "a", 2)).toEqual([
      "b",
      "c",
      "a",
      "d",
    ]);
    expect(moveInOrder(["a", "b", "c", "d"], "d", 0)).toEqual([
      "d",
      "a",
      "b",
      "c",
    ]);
  });

  it("clamps the position to the list", () => {
    expect(moveInOrder(["a", "b", "c"], "a", 99)).toEqual(["b", "c", "a"]);
    expect(moveInOrder(["a", "b", "c"], "c", -5)).toEqual(["c", "a", "b"]);
  });

  it("leaves the order alone for an id that is not in it", () => {
    expect(moveInOrder(["a", "b"], "z", 0)).toEqual(["a", "b"]);
  });
});

describe("nearestTile", () => {
  const centres = [
    { id: "a", x: 0, y: 0 },
    { id: "b", x: 100, y: 0 },
    { id: "c", x: 0, y: 100 },
  ];

  it("finds the tile whose centre is nearest the point", () => {
    expect(nearestTile(centres, 90, 10)).toBe("b");
    expect(nearestTile(centres, 5, 80)).toBe("c");
  });

  it("returns null when there are no tiles", () => {
    expect(nearestTile([], 10, 10)).toBeNull();
  });
});
