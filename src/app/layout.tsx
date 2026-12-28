import { site, title, description } from "@/lib/site";
import type { Metadata } from "next";
import "@fontsource-variable/dm-sans/index.css";
import type { ReactNode } from "react";
export const metadata: Metadata = {
  metadataBase: site,
  title,
  description,
  authors: [{ name: "Olamide Olorunfemi" }],
  openGraph: {
    siteName: "Subtrack",
    type: "website",
    title,
    description,
    url: site,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/opengraph-image"],
  },
};
import { Install } from "@/components/Install";
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html
      data-accounts={
        process.env.NEON_AUTH_BASE_URL &&
        (process.env.NEON_AUTH_COOKIE_SECRET?.length ?? 0) >= 32
          ? "enabled"
          : "disabled"
      }
      lang="en"
      className="[scrollbar-width:none] [&::-webkit-scrollbar]:hidden scroll-pt-40 lg:scroll-pt-24"
    >
      <body className="bg-[#fbfcfc] bg-[url(./grain.svg)] selection:bg-[#a1e2d6]">
        <Install />
        {children}
      </body>
    </html>
  );
}
import "./globals.css";
