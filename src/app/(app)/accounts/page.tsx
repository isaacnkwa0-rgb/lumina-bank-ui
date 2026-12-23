"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { accountsApi, type Account } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import {
  Plus, X, ChevronRight, ChevronDown,
  Landmark, PiggyBank, TrendingUp, Briefcase, Star, Banknote,
  Globe,
} from "lucide-react";

// ── Account type config ───────────────────────────────────────────────────
const TYPE_CONFIG: Record<string, { label: string; Icon: React.ElementType; bg: string; color: string }> = {
  CURRENT:       { label: "Current Account",    Icon: Landmark,   bg: "bg-blue-50",    color: "text-blue-600"   },
  SAVINGS:       { label: "Savings Account",    Icon: PiggyBank,  bg: "bg-green-50",   color: "text-green-600"  },
  FIXED_DEPOSIT: { label: "Fixed Deposit",      Icon: Banknote,   bg: "bg-amber-50",   color: "text-amber-600"  },
  BUSINESS:      { label: "Business Account",   Icon: Briefcase,  bg: "bg-purple-50",  color: "text-purple-600" },
  INVESTMENT:    { label: "Investment Account", Icon: TrendingUp, bg: "bg-teal-50",    color: "text-teal-600"   },
  PREMIUM:       { label: "Premium Account",    Icon: Star,       bg: "bg-rose-50",    color: "text-rose-500"   },
};

function typeConfig(type: string) {
  return TYPE_CONFIG[type] ?? { label: type, Icon: Landmark, bg: "bg-gray-50", color: "text-gray-500" };
}

// ── Currency flag ─────────────────────────────────────────────────────────
const CURRENCY_COUNTRY: Record<string, string> = {
  GBP: "gb", USD: "us", EUR: "eu", AED: "ae",
  CAD: "ca", AUD: "au", CHF: "ch", JPY: "jp",
  SGD: "sg", NGN: "ng", INR: "in",
};
function flagUrl(currency: string) {
  const cc = CURRENCY_COUNTRY[currency] ?? "un";
  return `https://flagcdn.com/w40/${cc}.png`;
}

// ── New account types sheet ───────────────────────────────────────────────
const NEW_ACCOUNT_TYPES = [
  { type: "SAVINGS",       label: "Savings Account",    desc: "Earn up to 4.5% AER",         Icon: PiggyBank,  bg: "bg-green-50",  color: "text-green-600"  },
  { type: "BUSINESS",      label: "Business Account",   desc: "No fees for 12 months",        Icon: Briefcase,  bg: "bg-purple-50", color: "text-purple-600" },
  { type: "FIXED_DEPOSIT", label: "Fixed Deposit",      desc: "Up to 5.2% AER guaranteed",   Icon: Banknote,   bg: "bg-amber-50",  color: "text-amber-600"  },
  { type: "CURRENT",       label: "Current Account",    desc: "No monthly fee",               Icon: Landmark,   bg: "bg-blue-50",   color: "text-blue-600"   },
  { type: "INVESTMENT",    label: "Investment Account", desc: "Grow your wealth over time",   Icon: TrendingUp, bg: "bg-teal-50",   color: "text-teal-600"   },
  { type: "PREMIUM",       label: "Premium Account",    desc: "Exclusive rates & benefits",   Icon: Star,       bg: "bg-rose-50",   color: "text-rose-500"   },
];

// ── Skeleton row ──────────────────────────────────────────────────────────
function SkRow() {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <div className="h-10 w-10 rounded-full bg-gray-100 animate-pulse flex-shrink-0" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 w-32 bg-gray-100 animate-pulse rounded" />
        <div className="h-2.5 w-20 bg-gray-100 animate-pulse rounded" />
      </div>
      <div className="h-3 w-16 bg-gray-100 animate-pulse rounded" />
    </div>
  );
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"accounts" | "currencies">("accounts");
  const [openSheet, setOpenSheet] = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState(false);

  function load() {
    setLoading(true);
    accountsApi
      .list()
      .then((res) => setAccounts(res.data.data))
      .catch(() => setError("Could not load accounts"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleCreate() {
    if (!selectedType) return;
    setCreateError("");
    setCreating(true);
    try {
      await accountsApi.create({ type: selectedType, currency: "GBP" });
      setCreateSuccess(true);
      load();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setCreateError(msg || "Could not open account. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  function closeSheet() {
    setOpenSheet(false);
    setSelectedType(null);
    setCreateError("");
    setCreateSuccess(false);
  }

  // Currencies view — group by currency
  const byCurrency = accounts.reduce<Record<string, { total: number; count: number }>>((acc, a) => {
    const c = a.currency;
    if (!acc[c]) acc[c] = { total: 0, count: 0 };
    acc[c].total += Number(a.balance);
    acc[c].count += 1;
    return acc;
  }, {});

  const activeAccounts = accounts.filter(
    (a) => (a as Account & { status?: string }).status !== "CLOSED"
  );

  return (
    <div className="max-w-lg mx-auto lg:max-w-2xl pb-24">

      {/* ── Header ── */}
      <div className="bg-[#F8F8F8] px-4 pt-4 pb-3 flex items-center justify-between">
        <h1 className="text-[20px] font-bold text-[#1A1A1A]">Accounts</h1>
        <button
          onClick={() => setOpenSheet(true)}
          className="h-9 w-9 rounded-full bg-[#DB0011] flex items-center justify-center active:bg-[#b0000d] transition-colors"
          aria-label="Open new account"
        >
          <Plus size={18} className="text-white" strokeWidth={2.5} />
        </button>
      </div>

      {/* ── Tab switcher ── */}
      <div className="bg-[#F8F8F8] px-4 pb-3">
        <div className="flex gap-1 bg-[#EFEFEF] rounded-xl p-1">
          <button
            onClick={() => setTab("accounts")}
            className={`flex-1 py-2 text-[13px] font-semibold rounded-[10px] transition-all ${
              tab === "accounts"
                ? "bg-white text-[#1A1A1A] shadow-sm"
                : "text-[#888888]"
            }`}
          >
            My Accounts
          </button>
          <button
            onClick={() => setTab("currencies")}
            className={`flex-1 py-2 text-[13px] font-semibold rounded-[10px] transition-all ${
              tab === "currencies"
                ? "bg-white text-[#1A1A1A] shadow-sm"
                : "text-[#888888]"
            }`}
          >
            All Currencies
          </button>
        </div>
      </div>

      {error && (
        <div className="mx-4 mb-3 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          <p className="text-xs text-[#DB0011]">{error}</p>
        </div>
      )}

      {/* ── My Accounts tab ── */}
      {tab === "accounts" && (
        <>
          <div className="mx-4 bg-white rounded-2xl border border-[#F0F0F0] overflow-hidden mb-3">
            {loading ? (
              <>
                <SkRow />
                <div className="border-t border-[#F7F7F7]"><SkRow /></div>
                <div className="border-t border-[#F7F7F7]"><SkRow /></div>
              </>
            ) : activeAccounts.length === 0 ? (
              <div className="py-12 text-center">
                <Landmark size={36} className="text-[#E3E3E3] mx-auto mb-3" />
                <p className="text-[13px] font-semibold text-[#333]">No accounts yet</p>
                <p className="text-[12px] text-[#AAAAAA] mt-1">Tap + to open your first account</p>
              </div>
            ) : (
              <div className="divide-y divide-[#F7F7F7]">
                {activeAccounts.map((acc) => {
                  const { label, Icon, bg, color } = typeConfig(acc.type);
                  return (
                    <Link
                      key={acc.id}
                      href={`/accounts/${acc.id}`}
                      className="flex items-center gap-3 px-4 py-3.5 hover:bg-[#FAFAFA] active:bg-[#F5F5F5] transition-colors"
                    >
                      <div className={`h-10 w-10 rounded-full ${bg} flex items-center justify-center flex-shrink-0`}>
                        <Icon size={18} className={color} strokeWidth={1.8} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-[#1A1A1A]">{label}</p>
                        <p className="text-[11px] text-[#BBBBBB] mt-0.5">
                          •••• {acc.accountNumber.slice(-4)} · {acc.currency}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <span className="text-[13px] font-bold text-[#1A1A1A]">
                          {formatCurrency(Number(acc.balance), acc.currency)}
                        </span>
                        <ChevronRight size={14} className="text-[#CCCCCC]" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Open new account button */}
          <button
            onClick={() => setOpenSheet(true)}
            className="mx-4 w-[calc(100%-32px)] flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-dashed border-[#E0E0E0] text-[#DB0011] text-[13px] font-semibold active:bg-red-50 transition-colors"
          >
            <Plus size={16} strokeWidth={2.5} />
            Open New Account
          </button>

          {/* Multi-currency promo card */}
          {!loading && Object.keys(byCurrency).length < 2 && (
            <div className="mx-4 mt-3 rounded-2xl bg-gradient-to-br from-[#DB0011] to-[#8B000A] px-4 py-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
                <Globe size={20} className="text-white" strokeWidth={1.8} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-bold text-white">Multi-Currency Account</p>
                <p className="text-[11px] text-white/70 mt-0.5 leading-snug">
                  Hold, send and receive in 10+ currencies with no conversion fees.
                </p>
              </div>
              <ChevronDown size={16} className="text-white/60 flex-shrink-0 -rotate-90" />
            </div>
          )}
        </>
      )}

      {/* ── All Currencies tab ── */}
      {tab === "currencies" && (
        <div className="mx-4 bg-white rounded-2xl border border-[#F0F0F0] overflow-hidden">
          {loading ? (
            <>
              <SkRow />
              <div className="border-t border-[#F7F7F7]"><SkRow /></div>
            </>
          ) : Object.keys(byCurrency).length === 0 ? (
            <div className="py-12 text-center">
              <Globe size={36} className="text-[#E3E3E3] mx-auto mb-3" />
              <p className="text-[13px] font-semibold text-[#333]">No currencies yet</p>
            </div>
          ) : (
            <div className="divide-y divide-[#F7F7F7]">
              {Object.entries(byCurrency).map(([currency, { total, count }]) => (
                <div key={currency} className="flex items-center gap-3 px-4 py-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={flagUrl(currency)}
                    alt={currency}
                    className="h-10 w-10 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-[#1A1A1A]">{currency}</p>
                    <p className="text-[11px] text-[#BBBBBB] mt-0.5">
                      {count} account{count !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <span className="text-[13px] font-bold text-[#1A1A1A] flex-shrink-0">
                    {formatCurrency(total, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Open Account Sheet ── */}
      {openSheet && (
        <div className="fixed inset-0 z-50 flex items-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeSheet} />
          <div className="relative w-full bg-white rounded-t-2xl shadow-2xl pb-safe">
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-[#E0E0E0]" />
            </div>

            <div className="flex items-center justify-between px-5 pt-2 pb-3">
              <h2 className="text-[15px] font-bold text-[#1A1A1A]">Open New Account</h2>
              <button
                onClick={closeSheet}
                className="h-7 w-7 flex items-center justify-center rounded-full bg-[#F2F2F2] text-[#666]"
              >
                <X size={14} />
              </button>
            </div>

            {createSuccess ? (
              <div className="text-center px-5 py-8">
                <div className="h-16 w-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">✅</span>
                </div>
                <p className="text-[16px] font-bold text-[#1A1A1A] mb-1">Account opened!</p>
                <p className="text-[13px] text-[#767676] mb-6">
                  Your new {selectedType ? typeConfig(selectedType).label : "account"} is ready to use.
                </p>
                <button
                  onClick={closeSheet}
                  className="w-full py-3.5 rounded-2xl bg-[#DB0011] text-white font-bold text-[14px]"
                >
                  Done
                </button>
              </div>
            ) : (
              <div className="px-4 pb-8">
                <div className="grid grid-cols-2 gap-2.5 mb-5">
                  {NEW_ACCOUNT_TYPES.map(({ type, label, desc, Icon, bg, color }) => {
                    const selected = selectedType === type;
                    return (
                      <button
                        key={type}
                        onClick={() => setSelectedType(type)}
                        className={`flex flex-col items-start gap-2 p-3.5 rounded-xl border-2 text-left transition-all active:scale-[0.98] ${
                          selected
                            ? "border-[#DB0011] bg-red-50"
                            : "border-[#F0F0F0] bg-[#FAFAFA] hover:border-[#D0D0D0]"
                        }`}
                      >
                        <div className={`h-9 w-9 rounded-xl ${bg} flex items-center justify-center`}>
                          <Icon size={16} className={color} strokeWidth={1.8} />
                        </div>
                        <div>
                          <p className={`text-[12px] font-bold leading-tight ${selected ? "text-[#DB0011]" : "text-[#1A1A1A]"}`}>
                            {label}
                          </p>
                          <p className="text-[10px] text-[#AAAAAA] mt-0.5 leading-tight">{desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {createError && (
                  <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-4">
                    <p className="text-[12px] text-[#DB0011]">{createError}</p>
                  </div>
                )}

                <button
                  onClick={handleCreate}
                  disabled={!selectedType || creating}
                  className="w-full py-3.5 rounded-2xl bg-[#DB0011] text-white font-bold text-[14px] hover:bg-[#b0000d] transition-colors disabled:opacity-40"
                >
                  {creating ? "Opening…" : "Open Account"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
