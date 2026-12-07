import type { AdminApi } from "../auth/AdminApiContext";
import type { AdminUser, Invite } from "../auth/adminApi";
import { AuthError } from "../auth/authApi";
import type { Role } from "../auth/roles";

const actorId = "demo-profile";

export function createDemoPeople() {
  const members = new Map<string, AdminUser>([
    [
      actorId,
      {
        id: actorId,
        name: "Alex Morgan",
        email: "demo@example.test",
        role: "editor",
        emailVerified: true
      }
    ],
    [
      "sam",
      {
        id: "sam",
        name: "Sam Rivera",
        email: "sam@example.test",
        role: "editor",
        emailVerified: true
      }
    ]
  ]);
  const invites = new Map<string, Invite>();
  for (const [email, role] of [
    ["casey@example.test", "admin"],
    ["jordan@example.test", "viewer"]
  ] as const) {
    invites.set(email, {
      email,
      role,
      invitedByName: "Alex Morgan",
      createdAt: Date.now()
    });
  }

  function getUser() {
    return members.get(actorId)!;
  }

  function listPeople() {
    return [...members.values()];
  }

  function requireAdmin() {
    if (getUser().role !== "admin")
      throw new AuthError("This needs admin permissions.");
  }

  function getMember(id: string) {
    const member = members.get(id);
    if (!member)
      throw new AuthError(
        "This demo member could not be found."
      );
    return member;
  }

  function protectLastAdmin(member: AdminUser) {
    if (
      member.role === "admin" &&
      listPeople().filter((user) => user.role === "admin")
        .length === 1
    ) {
      throw new AuthError(
        "At least one admin must remain.",
        "LAST_ADMIN"
      );
    }
  }

  const api: AdminApi = {
    async listUsers() {
      requireAdmin();
      return listPeople();
    },
    async listInvites() {
      requireAdmin();
      return [...invites.values()];
    },
    async changeRole(id, role) {
      requireAdmin();
      const member = getMember(id);
      if (role !== "admin") protectLastAdmin(member);
      const updated = { ...member, role };
      members.set(id, updated);
      return updated;
    },
    async removeUser(id) {
      requireAdmin();
      if (id === actorId)
        throw new AuthError(
          "You can’t remove your own demo profile."
        );
      protectLastAdmin(getMember(id));
      members.delete(id);
    },
    async invite(email, role) {
      requireAdmin();
      const address = email.trim().toLowerCase();
      if (
        listPeople().some((member) => member.email === address)
      ) {
        throw new AuthError(
          "That address already belongs to a demo member."
        );
      }
      const invite = {
        email: address,
        role,
        invitedByName: getUser().name,
        createdAt: Date.now()
      };
      invites.set(address, invite);
      return invite;
    },
    async revokeInvite(email) {
      requireAdmin();
      invites.delete(email);
    }
  };

  return {
    api,
    getUser,
    listPeople,
    updateProfile(name: string, role: Role) {
      const next = { ...getUser(), name, role };
      members.set(actorId, next);
      return next;
    }
  };
}
