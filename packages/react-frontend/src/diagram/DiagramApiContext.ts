import { createContext, useContext } from "react";
import * as diagramApi from "./diagramApi";

export type DiagramApi = typeof diagramApi;

export const DiagramApiContext =
  createContext<DiagramApi>(diagramApi);

export function useDiagramApi() {
  return useContext(DiagramApiContext);
}
