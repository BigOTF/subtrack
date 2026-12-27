import env from "@next/env";
import { gmailConfig, gmailTransport } from "../lib/gmail.ts";
env.loadEnvConfig(process.cwd());
const auth = gmailConfig();
if (!auth) {
  console.error("Set GMAIL_USER and a 16-character GMAIL_APP_PASSWORD first.");
  process.exitCode = 1;
} else {
  const transport = gmailTransport(auth);
  try {
    await transport.verify();
    console.log("Gmail SMTP authentication succeeded. No email sent.");
  } catch {
    console.error(
      "SMTP verification failed. Check the connection and Gmail app password.",
    );
    process.exitCode = 1;
  } finally {
    transport.close();
  }
}
