"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  const crumbs = segments.map((segment, index) => {
    const href = "/" + segments.slice(0, index + 1).join("/");
    const label = segment
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const isFirst = index === 0;
    const isLast = index === segments.length - 1;

    return { href, label: isFirst ? "Dashboard" : label, isLast };
  });

  return (
    <nav className="flex items-center gap-1.5 text-[13px]">
      {crumbs.map((crumb) => (
        <Fragment key={crumb.href}>
          {crumb.isLast ? (
            <span className="font-medium text-[#1d1d1f]">{crumb.label}</span>
          ) : (
            <Link
              href={crumb.href}
              className="text-[rgba(0,0,0,0.48)] transition-colors hover:text-[#1d1d1f]"
            >
              {crumb.label}
            </Link>
          )}
          {!crumb.isLast && (
            <ChevronRight className="h-3 w-3 text-[rgba(0,0,0,0.3)]" />
          )}
        </Fragment>
      ))}
    </nav>
  );
}
