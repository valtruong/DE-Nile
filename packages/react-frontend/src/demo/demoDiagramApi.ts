import {
  parseDiagram,
  type Diagram
} from "@de-nile/pid-viewer";
import { canEdit, type User } from "../auth/roles";
import { AuthError } from "../auth/authApi";
import type { DiagramApi } from "../diagram/DiagramApiContext";
import type { SavedDiagram } from "../diagram/diagramApi";
import { canvasToDiagram } from "../diagram/diagramFormat";
import { createStarterCanvas } from "../diagram/starterDiagram";

export function createDemoDiagramApi(
  getUser: () => User
): DiagramApi {
  const diagrams = new Map<string, SavedDiagram>();
  let nextId = 1;

  function get(id: string) {
    const saved = diagrams.get(id);
    if (!saved)
      throw new AuthError(
        "This demo diagram could not be found."
      );
    return saved;
  }

  function requireEditor() {
    if (!canEdit(getUser().role))
      throw new AuthError("This needs editor permissions.");
  }

  function save(
    id: string,
    name: string,
    diagram: Diagram,
    version: number,
    active: boolean
  ) {
    const entry = {
      id,
      name: name.trim(),
      diagram: parseDiagram({
        ...diagram,
        id,
        name: name.trim()
      }),
      version,
      active,
      componentCount: diagram.equipment.length,
      updatedAt: new Date().toISOString(),
      updatedByName: getUser().name
    };
    if (active) {
      for (const [key, other] of diagrams) {
        if (key !== id && other.active)
          diagrams.set(key, { ...other, active: false });
      }
    }
    diagrams.set(id, entry);
    return entry;
  }

  const sample = {
    id: "demo-sample",
    name: "Sample test-stand diagram"
  };
  save(
    sample.id,
    sample.name,
    canvasToDiagram(createStarterCanvas(), sample),
    1,
    true
  );

  return {
    async listDiagrams() {
      return Array.from(
        diagrams.values(),
        ({
          id,
          name,
          version,
          active,
          componentCount,
          updatedAt,
          updatedByName
        }) => ({
          id,
          name,
          version,
          active,
          componentCount,
          updatedAt,
          updatedByName
        })
      );
    },
    async getDiagram(id) {
      const diagram = get(id);
      if (!diagram.active && !canEdit(getUser().role)) {
        throw new AuthError(
          "Only the active diagram can be opened by operators.",
          "NOT_ACTIVE"
        );
      }
      return diagram;
    },
    async createDiagram(name, diagram, active) {
      requireEditor();
      return save(`demo-${nextId++}`, name, diagram, 1, active);
    },
    async updateDiagram(id, name, diagram, version, active) {
      requireEditor();
      const current = get(id);
      if (current.version !== version) {
        throw new AuthError(
          "A newer version of this diagram has already been saved.",
          "VERSION_CONFLICT"
        );
      }
      return save(
        id,
        name,
        diagram,
        version + 1,
        active || current.active
      );
    },
    async activateDiagram(id) {
      requireEditor();
      const saved = get(id);
      save(id, saved.name, saved.diagram, saved.version, true);
    },
    async deactivateDiagram(id) {
      requireEditor();
      const saved = get(id);
      diagrams.set(id, { ...saved, active: false });
    },
    async deleteDiagram(id) {
      requireEditor();
      if (get(id).active)
        throw new AuthError(
          "Make this diagram inactive before deleting it."
        );
      diagrams.delete(id);
    }
  };
}
