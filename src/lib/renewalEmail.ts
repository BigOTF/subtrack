function escape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
export function renewalEmail(service: string, due: string, amount: string) {
  const day = new Date(due + "T12:00:00Z").toLocaleDateString("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url =
    host && /^[a-z0-9.-]+$/i.test(host)
      ? "https://" + host + "/dashboard/renewals"
      : "";
  const name = service.replace(/[\r\n]/g, " ");
  return {
    subject: "Upcoming subscription renewal",
    text:
      name +
      " renews on " +
      due +
      " for " +
      amount +
      ".\n\n" +
      (url ? url + "\n\n" : "") +
      "You can change renewal emails in Subtrack workspace settings.",
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#eff4f2;font:16px/1.55 Arial,sans-serif;color:#132f2c">
<div style="display:none">Your next payment is due on ${day}.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;background:white;border-radius:22px;overflow:hidden">
<tr><td style="padding:22px 30px;background:#0e1918;color:#9af1d5;font-size:23px;font-weight:bold">Subtrack</td></tr>
<tr><td style="padding:28px 30px;text-align:left"><h1 style="font-size:26px;line-height:1.2;margin:0 0 14px">A bill is coming up</h1>
<p style="overflow-wrap:anywhere"><strong>${escape(name)}</strong> is scheduled to renew on <strong>${day}</strong>.</p>
<div style="background:#d9f6eb;border-radius:16px;padding:20px;margin:22px 0">Expected payment<br><strong style="font-size:28px;color:#07574e">${escape(amount)}</strong></div>
${url ? '<a style="display:inline-block;padding:13px 22px;border-radius:12px;background:#07574e;color:white;font-weight:bold;text-decoration:none" href="' + url + '">View renewals</a>' : ""}
<p style="color:#52665f;font-size:14px;margin:22px 0 0">This reminder uses the amount you entered. Subtrack never charges your card.</p></td></tr>
<tr><td style="padding:18px 30px;border-top:1px solid #e3ebe9;color:#52665f;font-size:13px">To change or stop these emails, open Workspace settings and adjust Renewal emails.</td></tr></table></td></tr></table></body></html>`,
  };
}
