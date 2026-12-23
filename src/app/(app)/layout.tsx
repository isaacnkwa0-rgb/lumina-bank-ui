"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getToken, getRefreshToken } from "@/lib/auth";
import { TopBar } from "@/components/layout/TopBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { MoreSheetProvider } from "@/lib/more-sheet-context";
import { CurrencyProvider } from "@/lib/currency-context";
import { KycBanner } from "@/components/KycBanner";

// Pages that manage their own top header — hide the shared TopBar on these
const NO_TOPBAR = ["/accounts", "/cards", "/analytics", "/transactions", "/profile"];

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const showTopBar = !NO_TOPBAR.some((p) => pathname === p || pathname.startsWith(p + "/"));

  useEffect(() => {
    const token = getToken();
    const refresh = getRefreshToken();
    if (!token && !refresh) {
      router.replace("/");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <CurrencyProvider>
    <MoreSheetProvider>
      {/* Desktop sidebar */}
      <Sidebar />

      <div className="flex flex-col min-h-screen bg-[#F8F8F8] lg:ml-64">
        {/* TopBar — mobile only, hidden on pages with their own header */}
        {showTopBar && <TopBar />}
        <KycBanner />
        <main className="flex-1 pb-20 lg:pb-8 lg:px-8">{children}</main>
        {/* BottomNav — mobile only */}
        <BottomNav />
      </div>
    </MoreSheetProvider>
    </CurrencyProvider>
  );
}
