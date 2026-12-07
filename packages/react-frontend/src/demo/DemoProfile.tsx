import {
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction
} from "react";
import {
  ROLES,
  ROLE_INFO,
  initials,
  type Role,
  type User
} from "../auth/roles";
import "../pages/UsersPage.css";
import "./demoProfile.css";

export type DemoTeam = {
  id: string;
  name: string;
  memberIds: string[];
};

function TeamCard({
  team,
  members,
  manage,
  onUpdate
}: {
  team: DemoTeam;
  members: User[];
  manage: boolean;
  onUpdate: (memberIds: string[]) => void;
}) {
  const [memberId, setMemberId] = useState("");
  const current = members.filter((member) =>
    team.memberIds.includes(member.id)
  );
  const available = members.filter(
    (member) => !team.memberIds.includes(member.id)
  );
  const selected = available.some(
    (member) => member.id === memberId
  );

  return (
    <section
      className="demo-profile-team"
      aria-label={team.name}>
      <h3>{team.name}</h3>
      {current.length ? (
        <ul className="demo-profile-members">
          {current.map((member) => (
            <li key={member.id}>
              <div>
                <strong>{member.name}</strong>
                <span className="demo-profile-member-role">
                  {ROLE_INFO[member.role].label}
                </span>
              </div>
              {manage && (
                <button
                  type="button"
                  className="users-link"
                  aria-label={`Remove ${member.name} from ${team.name}`}
                  onClick={() =>
                    onUpdate(
                      team.memberIds.filter(
                        (id) => id !== member.id
                      )
                    )
                  }>
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>No members yet.</p>
      )}
      {manage && available.length > 0 && (
        <form
          className="demo-profile-inline"
          onSubmit={(event) => {
            event.preventDefault();
            if (!selected) return;
            onUpdate([...team.memberIds, memberId]);
            setMemberId("");
          }}>
          <label>
            Add member to {team.name}
            <select
              value={selected ? memberId : ""}
              onChange={(event) =>
                setMemberId(event.target.value)
              }>
              <option value="">Choose a member</option>
              {available.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="btn-secondary"
            disabled={!selected}>
            Add member
          </button>
        </form>
      )}
    </section>
  );
}

export function DemoProfile({
  user,
  listMembers,
  teams,
  setTeams,
  onUpdateProfile
}: {
  user: User;
  listMembers: () => User[];
  teams: DemoTeam[];
  setTeams: Dispatch<SetStateAction<DemoTeam[]>>;
  onUpdateProfile: (name: string, role: Role) => void;
}) {
  const [name, setName] = useState(user.name);
  const [teamName, setTeamName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const manage = user.role === "admin";
  const members = listMembers();

  function createTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!manage) return;
    const next = teamName.trim();
    if (
      !next ||
      teams.some(
        (team) => team.name.toLowerCase() === next.toLowerCase()
      )
    ) {
      setError(
        next
          ? "A team with that name already exists."
          : "Enter a team name."
      );
      return;
    }
    const team = {
      id: crypto.randomUUID(),
      name: next,
      memberIds: [user.id]
    };
    setTeams((current) => [...current, team]);
    setTeamName("");
    setError("");
    setNotice(`Created ${next}.`);
  }

  return (
    <main className="users demo-profile">
      <div className="users-head">
        <div>
          <h1 className="users-title">Profile &amp; teams</h1>
          <p className="users-subtitle">
            Switch roles and organize sample members. Demo
            changes stay in this tab.
          </p>
        </div>
      </div>
      {notice && (
        <p className="users-notice" role="status">
          {notice}
        </p>
      )}
      <div className="demo-profile-layout">
        <section
          className="users-card demo-profile-card"
          aria-labelledby="demo-profile-account">
          <h2 id="demo-profile-account">Demo profile</h2>
          <div className="users-person">
            <span className="users-avatar" aria-hidden="true">
              {initials(user.name)}
            </span>
            <div>
              <div className="users-name">{user.name}</div>
              <div className="users-email">{user.email}</div>
            </div>
          </div>
          <form
            className="demo-profile-inline"
            onSubmit={(event) => {
              event.preventDefault();
              if (!name.trim()) return;
              onUpdateProfile(name.trim(), user.role);
              setNotice("Demo profile saved.");
            }}>
            <label>
              Display name
              <input
                required
                value={name}
                maxLength={80}
                onChange={(event) =>
                  setName(event.target.value)
                }
              />
            </label>
            <button
              type="submit"
              className="btn-secondary"
              disabled={
                !name.trim() || name.trim() === user.name
              }>
              Save name
            </button>
          </form>
          <div className="demo-profile-role">
            <label>
              Preview role
              <select
                value={user.role}
                onChange={(event) => {
                  const role = event.target.value as Role;
                  onUpdateProfile(user.name, role);
                  setNotice(
                    `Now viewing as ${ROLE_INFO[role].label}.`
                  );
                  setError("");
                }}>
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_INFO[role].label}
                  </option>
                ))}
              </select>
            </label>
            <p>{ROLE_INFO[user.role].summary}</p>
          </div>
        </section>

        <section
          className="users-card demo-profile-card"
          aria-labelledby="demo-profile-teams">
          <h2 id="demo-profile-teams">Teams</h2>
          {manage ? (
            <form
              className="demo-profile-inline"
              onSubmit={createTeam}>
              <label>
                Team name
                <input
                  required
                  value={teamName}
                  maxLength={80}
                  onChange={(event) => {
                    setTeamName(event.target.value);
                    setError("");
                  }}
                />
              </label>
              <button type="submit" className="btn-primary">
                Create team
              </button>
            </form>
          ) : (
            <p>
              Switch the demo role to Admin to create teams or
              change membership.
            </p>
          )}
          {error && (
            <p className="demo-profile-error" role="alert">
              {error}
            </p>
          )}
          {teams.map((team) => (
            <TeamCard
              key={team.id}
              team={team}
              members={members}
              manage={manage}
              onUpdate={(memberIds) => {
                if (manage)
                  setTeams((current) =>
                    current.map((item) =>
                      item.id === team.id
                        ? { ...item, memberIds }
                        : item
                    )
                  );
              }}
            />
          ))}
        </section>
      </div>
    </main>
  );
}
