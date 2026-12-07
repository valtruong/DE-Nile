import { symbolPorts, symbolSizes } from "@de-nile/pid-viewer";
import { equipmentKinds } from "./equipmentKinds";
import type { SymbolKind } from "./types";

export { SYMBOL_NODE_WIDTH as NODE_WIDTH } from "@de-nile/pid-viewer";

export function symbolSizeFor(kind: SymbolKind) {
  return symbolSizes[equipmentKinds[kind]];
}

export function portsFor(kind: SymbolKind) {
  return symbolPorts[equipmentKinds[kind]];
}

/**
 * How much of each side of the symbol box is empty space around the drawn
 * artwork (px, unrotated). Used so labels may sit in that empty space.
 */
export const inkInset = {
  tank: { x: 36, y: 0 },
  engine: { x: 53, y: 0 },
  pneumaticValve: { x: 0, y: 4 },
  checkValve: { x: 0, y: 21 },
  pressureTransducer: { x: 5, y: 0 }
} as const satisfies Record<
  SymbolKind,
  { x: number; y: number }
>;
