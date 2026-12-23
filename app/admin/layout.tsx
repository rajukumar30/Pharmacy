import type { Metadata, Viewport } from "next";
import "./admin.css";
import { Shell } from "./shell";

export const metadata: Metadata = { title: "DNM Pharmacy admin", robots: { index: false }, icons: { icon: "/favicon.svg" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><Shell>{children}</Shell></body></html>;
}
