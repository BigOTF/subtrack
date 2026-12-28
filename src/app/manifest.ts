import small from "./install/icon192.png";
import large from "./install/icon512.png";
import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Subtrack",
    short_name: "Subtrack",
    description: "Manage your subscriptions and renewals",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    theme_color: "#063f38",
    background_color: "#063f38",
    icons: [192, 512].map((size) => ({
      src: size === 192 ? small.src : large.src,
      sizes: size + "x" + size,
      type: "image/png",
    })),
  };
}
