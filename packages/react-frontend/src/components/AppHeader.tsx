import { useAuth } from "../auth/AuthContext";
import {
  ROLE_BADGE,
  ROLE_INFO,
  initials,
  isAdmin
} from "../auth/roles";
import "./AppHeader.css";

export type Page = "diagrams" | "users" | "profile";

export function AppHeader({
  page,
  demo = false,
  onNavigate
}: {
  page: Page;
  demo?: boolean;
  onNavigate: (page: Page) => void;
}) {
  const { session, role, signOut } = useAuth();
  if (!role) return null;

  const name =
    session.status === "signedIn"
      ? session.user.name
      : "Operator";

  return (
    <header className="app-header">
      <div className="app-header-title">
        <span className="app-header-brand">RiverDash</span>
        <span className="app-header-sep">/</span>
        <span className="app-header-window">
          P&amp;ID window · DE-Nile
        </span>
        {(isAdmin(role) || demo) && (
          <nav className="app-header-nav" aria-label="Pages">
            <button
              type="button"
              aria-current={
                page === "diagrams" ? "page" : undefined
              }
              onClick={() => onNavigate("diagrams")}>
              Diagrams
            </button>
            {isAdmin(role) && (
              <button
                type="button"
                aria-current={
                  page === "users" ? "page" : undefined
                }
                onClick={() => onNavigate("users")}>
                Users &amp; Roles
              </button>
            )}
          </nav>
        )}
      </div>
      <div className="app-header-right">
        <span
          className={`role-badge role-badge-${role}`}
          data-testid="role-badge">
          {demo
            ? `Demo ${ROLE_INFO[role].label.toLowerCase()}`
            : ROLE_BADGE[role]}
        </span>
        {demo ? (
          <button
            type="button"
            className="avatar app-header-profile"
            aria-label="Profile & teams"
            aria-current={
              page === "profile" ? "page" : undefined
            }
            title={`${name} · Profile & teams`}
            onClick={() => onNavigate("profile")}>
            {initials(name)}
          </button>
        ) : (
          <span className="avatar" title={name}>
            {session.status === "signedIn"
              ? initials(name)
              : "OP"}
          </span>
        )}
        <button
          type="button"
          className="app-header-signout"
          onClick={() => void signOut()}>
          {session.status === "signedIn"
            ? "Sign out"
            : "Sign in"}
        </button>
      </div>
    </header>
  );
}
