"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { notificationsApi } from "@/lib/api";
import { useAuth } from "@/lib/hooks/useAuth";

function DiamondLogo({ white = false }: { white?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L22 12L12 22L2 12L12 2Z" fill={white ? "white" : "#DB0011"} />
      <path d="M12 6L18 12L12 18L6 12L12 6Z" fill={white ? "rgba(255,255,255,0.3)" : "rgba(219,0,17,0.35)"} />
    </svg>
  );
}

export function TopBar() {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationsApi
      .unreadCount()
      .then((res) => setUnreadCount(res.data.data.unreadCount))
      .catch(() => {});
  }, []);

  const initials = user
    ? `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()
    : "LB";

  return (
    <header className="lg:hidden sticky top-0 z-40 bg-[#F8F8F8] h-[60px] flex items-center px-4 gap-3">

      {/* Logo */}
      <Link href="/dashboard" className="flex items-center gap-2 flex-1 min-w-0">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#DB0011] to-[#8B000A] flex items-center justify-center flex-shrink-0">
          <DiamondLogo white />
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-bold text-[#1A1A1A] leading-none tracking-wide">Lumina</p>
          <p className="text-[13px] font-bold text-[#1A1A1A] leading-none tracking-wide">Bank</p>
        </div>
      </Link>

      {/* Right actions */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Notification bell — no container */}
        <Link
          href="/notifications"
          className="relative text-[#555555]"
          aria-label="Notifications"
        >
          <Bell size={20} strokeWidth={2.5} className="text-[#1A1A1A]" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#DB0011] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center leading-none">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>

        {/* Avatar — goes to profile */}
        <Link
          href="/profile"
          className="h-9 w-9 rounded-full bg-gradient-to-br from-[#DB0011] to-[#8B000A] flex items-center justify-center flex-shrink-0 shadow-sm"
          aria-label="Profile"
        >
          <span className="text-white text-[11px] font-bold">{initials}</span>
        </Link>
      </div>
    </header>
  );
}
