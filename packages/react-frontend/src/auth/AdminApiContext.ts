import { createContext, useContext } from "react";
import * as adminApi from "./adminApi";

export type AdminApi = typeof adminApi;

export const AdminApiContext = createContext({
  api: adminApi,
  demo: false
});

export function useAdminApi() {
  return useContext(AdminApiContext);
}
