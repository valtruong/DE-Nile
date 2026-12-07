import type { Equipment } from "@de-nile/pid-viewer";
import type { SymbolKind } from "./types";

// Translate the editor's names at the display boundary; IDs stay unchanged.
export const equipmentKinds = {
  checkValve: "check-valve",
  engine: "engine",
  pneumaticValve: "pneumatic-valve",
  pressureTransducer: "pressure-transducer",
  tank: "tank"
} as const satisfies Record<SymbolKind, Equipment["kind"]>;

/** Map a saved symbol kind back to the editor's representation. */
export const editorKinds = Object.fromEntries(
  Object.entries(equipmentKinds).map(([editor, saved]) => [
    saved,
    editor
  ])
) as Record<Equipment["kind"], SymbolKind>;
