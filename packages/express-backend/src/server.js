// Builds the fully wired backend from environment variables.
// Shared by src/index.js (local `npm start`, which listens on a
// port) and api/index.mjs at the repo root (Vercel, which
// imports the app and runs it as a function).
import MongoStore from "connect-mongo";
import { createApp } from "./app.js";
import { createMailer } from "./auth/mailer.js";
import { openUserStore } from "./db.js";

export async function buildServer(env = process.env) {
  let sessionSecret = env.SESSION_SECRET;
  if (!sessionSecret) {
    if (env.NODE_ENV === "production") {
      throw new Error("Set SESSION_SECRET before starting.");
    }
    sessionSecret = "dev-only-secret-change-me";
    console.warn(
      "SESSION_SECRET not set; using a dev-only secret."
    );
  }

  // Who may create an account. Comma-separated; set it to an
  // empty string to allow any email.
  const allowedDomains = (
    env.ALLOWED_EMAIL_DOMAINS ?? "calpoly.edu"
  )
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);

  const store = await openUserStore(env);

  // With MongoDB, keep sessions there too, so a sign-in
  // survives restarts and works across Vercel instances.
  const sessionStore = store.mongo
    ? MongoStore.create({
        client: store.mongo.client,
        dbName: store.mongo.dbName,
        collectionName: "sessions"
      })
    : undefined;

  const mailer = createMailer();
  const app = createApp({
    userStore: store.userStore,
    inviteStore: store.inviteStore,
    diagramStore: store.diagramStore,
    // Where invite emails point people to sign up.
    appUrl: env.APP_URL ?? "http://localhost:5173",
    sessionSecret,
    sessionStore,
    mailer,
    allowedDomains
  });

  return { app, store, mailer };
}
