// Vercel entry point. vercel.json rewrites every /api/* request
// here, and this runs the Express backend as one Vercel
// Function. The React app is served as static files from the
// same domain, so its relative /api calls and the session
// cookie keep working with no URL changes.
//
// Settings come from the Vercel project's Environment
// Variables (MONGODB_URI, SESSION_SECRET, SMTP_*, APP_URL...),
// not from a .env file.
import { buildServer } from "../packages/express-backend/src/server.js";

// Connect once per instance and reuse it for later requests.
let ready;

export default async function handler(req, res) {
  ready ??= buildServer().then(({ app }) => app);
  let app;
  try {
    app = await ready;
  } catch (err) {
    ready = undefined; // try again on the next request
    console.error(err);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({ error: "The server failed to start." })
    );
    return;
  }
  return app(req, res);
}
