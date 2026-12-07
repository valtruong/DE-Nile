import { useState, type FormEvent } from "react";
import {
  bindingSchema,
  type Binding
} from "@de-nile/pid-viewer";
import type { SymbolKind } from "../diagram/types";

type StateDraft = {
  id: number;
  value: string;
  label: string;
  color: string;
  visualState:
    NonNullable<Binding["states"]>[number]["visualState"] | "";
};

const artwork = {
  tank: [
    { value: "full", label: "Full tank" },
    { value: "half", label: "Half-full tank" },
    { value: "empty", label: "Empty tank" }
  ],
  pneumaticValve: [
    { value: "open", label: "Open valve" },
    { value: "closedPV1", label: "Closed valve (style 1)" },
    { value: "closedPV2", label: "Closed valve (style 2)" }
  ],
  checkValve: [],
  pressureTransducer: [],
  engine: []
} as const;

function stateValue(value: string, type: Binding["valueType"]) {
  if (type === "number")
    return value.trim() ? Number(value) : NaN;
  if (type === "boolean") {
    if (value === "true") return true;
    if (value === "false") return false;
    return undefined;
  }
  return value;
}

export function TelemetryBindingEditor({
  binding,
  kind,
  onChange
}: {
  binding?: Binding;
  kind: SymbolKind;
  onChange: (binding: Binding | undefined) => void;
}) {
  const [topic, setTopic] = useState(binding?.topic ?? "");
  const [valueType, setValueType] = useState<
    Binding["valueType"]
  >(binding?.valueType ?? "number");
  const [unit, setUnit] = useState(binding?.unit ?? "");
  const [precision, setPrecision] = useState(
    binding?.precision === undefined
      ? ""
      : String(binding.precision)
  );
  const [states, setStates] = useState<StateDraft[]>(
    () =>
      binding?.states?.map((state, id) => ({
        id,
        value: String(state.value),
        label: state.label,
        color: state.color ?? "",
        visualState: state.visualState ?? ""
      })) ?? []
  );
  const [nextId, setNextId] = useState(states.length);
  const [error, setError] = useState("");
  const artworkOptions = artwork[kind];

  function updateState(
    id: number,
    changes: Partial<StateDraft>
  ) {
    setStates((current) =>
      current.map((state) =>
        state.id === id ? { ...state, ...changes } : state
      )
    );
  }

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!topic.trim()) {
      setError("Enter the exact telemetry topic.");
      return;
    }
    const result = bindingSchema.safeParse({
      topic: topic.trim(),
      valueType,
      ...(unit.trim() ? { unit: unit.trim() } : {}),
      ...(valueType === "number" && precision !== ""
        ? { precision: Number(precision) }
        : {}),
      ...(states.length
        ? {
            states: states.map((state) => ({
              value: stateValue(state.value, valueType),
              label: state.label.trim(),
              ...(state.color.trim()
                ? { color: state.color.trim() }
                : {}),
              ...(state.visualState
                ? { visualState: state.visualState }
                : {})
            }))
          }
        : {})
    });
    if (!result.success) {
      const issue = result.error.issues[0];
      const [field, index, property] = issue.path;
      if (field === "states") {
        const row = `State ${Number(index) + 1}`;
        const message =
          property === "value"
            ? `Enter a valid ${valueType} value.`
            : property === "label"
              ? "Enter a display label."
              : issue.message;
        setError(`${row}. ${message}`);
      } else {
        setError(
          field === "precision"
            ? "Enter 0 to 6 decimal places."
            : issue.message
        );
      }
      return;
    }
    setError("");
    onChange(result.data);
  }

  return (
    <form
      className="denile-binding"
      onSubmit={apply}
      noValidate>
      <p className="denile-field__hint">
        Use the exact topic supplied by RiverDash. Apply the
        binding, then save the diagram.
      </p>
      <label className="denile-field">
        <span>Telemetry topic</span>
        <input
          value={topic}
          maxLength={200}
          onChange={(event) => setTopic(event.target.value)}
        />
      </label>
      <label className="denile-field">
        <span>Value type</span>
        <select
          value={valueType}
          onChange={(event) =>
            setValueType(
              event.target.value as Binding["valueType"]
            )
          }>
          <option value="number">Number</option>
          <option value="string">Text</option>
          <option value="boolean">True or false</option>
        </select>
      </label>
      <label className="denile-field">
        <span>Unit (optional)</span>
        <input
          value={unit}
          onChange={(event) => setUnit(event.target.value)}
        />
      </label>
      {valueType === "number" && (
        <label className="denile-field">
          <span>Decimal places (optional)</span>
          <input
            type="number"
            min={0}
            max={6}
            placeholder="1"
            value={precision}
            onChange={(event) =>
              setPrecision(event.target.value)
            }
          />
        </label>
      )}
      {states.map((state, index) => (
        <fieldset
          className="denile-binding__state"
          key={state.id}>
          <legend>State {index + 1}</legend>
          <label className="denile-field">
            <span>Incoming value</span>
            {valueType === "boolean" ? (
              <select
                value={state.value}
                onChange={(event) =>
                  updateState(state.id, {
                    value: event.target.value
                  })
                }>
                <option value="">Choose a value</option>
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            ) : (
              <input
                value={state.value}
                type={
                  valueType === "number" ? "number" : "text"
                }
                step="any"
                onChange={(event) =>
                  updateState(state.id, {
                    value: event.target.value
                  })
                }
              />
            )}
          </label>
          <label className="denile-field">
            <span>Display label</span>
            <input
              value={state.label}
              onChange={(event) =>
                updateState(state.id, {
                  label: event.target.value
                })
              }
            />
          </label>
          <label className="denile-field">
            <span>Color (optional)</span>
            <input
              placeholder="#16794b"
              value={state.color}
              onChange={(event) =>
                updateState(state.id, {
                  color: event.target.value
                })
              }
            />
          </label>
          {(artworkOptions.length > 0 || state.visualState) && (
            <label className="denile-field">
              <span>Symbol artwork (optional)</span>
              <select
                value={state.visualState}
                onChange={(event) =>
                  updateState(state.id, {
                    visualState: event.target
                      .value as StateDraft["visualState"]
                  })
                }>
                <option value="">Default artwork</option>
                {state.visualState &&
                  !artworkOptions.some(
                    (option) =>
                      option.value === state.visualState
                  ) && (
                    <option value={state.visualState}>
                      {state.visualState}
                    </option>
                  )}
                {artworkOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            className="btn-secondary"
            onClick={() =>
              setStates((current) =>
                current.filter((entry) => entry.id !== state.id)
              )
            }>
            Remove state {index + 1}
          </button>
        </fieldset>
      ))}
      {error && (
        <p className="denile-field__error" role="alert">
          {error}
        </p>
      )}
      <div className="denile-binding__actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setStates([
              ...states,
              {
                id: nextId,
                value: "",
                label: "",
                color: "",
                visualState: ""
              }
            ]);
            setNextId(nextId + 1);
          }}>
          Add state mapping
        </button>
        <button type="submit" className="btn-primary">
          Apply binding
        </button>
        {binding && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onChange(undefined)}>
            Remove binding
          </button>
        )}
      </div>
    </form>
  );
}
