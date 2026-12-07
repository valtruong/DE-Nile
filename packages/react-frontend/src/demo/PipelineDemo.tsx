import { useState } from "react";
import App from "../App";
import { AdminApiContext } from "../auth/AdminApiContext";
import type { Role } from "../auth/roles";
import { AuthContext } from "../auth/AuthContext";
import { DiagramApiContext } from "../diagram/DiagramApiContext";
import { DemoProfile, type DemoTeam } from "./DemoProfile";
import { createDemoPeople } from "./demoPeople";
import { createDemoDiagramApi } from "./demoDiagramApi";
import "../pages/SignInPage.css";

async function demoAccountOnly() {
  throw new Error(
    "Account actions are unavailable in the demo."
  );
}

export default function PipelineDemo() {
  const [people] = useState(createDemoPeople);
  const [user, setUser] = useState(people.getUser);
  const [api] = useState(() =>
    createDemoDiagramApi(people.getUser)
  );
  const [teams, setTeams] = useState<DemoTeam[]>(() => [
    {
      id: "nile",
      name: "NILE demo team",
      memberIds: people.listPeople().map((member) => member.id)
    }
  ]);
  const [signedIn, setSignedIn] = useState(false);

  function start(role: Role) {
    setUser(people.updateProfile(user.name, role));
    window.location.hash =
      role === "admin" ? "users" : "diagrams";
    setSignedIn(true);
  }

  if (!signedIn) {
    return (
      <main className="signin">
        <section
          className="signin-card"
          aria-labelledby="demo-signin-title">
          <h1 id="demo-signin-title" className="signin-title">
            DE-Nile demo sign-in
          </h1>
          <p className="signin-subtitle">
            Choose the admin demo to show Users &amp; Roles, or
            start as an editor to show the diagram workflow.
          </p>
          <div className="demo-entry-actions">
            <button
              type="button"
              className="signin-primary"
              onClick={() => start("admin")}>
              Continue as demo admin
            </button>
            <button
              type="button"
              className="signin-secondary"
              onClick={() => start("editor")}>
              Continue as demo editor
            </button>
          </div>
          <p className="signin-note">
            No account needed. Demo changes stay in this tab
            until you refresh.
          </p>
        </section>
      </main>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        session: { status: "signedIn", user },
        role: user.role,
        signIn: demoAccountOnly,
        verifyEmail: demoAccountOnly,
        resetPassword: demoAccountOnly,
        continueAsViewer() {},
        refreshUser: async () => setUser(people.getUser()),
        signOut: async () => setSignedIn(false)
      }}>
      <DiagramApiContext.Provider value={api}>
        <AdminApiContext.Provider
          value={{ api: people.api, demo: true }}>
          <App
            demoProfile={
              <DemoProfile
                user={user}
                listMembers={people.listPeople}
                teams={teams}
                setTeams={setTeams}
                onUpdateProfile={(name, role) =>
                  setUser(people.updateProfile(name, role))
                }
              />
            }
          />
        </AdminApiContext.Provider>
      </DiagramApiContext.Provider>
    </AuthContext.Provider>
  );
}
