import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "./auth/AuthContext";
import { isAdmin } from "./auth/roles";
import { AppHeader, type Page } from "./components/AppHeader";
import { Modal } from "./components/Modal";
import { DiagramPreview } from "./demo/DiagramPreview";
import ViewerDemo from "./demo/ViewerDemo";
import { AuthScreens } from "./pages/AuthScreens";
import { DiagramPage } from "./pages/DiagramPage";
import { ImportPage } from "./pages/ImportPage";
import { LibraryPage } from "./pages/LibraryPage";
import { UsersPage } from "./pages/UsersPage";

// Pages live in the URL hash so refresh and the back button work:
//   #diagrams (or nothing)  diagram library
//   #diagram/<id>           one saved diagram ("new" = starter)
//   #import                 import a P&ID file (editors)
//   #users                  Users & Roles (admins)
//   #profile                Demo profile and teams
type Route =
  | { page: "diagrams" }
  | { page: "import" }
  | { page: "diagram" | "preview"; id: string }
  | { page: "users" | "profile" };

function routeFromHash(): Route {
  const hash = (window.location.hash ?? "").slice(1);
  if (hash === "users" || hash === "profile")
    return { page: hash };
  if (hash === "import") return { page: "import" };
  const [page, encodedId] = hash.split("/", 2);
  if ((page === "diagram" || page === "preview") && encodedId) {
    try {
      return { page, id: decodeURIComponent(encodedId) };
    } catch {
      return { page: "diagrams" };
    }
  }
  return { page: "diagrams" };
}

function go(hash: string) {
  window.location.hash = hash;
}

function App({ demoProfile }: { demoProfile?: ReactNode }) {
  const pipelineDemo = demoProfile !== undefined;
  const { session, role } = useAuth();
  const [route, setRoute] = useState<Route>(routeFromHash);
  const [diagramDirty, setDiagramDirty] = useState(false);
  const [destination, setDestination] = useState<Page>();

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener("hashchange", onHash);
    return () =>
      window.removeEventListener("hashchange", onHash);
  }, []);

  // Checking the session cookie; avoid flashing the sign-in
  // screen at someone who is already signed in.
  if (session.status === "loading") return null;

  if (!role) return <AuthScreens />;

  // Keep the demo behind the same sign-in gate as the editor.
  if (
    !pipelineDemo &&
    new URLSearchParams(window.location.search).has(
      "viewerDemo"
    )
  ) {
    return (
      <>
        <AppHeader page="diagrams" onNavigate={() => {}} />
        <ViewerDemo />
      </>
    );
  }

  if (route.page === "preview" && pipelineDemo) {
    return (
      <DiagramPreview
        key={route.id}
        id={route.id}
        onBack={() =>
          go(`diagram/${encodeURIComponent(route.id)}`)
        }
      />
    );
  }

  const headerPage: Page =
    route.page === "users" || route.page === "profile"
      ? route.page
      : "diagrams";

  return (
    <>
      <AppHeader
        page={headerPage}
        demo={pipelineDemo}
        onNavigate={(next) => {
          if (
            pipelineDemo &&
            route.page === "diagram" &&
            diagramDirty
          )
            setDestination(next);
          else go(next);
        }}
      />
      {/* The server refuses admin calls from anyone else; this
          just keeps non-admins from seeing an empty page. */}
      {route.page === "users" && isAdmin(role) ? (
        <UsersPage />
      ) : route.page === "profile" && pipelineDemo ? (
        demoProfile
      ) : route.page === "import" ? (
        <ImportPage
          onCancel={() => go("diagrams")}
          onImported={(id) =>
            go(`diagram/${encodeURIComponent(id)}`)
          }
        />
      ) : route.page === "diagram" ? (
        <DiagramPage
          key={route.id}
          diagramId={route.id}
          onDirtyChange={
            pipelineDemo ? setDiagramDirty : undefined
          }
          onPreview={
            pipelineDemo
              ? (id) => go(`preview/${encodeURIComponent(id)}`)
              : undefined
          }
          onBack={() => go("diagrams")}
        />
      ) : (
        <LibraryPage
          onOpen={(id) =>
            go(`diagram/${encodeURIComponent(id)}`)
          }
          onNew={() => go("diagram/new")}
          onImport={() => go("import")}
        />
      )}
      {destination && (
        <Modal
          title="Leave without saving?"
          onClose={() => setDestination(undefined)}>
          <p className="modal-text">
            Save your diagram edits before leaving if you want
            to keep them.
          </p>
          <div className="modal-buttons">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setDestination(undefined)}>
              Keep editing
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                go(destination);
                setDestination(undefined);
              }}>
              Leave without saving
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

export default App;
