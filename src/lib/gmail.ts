import nodemailer from "nodemailer";
export function gmailConfig() {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (
    !user ||
    !pass ||
    pass.length !== 16 ||
    !/^[-a-z0-9._+]+@[-a-z0-9.]+$/i.test(user)
  )
    return null;
  return { user, pass };
}
export function gmailTransport(
  auth: NonNullable<ReturnType<typeof gmailConfig>>,
) {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}
export function failureStatus(error: unknown) {
  const e = error as { responseCode?: number; code?: string } | null;
  // Missing final acknowledgement can mean Gmail already accepted the email.
  return (e?.responseCode && e.responseCode >= 400 && e.responseCode < 600) ||
    ["EAUTH", "EDNS", "ECONNECTION"].includes(e?.code ?? "")
    ? "rejected"
    : "unknown";
}
