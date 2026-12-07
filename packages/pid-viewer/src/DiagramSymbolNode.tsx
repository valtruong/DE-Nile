import {
  Handle,
  Position,
  useUpdateNodeInternals,
  type Node,
  type NodeProps
} from "@xyflow/react";

import type { Binding, Equipment } from "./diagram";
import type { Reading } from "./telemetry";
import type { EquipmentVisualState } from "./symbols";
import {
  useEffect,
  type CSSProperties,
  type ReactNode
} from "react";
import {
  isDefaultOrientation,
  normalizeOrientation,
  orientationTransform,
  orientPoint,
  orientPosition,
  type Orientation
} from "./orientation";
type SymbolKind = Equipment["kind"];
export type DiagramSymbolNode = Node<{
  kind: SymbolKind;
  label: string;
  visualState?: EquipmentVisualState;
  binding?: Binding;
  orientation?: Equipment["orientation"];
  reading?: Reading;
  symbol?: ReactNode;
}>;

import { EquipmentSymbol } from "./symbols";
import { formatReading } from "./telemetry";
import { stateArtworkColor } from "./DiagramLegend";

/** Artwork changes only for an explicitly mapped, confirmed live value. */
export function resolveEquipmentVisualState(
  equipment: Equipment,
  reading?: Reading
) {
  return reading?.status === "available" && !reading.freshness
    ? equipment.binding?.states?.find(
        (state) => state.value === reading.value
      )?.visualState
    : undefined;
}

const symbolSizes = {
  tank: 130,
  engine: 180,
  "pneumatic-valve": 70,
  "check-valve": 70,
  "pressure-transducer": 50
} as const satisfies Record<SymbolKind, number>;

function ValveStateLabel({
  state,
  color,
  label
}: {
  state: "open" | "closedPV1" | "closedPV2" | undefined;
  color?: string;
  label?: string;
}) {
  if (!state) return null;

  const details = {
    open: {
      label: "OPEN",
      color: "var(--pid-state-open)"
    },
    closedPV1: {
      label: "CLOSED",
      color: "var(--pid-state-closed)"
    },
    closedPV2: {
      label: "CLOSED",
      color: "var(--pid-state-closed)"
    }
  }[state];

  return (
    <div
      style={{
        marginTop: "4px",
        color: "var(--pid-stroke)",
        fontSize: "11px",
        fontWeight: 700
      }}>
      <span
        aria-hidden="true"
        style={{
          display: "inline-block",
          width: 7,
          height: 7,
          marginRight: 4,
          backgroundColor: color ?? details.color
        }}
      />
      {label ?? details.label}
    </div>
  );
}

const ports = {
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
};

function SymbolPorts({
  kind,
  connectable,
  orientation
}: {
  kind: SymbolKind;
  connectable: boolean;
  orientation: Orientation;
}) {
  const unchanged = isDefaultOrientation(orientation);
  return ports[kind].flatMap((port) => {
    const point = unchanged
      ? port
      : orientPoint(port, orientation);
    const position = orientPosition(port.position, orientation);
    return (["source", "target"] as const).map((type) => {
      const id = `${port.id}-${type}`;
      return (
        <Handle
          key={id}
          id={id}
          type={type}
          position={position}
          isConnectable={connectable}
          style={{
            width: 10,
            height: 10,
            top: `${point.y}%`,
            left: `${point.x}%`,
            transform: unchanged
              ? undefined
              : "translate(-50%, -50%)",
            background: "transparent",
            border: "none"
          }}
        />
      );
    });
  });
}

export function DiagramSymbolNodeView({
  id,
  data,
  isConnectable
}: NodeProps<DiagramSymbolNode>) {
  const symbolSize = symbolSizes[data.kind];
  const orientation = normalizeOrientation(data.orientation);
  const { rotation, flipX } = orientation;
  const updateNodeInternals = useUpdateNodeInternals();
  useEffect(() => {
    updateNodeInternals(id);
  }, [id, rotation, flipX, updateNodeInternals]);
  const display = data.binding
    ? formatReading(data.binding, data.reading)
    : undefined;

  const isPressureTransducer =
    data.kind === "pressure-transducer";

  const valveState =
    data.visualState === "open" ||
    data.visualState === "closedPV1" ||
    data.visualState === "closedPV2"
      ? data.visualState
      : undefined;
  const reading = data.reading;
  const confirmedState =
    reading?.status === "available" && !reading.freshness
      ? data.binding?.states?.find(
          (state) => state.value === reading.value
        )
      : undefined;
  const artworkColor = confirmedState
    ? stateArtworkColor(confirmedState)
    : undefined;

  return (
    <div
      style={
        {
          position: "relative",
          width: "120px",
          textAlign: "center",
          color: "var(--pid-stroke)",
          ...(confirmedState?.color
            ? {
                "--pid-valve-open": confirmedState.color,
                "--pid-valve-closed": confirmedState.color,
                "--pid-tank-fluid": confirmedState.color
              }
            : {})
        } as CSSProperties
      }>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: `${symbolSize}px`
        }}>
        <div
          style={{
            position: "relative",
            width: `${symbolSize}px`,
            height: `${symbolSize}px`
          }}>
          <div
            style={{
              width: symbolSize,
              height: symbolSize,
              transform: isDefaultOrientation(orientation)
                ? undefined
                : orientationTransform(orientation)
            }}>
            {data.symbol ?? (
              <EquipmentSymbol
                kind={data.kind}
                visualState={data.visualState}
                size={symbolSize}
              />
            )}
          </div>
          <SymbolPorts
            kind={data.kind}
            connectable={isConnectable}
            orientation={orientation}
          />
        </div>
      </div>

      <div
        style={
          isPressureTransducer
            ? {
                position: "absolute",
                top: "6px",
                left: "calc(50% + 32px)",
                width: "150px",
                textAlign: "left",
                lineHeight: 1.2
              }
            : undefined
        }>
        {data.label}
      </div>

      {data.kind === "pneumatic-valve" && (
        // Reserve the status line so stale/unavailable transitions keep ports fixed.
        <div style={{ height: "19px", display: "flow-root" }}>
          <ValveStateLabel
            state={valveState}
            color={artworkColor}
            label={confirmedState?.label}
          />
        </div>
      )}
      {display && (
        <div
          className="pid-telemetry-reading"
          style={{
            width: "100%",
            minHeight: "7em",
            paddingTop: "4px",
            fontSize: "12px",
            lineHeight: 1.4,
            color:
              data.reading?.status === "stale"
                ? "var(--pid-state-stale)"
                : "var(--pid-stroke)"
          }}>
          {data.kind === "pneumatic-valve" && valveState
            ? null
            : display.text}
        </div>
      )}
    </div>
  );
}
