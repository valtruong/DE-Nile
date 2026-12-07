import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent
} from "react";
import {
  parseDiagram,
  type Diagram
} from "@de-nile/pid-viewer";
import ViewerDemo from "../ViewerDemo";
import { useDiagramApi } from "../diagram/DiagramApiContext";
import { diagramJson } from "../diagram/exportDiagram";
import { MAX_IMPORT_BYTES } from "../diagram/importDiagram";

export function DiagramPreview({
  id,
  onBack
}: {
  id: string;
  onBack: () => void;
}) {
  const { getDiagram } = useDiagramApi();
  const [saved, setSaved] = useState<Diagram>();
  const [file, setFile] = useState<{
    name: string;
    diagram: Diagram;
    revision: number;
  }>();
  const [error, setError] = useState("");
  const selection = useRef(0);

  useEffect(() => {
    let cancelled = false;
    getDiagram(id).then(
      (result) => {
        if (!cancelled)
          setSaved(parseDiagram(diagramJson(result.diagram)));
      },
      (err) => {
        if (!cancelled) setError(err.message);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [getDiagram, id]);

  async function loadFile(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const input = event.currentTarget;
    const picked = input.files?.[0];
    input.value = "";
    if (!picked) return;
    const request = ++selection.current;
    if (picked.size > MAX_IMPORT_BYTES) {
      setError("Choose a diagram JSON file under 1 MB.");
      return;
    }
    try {
      const diagram = parseDiagram(await picked.text());
      if (request === selection.current) {
        setFile({
          name: picked.name,
          diagram,
          revision: request
        });
        setError("");
      }
    } catch {
      if (request === selection.current) {
        setError(
          "This file is not valid DE-Nile diagram JSON."
        );
      }
    }
  }

  const diagram = file?.diagram ?? saved;
  return (
    <>
      {diagram ? (
        <ViewerDemo
          key={file?.revision ?? "saved"}
          previewDiagram={diagram}
          previewControls={
            <>
              <button type="button" onClick={onBack}>
                Back to editor
              </button>
              <label className="river-preview-file">
                Load exported JSON
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={loadFile}
                />
              </label>
              <span role="status">
                {file
                  ? `Loaded ${file.name}`
                  : "Showing saved diagram"}
              </span>
              {error && <span role="alert">{error}</span>}
            </>
          }
        />
      ) : (
        <main className="diagram-page-message">
          {error ? (
            <p role="alert">{error}</p>
          ) : (
            <p>Loading saved diagram…</p>
          )}
          <button
            type="button"
            className="btn-secondary"
            onClick={onBack}>
            Back to editor
          </button>
        </main>
      )}
    </>
  );
}
