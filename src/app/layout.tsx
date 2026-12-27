import "@fontsource-variable/dm-sans/index.css";
import type { ReactNode } from "react";
export const metadata = {
  title: "Subtrack | Subscription manager",
  description: "Plan recurring payments and explore savings.",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="scroll-pt-40 lg:scroll-pt-24">
      <body className="bg-[#fbfcfc] bg-[url(./grain.svg)] selection:bg-[#a1e2d6]">
        {children}
      </body>
    </html>
  );
}
import "./globals.css";
