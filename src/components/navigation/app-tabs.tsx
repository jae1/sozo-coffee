"use client";

import type { MemberSession } from "@/lib/auth/member-session";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { CSSProperties } from "react";

type TabItem = {
  href: string;
  label: string;
  match: (pathname: string, tab: string | null) => boolean;
  orderTab?: "order" | "status";
};

export function AppTabs({
  session,
  onOrderTabChange,
}: {
  session: MemberSession;
  onOrderTabChange?: (tab: "order" | "status") => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeOrderTab = searchParams.get("tab");
  const canUseBoard = session.role === "barista" || session.role === "admin";
  const canUseAdmin = session.role === "admin";
  const tabs: TabItem[] = [
    {
      href: "/order",
      label: "Order",
      match: (currentPath, tab) => currentPath === "/order" && tab !== "status",
      orderTab: "order",
    },
    {
      href: "/order?tab=status",
      label: "Status",
      match: (currentPath, tab) => currentPath === "/order" && tab === "status",
      orderTab: "status",
    },
    ...(canUseBoard
      ? [{
          href: "/barista",
          label: "Board",
          match: (currentPath: string) => currentPath === "/barista",
        }]
      : []),
    ...(canUseAdmin
      ? [{
          href: "/admin",
          label: "Admin",
          match: (currentPath: string) => currentPath === "/admin",
        }]
      : []),
    {
      href: "/account",
      label: "Account",
      match: (currentPath) => currentPath === "/account",
    },
  ];
  const activeIndex = Math.max(0, tabs.findIndex((item) => item.match(pathname, activeOrderTab)));
  const tabStyle = {
    "--active-index": activeIndex,
    "--tab-count": tabs.length,
  } as CSSProperties;

  return (
    <nav aria-label="Primary" className="app-tabs" style={tabStyle}>
      <span aria-hidden="true" className="app-tabs__indicator" />
      {tabs.map((item) => {
        const active = item.match(pathname, activeOrderTab);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={active ? "is-active" : ""}
            href={item.href}
            key={item.href}
            onClick={() => item.orderTab && onOrderTabChange?.(item.orderTab)}
            scroll={item.orderTab ? false : undefined}
          >
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
