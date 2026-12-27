import "@fontsource-variable/dm-sans/index.css";
import type { ReactNode } from "react";
export const metadata = {
  title: "Subtrack | Subscription manager",
  description: "Plan recurring payments and explore savings.",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#eeeae1] selection:bg-[#d6bfaa]">
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-[url(./grain.svg)] opacity-[.065] mix-blend-multiply"
        />
      </body>
    </html>
  );
}
import "./globals.css";
