// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import {
  addPreset,
  DEFAULT_PALETTE,
  loadSavedPresets,
  presetFor,
  saveSavedPresets
} from "../src/diagram/pipes";

const mine = {
  fuel: "#ff0000",
  oxidizer: "#00ff00",
  gn2: "#0000ff"
};

describe("saved colour presets", () => {
  beforeEach(() => window.localStorage.clear());

  it("adds a named preset with a copy of the colours", () => {
    const result = addPreset([], "  Test stand A ", mine);
    if ("error" in result) throw new Error(result.error);
    expect(result.preset.label).toBe("Test stand A");
    expect(result.preset.colors).toEqual(mine);
    expect(result.preset.colors).not.toBe(mine);
  });

  it("refuses an empty or duplicate name", () => {
    expect(addPreset([], "   ", mine)).toEqual({
      error: "Give the preset a name"
    });
    expect("error" in addPreset([], "default", mine)).toBe(
      true
    );
    const first = addPreset([], "Mine", mine);
    if ("error" in first) throw new Error(first.error);
    expect(
      "error" in addPreset(first.presets, "MINE", mine)
    ).toBe(true);
  });

  it("survives a reload and is matched by presetFor", () => {
    const result = addPreset([], "Mine", mine);
    if ("error" in result) throw new Error(result.error);
    saveSavedPresets(result.presets);
    const loaded = loadSavedPresets();
    expect(loaded).toEqual(result.presets);
    expect(presetFor(mine, loaded)?.label).toBe("Mine");
    expect(presetFor(DEFAULT_PALETTE, loaded)?.id).toBe(
      "default"
    );
  });

  it("ignores broken storage", () => {
    window.localStorage.setItem(
      "denile.colorPresets",
      "not json"
    );
    expect(loadSavedPresets()).toEqual([]);
    window.localStorage.setItem(
      "denile.colorPresets",
      JSON.stringify([
        { id: "x", label: "Bad", colors: { fuel: "red" } }
      ])
    );
    expect(loadSavedPresets()).toEqual([]);
  });
});
