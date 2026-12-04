import path from "node:path";
import { fileURLToPath } from "node:url";
import { MongoClient } from "mongodb";
import {
  createJsonInviteStore,
  createMongoInviteStore
} from "./auth/inviteStore.js";
import {
  createJsonDiagramStore,
  createMongoDiagramStore
} from "./diagrams/diagramStore.js";
import {
  createJsonUserStore,
  createMongoUserStore
} from "./auth/userStore.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_USERS_FILE = path.join(
  here,
  "..",
  "data",
  "users.json"
);

// Picks where accounts live, based on the environment:
//
//   MONGODB_URI set  -> the shared team database
//   otherwise        -> data/users.json on this laptop only
//
// Returns { userStore, inviteStore, diagramStore, where, close }.
export async function openUserStore(env = process.env) {
  if (env.MONGODB_URI) {
    const client = new MongoClient(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10_000
    });
    try {
      await client.connect();
    } catch (err) {
      throw new Error(
        `Couldn't connect to MongoDB. Check MONGODB_URI in .env and that your IP is allowed in Atlas → Network Access.\n  ${err.message}`,
        { cause: err }
      );
    }
    const db = client.db(env.MONGODB_DB ?? "denile");
    return {
      userStore: await createMongoUserStore(db),
      inviteStore: await createMongoInviteStore(db),
      diagramStore: await createMongoDiagramStore(db),
      where: `MongoDB database "${db.databaseName}"`,
      // Exposed so sessions can live in the same database.
      mongo: { client, dbName: db.databaseName },
      close: () => client.close()
    };
  }

  // Vercel's file system is read-only, so JSON files can't
  // hold accounts there.
  if (env.VERCEL) {
    throw new Error(
      "Set MONGODB_URI in the Vercel project's Environment Variables."
    );
  }

  const usersFile = env.USERS_FILE ?? DEFAULT_USERS_FILE;
  return {
    userStore: createJsonUserStore(usersFile),
    inviteStore: createJsonInviteStore(
      path.join(path.dirname(usersFile), "invites.json")
    ),
    diagramStore: createJsonDiagramStore(
      path.join(path.dirname(usersFile), "diagrams.json")
    ),
    where: `${usersFile} (this laptop only; set MONGODB_URI to share accounts)`,
    close: async () => {}
  };
}
