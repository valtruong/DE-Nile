import { Position } from "@xyflow/react";
import type { Equipment } from "./diagram";

export const SYMBOL_NODE_WIDTH = 120;

/** Symbol box sizes in pixels, keyed by the saved equipment kind. */
export const symbolSizes = {
  tank: 130,
  engine: 180,
  "pneumatic-valve": 70,
  "check-valve": 70,
  "pressure-transducer": 50
} as const satisfies Record<Equipment["kind"], number>;

type SymbolPort = {
  id: string;
  position: Position;
  x: number;
  y: number;
};

/** Unrotated attachment coordinates as percentages of the symbol box. */
export const symbolPorts = {
  tank: [
    { id: "top", position: Position.Top, x: 50, y: 4.5 },
    { id: "bottom", position: Position.Bottom, x: 50, y: 88.5 }
  ],
  "pressure-transducer": [
    { id: "bottom", position: Position.Bottom, x: 50, y: 71 }
  ],
  engine: [
    { id: "fuel-top", position: Position.Top, x: 42, y: 3.5 },
    {
      id: "oxidizer-top",
      position: Position.Top,
      x: 58,
      y: 3.5
    }
  ],
  "pneumatic-valve": [
    { id: "left", position: Position.Left, x: 12, y: 57 },
    { id: "right", position: Position.Right, x: 60, y: 55.5 }
  ],
  "check-valve": [
    { id: "left", position: Position.Left, x: 25, y: 51.5 },
    { id: "right", position: Position.Right, x: 69, y: 51.5 }
  ]
} as const satisfies Record<
  Equipment["kind"],
  readonly SymbolPort[]
>;
