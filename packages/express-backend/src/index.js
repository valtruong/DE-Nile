// Loads packages/express-backend/.env (shared team settings:
// database, email, secrets). It is git-ignored; copy
// .env.example to start.
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({
  path: path.join(here, "..", ".env"),
  quiet: true
});

const { buildServer } = await import("./server.js");

let built;
try {
  built = await buildServer();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
const { app, store, mailer } = built;

// Hosts like Azure or Render set PORT; locally it's 8000.
const port = Number(process.env.PORT ?? 8000);

app.listen(port, () => {
  console.log(`DE-Nile backend on http://localhost:${port}`);
  console.log(`Accounts: ${store.where}`);
  console.log(
    mailer.kind === "smtp"
      ? `Email: sending through ${process.env.SMTP_HOST}`
      : "Email: printed here (set SMTP_* in .env to send real email)"
  );
});
