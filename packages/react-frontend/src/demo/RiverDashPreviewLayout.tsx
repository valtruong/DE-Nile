import type { ReactNode } from "react";
import "./riverDashPreview.css";

function Placeholder({
  title,
  children
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="river-preview-module river-preview-placeholder">
      <h2 className="river-preview-module-title">{title}</h2>
      <div className="river-preview-placeholder-body">
        {children}
      </div>
    </section>
  );
}

export function RiverDashPreviewLayout({
  name,
  handoff,
  tools,
  simulation,
  children
}: {
  name: string;
  handoff?: ReactNode;
  tools: ReactNode;
  simulation: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="river-preview">
      <header className="river-preview-console">
        <div className="river-preview-identity">
          <span
            className="river-preview-mark"
            aria-hidden="true"
          />
          <div>
            <div className="river-preview-brand">
              NILE Console
            </div>
            <h1>RiverDash viewer preview</h1>
          </div>
        </div>
        <div
          className="river-preview-handoff"
          aria-label="Diagram handoff"
          role="group">
          {handoff}
        </div>
      </header>

      <div className="river-preview-workspace">
        <div className="river-preview-main">
          <section
            className="river-preview-module river-preview-pid"
            aria-labelledby="preview-pid-title">
            <div className="river-preview-pid-header">
              <div className="river-preview-pid-heading">
                <h2 id="preview-pid-title">P&amp;ID</h2>
                <span>{name}</span>
              </div>
              <span className="river-preview-simulation">
                Simulated telemetry
              </span>
            </div>
            <div
              className="river-preview-tools"
              role="toolbar"
              aria-label="P&ID viewer controls">
              {tools}
            </div>
            <div className="river-preview-stage">
              {children}
            </div>
            <div className="river-preview-tools river-preview-module-footer">
              {simulation}
            </div>
          </section>

          <div className="river-preview-support">
            <Placeholder title="Time series graph">
              <div
                className="river-preview-graph"
                aria-hidden="true"
              />
              <p>Trend display placeholder</p>
            </Placeholder>
            <Placeholder title="Stand simulator">
              <dl className="river-preview-rows">
                <div>
                  <dt>Scenario</dt>
                  <dd>Demo</dd>
                </div>
                <div>
                  <dt>Stand connection</dt>
                  <dd>Offline</dd>
                </div>
              </dl>
            </Placeholder>
          </div>
        </div>

        <aside
          className="river-preview-sidebar"
          aria-label="Dashboard placeholders">
          <Placeholder title="Telemetry overview">
            <dl className="river-preview-rows">
              <div>
                <dt>Fuel pressure</dt>
                <dd>—</dd>
              </div>
              <div>
                <dt>Oxidizer pressure</dt>
                <dd>—</dd>
              </div>
              <div>
                <dt>Valve state</dt>
                <dd>—</dd>
              </div>
            </dl>
          </Placeholder>
          <Placeholder title="Mode & valve control">
            <dl className="river-preview-rows">
              <div>
                <dt>Operating mode</dt>
                <dd>Read-only</dd>
              </div>
              <div>
                <dt>Valve commands</dt>
                <dd>Unavailable</dd>
              </div>
            </dl>
          </Placeholder>
          <Placeholder title="Operator events">
            <p>Event log placeholder</p>
            <div
              className="river-preview-log"
              aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </Placeholder>
        </aside>
      </div>
    </main>
  );
}
