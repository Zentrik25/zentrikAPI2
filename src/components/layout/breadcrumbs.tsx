"use client";

import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function humanise(segment: string): string {
  return segment.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function Breadcrumbs() {
  const pathname = usePathname();
  const { data: workspaces } = useWorkspaces();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  const crumbs = segments.map((segment, index) => {
    const href = "/" + segments.slice(0, index + 1).join("/");
    const isFirst = index === 0;
    const isLast = index === segments.length - 1;

    let label: string;
    if (isFirst) {
      label = "Dashboard";
    } else if (UUID_RE.test(segment)) {
      const workspace = workspaces?.find((ws) => ws.id === segment);
      label = workspace?.name ?? humanise(segments[index - 1] ?? segment);
    } else {
      label = humanise(segment);
    }

    return { href, label, isLast };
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
