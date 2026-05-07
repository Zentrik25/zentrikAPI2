"use client";

import { usePathname } from "next/navigation";
import { Header } from "./header";

const NO_HEADER_PREFIXES = ["/login", "/register", "/dashboard"];

export function AppHeader() {
  const pathname = usePathname();

  if (pathname === "/") {
    return null;
  }

  // Auth pages and dashboard have their own self-contained headers/layouts
  if (NO_HEADER_PREFIXES.some((p) => pathname.startsWith(p))) {
    return null;
  }

  return <Header />;
}
