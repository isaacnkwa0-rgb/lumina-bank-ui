"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Eye, EyeOff, ChevronRight, ChevronDown, RefreshCw,
  Send, CreditCard, Receipt, ArrowLeftRight,
  ArrowUpRight, ArrowDownLeft, Banknote, Zap,
  Landmark, PiggyBank, TrendingUp, Briefcase, Star,
} from "lucide-react";
import {
  accountsApi, transactionsApi, goalsApi,
  type Account, type Transaction, type Goal,
} from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { useAuth } from "@/lib/hooks/useAuth";
import { useCurrency } from "@/lib/currency-context";

// ── Currency meta ─────────────────────────────────────────────────────────
const CURRENCY_META: Record<string, { countryCode: string; name: string }> = {
  USD: { countryCode: "us", name: "US Dollar" },
  GBP: { countryCode: "gb", name: "British Pound" },
  EUR: { countryCode: "eu", name: "Euro" },
  JPY: { countryCode: "jp", name: "Japanese Yen" },
  CAD: { countryCode: "ca", name: "Canadian Dollar" },
  AUD: { countryCode: "au", name: "Australian Dollar" },
  CHF: { countryCode: "ch", name: "Swiss Franc" },
  AED: { countryCode: "ae", name: "UAE Dirham" },
  SGD: { countryCode: "sg", name: "Singapore Dollar" },
  NZD: { countryCode: "nz", name: "New Zealand Dollar" },
  INR: { countryCode: "in", name: "Indian Rupee" },
  NGN: { countryCode: "ng", name: "Nigerian Naira" },
};
function currencyMeta(code: string) {
  return CURRENCY_META[code] ?? { countryCode: "un", name: code };
}
function flagUrl(countryCode: string) {
  return `https://flagcdn.com/w40/${countryCode}.png`;
}

// ── Transaction icon ──────────────────────────────────────────────────────
function TxIcon({ category, type }: { category: string; type: string }) {
  const map: Record<string, { el: React.ReactNode; cls: string }> = {
    TRANSFER:     { el: <ArrowLeftRight size={15} />, cls: "bg-blue-100 text-blue-600" },
    SALARY:       { el: <Banknote size={15} />,       cls: "bg-green-100 text-green-600" },
    DEPOSIT:      { el: <ArrowDownLeft size={15} />,  cls: "bg-green-100 text-green-600" },
    CARD_PAYMENT: { el: <CreditCard size={15} />,     cls: "bg-purple-100 text-purple-600" },
    PAYMENT:      { el: <Zap size={15} />,            cls: "bg-yellow-100 text-yellow-600" },
    FX:           { el: <ArrowLeftRight size={15} />, cls: "bg-indigo-100 text-indigo-600" },
    INVESTMENT:   { el: <ArrowUpRight size={15} />,   cls: "bg-emerald-100 text-emerald-600" },
    INTEREST:     { el: <ArrowUpRight size={15} />,   cls: "bg-emerald-100 text-emerald-600" },
    REFUND:       { el: <ArrowDownLeft size={15} />,  cls: "bg-teal-100 text-teal-600" },
    FEE:          { el: <Receipt size={15} />,        cls: "bg-gray-100 text-gray-500" },
  };
  const cfg = map[category] ?? (
    type === "CREDIT"
      ? { el: <ArrowDownLeft size={15} />, cls: "bg-green-100 text-green-600" }
      : { el: <ArrowUpRight size={15} />,  cls: "bg-red-100 text-red-500" }
  );
  return (
    <div className={`h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.cls}`}>
      {cfg.el}
    </div>
  );
}

// ── Dot pattern (decorative world-map feel) ───────────────────────────────
function WorldMapDots() {
  return (
    <div
      className="absolute right-0 top-0 bottom-0 w-[58%] pointer-events-none"
      style={{
        backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.55) 1.3px, transparent 1.3px)",
        backgroundSize: "11px 11px",
        maskImage: "linear-gradient(to right, transparent 0%, black 45%)",
        WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 45%)",
        opacity: 0.18,
      }}
    />
  );
}

// ── Relative date ─────────────────────────────────────────────────────────
function fmtDate(str: string): string {
  const d = new Date(str);
  const now = new Date();
  const days = Math.floor((now.getTime() - d.getTime()) / 86_400_000);
  const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  if (days === 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// ── Skeleton ──────────────────────────────────────────────────────────────
function Sk({ cls }: { cls: string }) {
  return <div className={`animate-pulse rounded-lg bg-white/20 ${cls}`} />;
}
function SkLight({ cls }: { cls: string }) {
  return <div className={`animate-pulse rounded-lg bg-gray-100 ${cls}`} />;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { displayCurrency, toggleCurrency, convert } = useCurrency();
  const [accounts, setAccounts]       = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals]             = useState<Goal[]>([]);
  const [loading, setLoading]         = useState(true);
  const [hidden, setHidden]           = useState(false);
  const [error, setError]             = useState("");

  // sync language pref
  useEffect(() => {
    if (!user) return;
    const lang = (user as { profile?: { preferredLanguage?: string } | null })?.profile?.preferredLanguage;
    if (lang && typeof window !== "undefined") {
      const fn = (window as unknown as Record<string, unknown>).__luminaSyncLang as ((l: string) => void) | undefined;
      if (typeof fn === "function") fn(lang);
    }
  }, [user]);

  async function fetchData(attempt = 0) {
    setLoading(true);
    setError("");
    try {
      const [a, t, g] = await Promise.all([
        accountsApi.list(),
        transactionsApi.list({ limit: 5 }),
        goalsApi.list(),
      ]);
      setAccounts(a.data.data);
      setTransactions(t.data.data);
      setGoals(g.data.data);
    } catch (e: unknown) {
      const err = e as { message?: string; response?: { data?: { message?: string }; status?: number } };
      // Network error (server cold start) — auto-retry up to 3 times
      if (!err.response && attempt < 3) {
        setTimeout(() => fetchData(attempt + 1), 4000);
        return;
      }
      setError(err?.response?.data?.message ?? err?.message ?? "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, []);

  const totalBalance   = accounts.reduce((s, a) => s + convert(Number(a.balance), a.currency), 0);
  const totalAvailable = accounts.reduce((s, a) => s + convert(Number((a as Account & { availableBalance?: number }).availableBalance ?? a.balance), a.currency), 0);
  const { countryCode, name: currName } = currencyMeta(displayCurrency);

  const quickActions = [
    { label: "Send\nMoney",        Icon: Send,            href: "/transfer" },
    { label: "Top Up\nCard",       Icon: CreditCard,      href: "/topup" },
    { label: "Pay\nBills",         Icon: Receipt,         href: "/pay" },
    { label: "Exchange\nCurrency", Icon: ArrowLeftRight,  href: "/rates" },
  ];

  return (
    <div className="max-w-lg mx-auto lg:max-w-none">

      {/* ── Welcome ── */}
      <div className="bg-[#F8F8F8] px-5 pt-0 pb-1">
        <p className="text-[12px] text-[#000000] leading-none">Welcome back,</p>
        <p className="text-[17px] font-bold text-[#000000] leading-tight mt-0.5">
          {user ? `${user.firstName} ${user.lastName}` : "—"} <span>👋</span>
        </p>
      </div>

      {/* ── Balance card ── */}
      <div className="relative mx-4 mt-1 rounded-2xl overflow-hidden bg-gradient-to-br from-[#DB0011] to-[#8B000A] px-5 py-5 mb-4">
        <WorldMapDots />
        <div className="relative z-10">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-white/70 text-[11px] font-semibold uppercase tracking-widest">Total Balance</span>
            <button onClick={() => setHidden(v => !v)} className="text-white/60 hover:text-white/90 transition-colors">
              {hidden ? <EyeOff size={13} /> : <Eye size={13} />}
            </button>
          </div>

          {loading ? (
            <Sk cls="h-9 w-44 mb-1" />
          ) : (
            <p className="text-white text-[32px] font-bold leading-tight mb-1">
              {hidden ? "••••••" : formatCurrency(totalBalance, displayCurrency)}
            </p>
          )}

          <p className="text-white/55 text-[12px] mb-4">
            Available Balance:{" "}
            {loading ? "—" : hidden ? "••••" : formatCurrency(totalAvailable, displayCurrency)}
          </p>

          {/* Currency switcher */}
          <button
            onClick={toggleCurrency}
            className="w-full flex items-center justify-between bg-white/15 border border-white/25 rounded-2xl px-4 py-2.5 active:bg-white/25 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={flagUrl(countryCode)}
                alt={displayCurrency}
                className="h-7 w-7 rounded-full object-cover flex-shrink-0"
              />
              <span className="text-white text-[12px] font-medium">{displayCurrency} - {currName}</span>
            </div>
            <ChevronDown size={16} className="text-white" />
          </button>
        </div>
      </div>

      {/* ── Quick actions ── */}
      <div className="mx-4 px-1 py-3 mb-2">
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map(({ label, Icon, href }) => (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center justify-center gap-0 group bg-white rounded-[14px] py-3 px-1 active:scale-95 transition-transform"
            >
              <div className="flex items-center justify-center">
                <Icon size={20} className="text-[#DB0011]" strokeWidth={2.2} />
              </div>
              <span className="text-[10px] text-[#1A1A1A] font-semibold text-center leading-tight whitespace-pre-line mt-1">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {error && (
        <div className="mx-4 mb-3 bg-red-50 border border-red-100 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-xs text-[#DB0011]">{error}</p>
          <button onClick={() => { fetchData(0); }} className="text-xs font-semibold text-[#DB0011] underline flex-shrink-0">Try again</button>
        </div>
      )}

      {/* ── My Accounts ── */}
      <div className="mx-4 bg-white rounded-2xl border border-[#F0F0F0] mb-4 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3.5">
          <h2 className="text-[14px] font-bold text-[#1A1A1A]">My Accounts</h2>
          <Link href="/accounts" className="text-[12px] text-[#DB0011] font-semibold flex items-center gap-0.5">
            View All <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="divide-y divide-[#F7F7F7]">
          {loading ? (
            [1, 2].map(i => (
              <div key={i} className="flex items-center gap-3 px-4 py-3.5">
                <SkLight cls="h-9 w-9 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <SkLight cls="h-3 w-28" />
                  <SkLight cls="h-2.5 w-16" />
                </div>
                <SkLight cls="h-3 w-20" />
              </div>
            ))
          ) : (
            accounts
              .filter((acc) => (acc as Account & { status?: string }).status !== "CLOSED" && (acc as Account & { status?: string }).status !== "FROZEN")
              .map((acc) => {
              const typeConfig: Record<string, { label: string; Icon: React.ElementType; bg: string; color: string }> = {
                CURRENT:       { label: "Current Account",    Icon: Landmark,   bg: "bg-blue-50",   color: "text-blue-600" },
                SAVINGS:       { label: "Savings Account",    Icon: PiggyBank,  bg: "bg-green-50",  color: "text-green-600" },
                FIXED_DEPOSIT: { label: "Fixed Deposit",      Icon: Banknote,   bg: "bg-amber-50",  color: "text-amber-600" },
                BUSINESS:      { label: "Business Account",   Icon: Briefcase,  bg: "bg-purple-50", color: "text-purple-600" },
                INVESTMENT:    { label: "Investment Account", Icon: TrendingUp, bg: "bg-teal-50",   color: "text-teal-600" },
                PREMIUM:       { label: "Premium Account",    Icon: Star,       bg: "bg-rose-50",   color: "text-rose-500" },
              };
              const { label: accLabel, Icon: AccIcon, bg, color } = typeConfig[acc.type] ?? { label: acc.type, Icon: Landmark, bg: "bg-gray-50", color: "text-gray-500" };
              return (
                <Link
                  key={acc.id}
                  href={`/accounts/${acc.id}`}
                  className="flex items-center gap-3 px-4 py-3.5 hover:bg-[#FAFAFA] active:bg-[#F5F5F5] transition-colors"
                >
                  <div className={`h-10 w-10 rounded-full ${bg} flex items-center justify-center flex-shrink-0`}>
                    <AccIcon size={18} className={color} strokeWidth={1.8} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-[#1A1A1A]">{accLabel}</p>
                    <p className="text-[11px] text-[#BBBBBB] mt-0.5">•••• {acc.accountNumber.slice(-4)} · {displayCurrency}</p>
                  </div>
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    <span className="text-[13px] font-bold text-[#1A1A1A]">
                      {formatCurrency(convert(Number(acc.balance), acc.currency), displayCurrency)}
                    </span>
                    <ChevronRight size={14} className="text-[#CCCCCC]" />
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>

      {/* ── Recent Transactions ── */}
      <div className="mx-4 bg-white rounded-2xl border border-[#F0F0F0] mb-4 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3.5">
          <h2 className="text-[14px] font-bold text-[#1A1A1A]">Recent Transactions</h2>
          <div className="flex items-center gap-3">
            <button onClick={() => { fetchData(0); }} className="text-[#BBBBBB] hover:text-[#DB0011] transition-colors">
              <RefreshCw size={13} />
            </button>
            <Link href="/transactions" className="text-[12px] text-[#DB0011] font-semibold flex items-center gap-0.5">
              View All <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        <div className="divide-y divide-[#F7F7F7]">
          {loading ? (
            [1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-3 px-4 py-3.5">
                <SkLight cls="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <SkLight cls="h-3 w-36" />
                  <SkLight cls="h-2.5 w-24" />
                </div>
                <SkLight cls="h-3 w-16" />
              </div>
            ))
          ) : transactions.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[#BBBBBB]">No recent transactions</div>
          ) : (
            transactions.map((tx) => (
              <Link
                key={tx.id}
                href={`/transactions/${tx.id}`}
                className="flex items-center gap-3 px-4 py-3.5 hover:bg-[#FAFAFA] active:bg-[#F5F5F5] transition-colors"
              >
                <TxIcon category={tx.category} type={tx.type} />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-[#1A1A1A] truncate">{tx.description}</p>
                  <p className="text-[11px] text-[#BBBBBB] mt-0.5">{fmtDate(tx.createdAt)}</p>
                </div>
                <div className="flex-shrink-0 text-right">
                  <p className={`text-[13px] font-bold ${tx.type === "CREDIT" ? "text-green-600" : "text-[#DB0011]"}`}>
                    {tx.type === "CREDIT" ? "+" : "−"}{formatCurrency(convert(Number(tx.amount), tx.currency), displayCurrency)}
                  </p>
                  <p className="text-[10px] text-[#BBBBBB] mt-0.5">
                    Bal. {formatCurrency(convert(Number(tx.balanceAfter), tx.currency), displayCurrency)}
                  </p>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* ── Savings Goals ── */}
      {(goals.length > 0 || loading) && (
        <div className="mx-4 bg-white rounded-2xl border border-[#F0F0F0] mb-4 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5">
            <h2 className="text-[14px] font-bold text-[#1A1A1A]">Savings Goals</h2>
            <Link href="/goals" className="text-[12px] text-[#DB0011] font-semibold flex items-center gap-0.5">
              View All <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="px-4 pb-4 space-y-4">
            {loading
              ? [1, 2].map(i => <SkLight key={i} cls="h-14" />)
              : goals.slice(0, 3).map((goal) => {
                  const pct = Math.min((Number(goal.currentAmount) / Number(goal.targetAmount)) * 100, 100);
                  return (
                    <div key={goal.id}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[13px] font-medium text-[#1A1A1A]">{goal.emoji} {goal.name}</span>
                        <span className="text-[11px] text-[#BBBBBB]">
                          {formatCurrency(convert(Number(goal.currentAmount), "GBP"), displayCurrency)} / {formatCurrency(convert(Number(goal.targetAmount), "GBP"), displayCurrency)}
                        </span>
                      </div>
                      <div className="h-2 bg-[#F0F0F0] rounded-full overflow-hidden">
                        <div className="h-full bg-[#DB0011] rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                      </div>
                      {goal.targetDate && (
                        <p className="text-[10px] text-[#BBBBBB] mt-1">
                          Target: {new Date(goal.targetDate).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}
                        </p>
                      )}
                    </div>
                  );
                })}
          </div>
        </div>
      )}

      <div className="h-6" />
    </div>
  );
}
