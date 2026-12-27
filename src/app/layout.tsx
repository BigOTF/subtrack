import "@fontsource-variable/dm-sans/index.css";
import type { ReactNode } from "react";
export const metadata = {
  title: "Subtrack | Subscription manager",
  description: "Plan recurring payments and explore savings.",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
import "./globals.css";
