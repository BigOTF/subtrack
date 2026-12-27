export const site = new URL(
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "http://localhost:3000",
);
export const title = "Subtrack | Subscription tracker and renewal reminders";
export const description =
  "Track subscription costs in naira, dollars, pounds and euros. Preview savings, check upcoming payments and get email reminders before bills renew.";
