import {
  withUpdateTimeout,
  type Binding,
  type Diagram,
  type Scalar,
  type TelemetrySource
} from "@de-nile/pid-viewer";

// Explicit fixtures prevent an unknown tag from accidentally looking like a valve.
const fixtureSignals: Record<string, (tick: number) => Scalar> =
  {
    "demo.pressure.pt101": (tick) => 200 + 10 * Math.sin(tick),
    "demo.pressure.pt201": (tick) => 300 + 15 * Math.cos(tick),
    "demo.valve.pv101": (tick) =>
      tick % 2 ? "closed" : "open",
    "demo.valve.pv201": (tick) => (tick % 2 ? "open" : "closed")
  };

/** Local display simulation only; never sends hardware commands. */
function bindingSignal(
  binding: Binding
): (tick: number) => Scalar {
  const states = binding.states?.map((state) => state.value);
  if (states?.length)
    return (tick) => states[(tick - 1) % states.length];
  const fixture = Object.hasOwn(fixtureSignals, binding.topic)
    ? fixtureSignals[binding.topic]
    : undefined;
  if (fixture && typeof fixture(0) === binding.valueType)
    return fixture;
  if (binding.valueType === "number")
    return (tick) => 100 + 10 * Math.sin(tick);
  if (binding.valueType === "boolean")
    return (tick) => tick % 2 === 1;
  return (tick) => (tick % 2 ? "Sample A" : "Sample B");
}

export function createSimulation(diagram?: Diagram) {
  const signals = new Map(
    Object.entries(diagram ? {} : fixtureSignals)
  );
  for (const { binding } of diagram?.equipment ?? []) {
    if (binding && !signals.has(binding.topic))
      signals.set(binding.topic, bindingSignal(binding));
  }
  let paused = false;
  const raw: TelemetrySource = {
    subscribe(topic, listener) {
      const signal = signals.get(topic);
      if (!signal) {
        listener({
          status: "unavailable",
          message: "No simulated signal for this topic"
        });
        return () => {};
      }
      let tick = 0;
      const publish = () => {
        if (paused) return;
        listener({
          status: "available",
          value: signal(++tick)
        });
      };
      publish();
      const timer = setInterval(publish, 1500);
      return () => clearInterval(timer);
    }
  };
  return {
    source: withUpdateTimeout(raw),
    setPaused(value: boolean) {
      paused = value;
    }
  };
}
