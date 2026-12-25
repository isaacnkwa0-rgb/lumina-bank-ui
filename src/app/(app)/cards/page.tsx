"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Monitor, CreditCard, ChevronRight, Wifi, SnowflakeIcon, Plus, X } from "lucide-react";
import { cardsApi, accountsApi, type Card, type CardControls, type Account } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { useCurrency } from "@/lib/currency-context";

// ── Card face visual ──────────────────────────────────────────────────────────
function CardFace({ card, mini = false }: { card?: Card | null; mini?: boolean }) {
  const isFrozen = card?.status === "FROZEN";

  if (mini) {
    return (
      <div className="relative rounded-xl overflow-hidden shadow-lg" style={{ width: 118, height: 74 }}>
        <div className="absolute inset-0 bg-gradient-to-br from-[#C40010] to-[#6B0009]" />
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 118 74" preserveAspectRatio="none">
          <path d="M118,0 C80,25 65,50 118,74" fill="rgba(180,0,20,0.45)" />
          <path d="M118,18 C88,38 75,60 118,74" fill="rgba(155,0,10,0.4)" />
        </svg>
        <div className="relative z-10 p-2.5 h-full flex flex-col justify-between">
          <div className="flex items-center gap-1">
            <div className="h-5 w-5 bg-white/20 rounded flex items-center justify-center">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L22 12L12 22L2 12L12 2Z" fill="white" />
                <path d="M12 7L17 12L12 17L7 12L12 7Z" fill="rgba(255,255,255,0.3)" />
              </svg>
            </div>
            <div>
              <p className="text-white text-[7px] font-bold leading-none">Lumina</p>
              <p className="text-white text-[7px] font-bold leading-none">Bank</p>
            </div>
          </div>
          <div className="flex justify-end">
            <p className="text-white text-[13px] font-black italic">VISA</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl overflow-hidden w-full" style={{ aspectRatio: "1.586" }}>
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#C40010] to-[#6B0009]" />

      {/* Wave decoration */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 320 200" preserveAspectRatio="none">
        <path d="M320,0 C220,70 185,140 320,200" fill="rgba(185,0,18,0.55)" />
        <path d="M320,35 C240,95 205,158 320,200" fill="rgba(165,0,12,0.5)" />
        <path d="M320,70 C265,118 240,170 320,200" fill="rgba(140,0,8,0.45)" />
      </svg>

      {/* Content */}
      <div className="relative z-10 p-5 h-full flex flex-col justify-between">
        {/* Top */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 bg-white/15 rounded-lg flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L22 12L12 22L2 12L12 2Z" fill="white" />
                <path d="M12 7L17 12L12 17L7 12L12 7Z" fill="rgba(255,255,255,0.3)" />
              </svg>
            </div>
            <div>
              <p className="text-white text-[13px] font-bold leading-none">Lumina</p>
              <p className="text-white text-[13px] font-bold leading-none mt-0.5">Bank</p>
            </div>
          </div>
          <Wifi size={22} className="text-white/70" strokeWidth={2} />
        </div>

        {/* Chip */}
        <div
          className="w-11 h-8 rounded-md overflow-hidden relative"
          style={{ background: "linear-gradient(135deg, #f5d060 0%, #e6b422 50%, #c89420 100%)" }}
        >
          <div className="absolute inset-0 opacity-25">
            <div className="absolute top-1/2 -translate-y-1/2 inset-x-0 h-px bg-yellow-900" />
            <div className="absolute left-1/2 -translate-x-1/2 inset-y-0 w-px bg-yellow-900" />
            <div className="absolute top-1/4 inset-x-0 h-px bg-yellow-900" />
            <div className="absolute bottom-1/4 inset-x-0 h-px bg-yellow-900" />
          </div>
        </div>

        {/* Bottom */}
        <div>
          <p className="text-white font-mono text-[14px] tracking-[0.12em] mb-3 whitespace-nowrap">
            {"•••• •••• •••• "}{card ? card.maskedPan.slice(-4) : "0000"}
          </p>
          <div className="flex items-end justify-between">
            <p className="text-white text-[13px] font-semibold tracking-wide">
              {card ? card.cardholderName : "LUMINA USER"}
            </p>
            <p className="text-white text-[22px] font-black italic tracking-tight">VISA</p>
          </div>
        </div>
      </div>

      {isFrozen && (
        <div className="absolute inset-0 bg-blue-900/40 flex items-center justify-center">
          <SnowflakeIcon size={48} className="text-white/70" />
        </div>
      )}
    </div>
  );
}

// ── Toggle ────────────────────────────────────────────────────────────────────
function Toggle({ checked, onChange, disabled = false }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${
        checked ? "bg-[#DB0011]" : "bg-[#E3E3E3]"
      } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${checked ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function CardsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"my-cards" | "card-management">("my-cards");
  const [cards, setCards] = useState<Card[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showIssue, setShowIssue] = useState(false);
  const [issueKind, setIssueKind] = useState<"physical" | "virtual">("physical");
  const [actionLoading, setActionLoading] = useState("");
  const [actionError, setActionError] = useState("");

  function load() {
    setLoading(true);
    Promise.all([cardsApi.list(), accountsApi.list()])
      .then(([cardsRes, accountsRes]) => {
        setCards(cardsRes.data.data);
        setAccounts(accountsRes.data.data);
      })
      .catch(() => setError("Could not load cards"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function toggleFreeze(card: Card) {
    setActionLoading(card.id);
    setActionError("");
    try {
      const fn = card.status === "FROZEN" ? cardsApi.unfreeze : cardsApi.freeze;
      const res = await fn(card.id);
      setCards((prev) => prev.map((c) => (c.id === card.id ? res.data.data : c)));
    } catch {
      setActionError("Could not update card.");
    } finally {
      setActionLoading("");
    }
  }

  async function updateControl(card: Card, key: keyof CardControls, value: boolean) {
    setActionError("");
    try {
      const res = await cardsApi.updateControls(card.id, { [key]: value });
      setCards((prev) => prev.map((c) => (c.id === card.id ? res.data.data : c)));
    } catch {
      setActionError("Could not update card.");
    }
  }

  const selectedCard = cards[selectedIndex] ?? null;

  function openIssue(kind: "physical" | "virtual") {
    setIssueKind(kind);
    setShowIssue(true);
  }

  const dotCount = cards.length;

  return (
    <div className="max-w-lg mx-auto lg:max-w-2xl pb-24">

      {/* Header */}
      <div className="bg-[#F8F8F8] px-4 pt-4 pb-4">
        <div className="flex items-center gap-2">
          <h1 className="text-[28px] font-bold text-[#1A1A1A] flex-1">Cards</h1>
          <button
            onClick={() => setShowIssue(true)}
            className="h-9 w-9 rounded-full bg-[#DB0011] flex items-center justify-center active:bg-[#b0000d] transition-colors"
            aria-label="Add card"
          >
            <Plus size={18} className="text-white" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="mx-4 mb-5">
        <div className="flex bg-[#EFEFEF] rounded-full p-1">
          {(["my-cards", "card-management"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 text-[13px] font-semibold rounded-full transition-all ${
                tab === t ? "bg-[#DB0011] text-white" : "text-[#555555]"
              }`}
            >
              {t === "my-cards" ? "My Cards" : "Card Management"}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mx-4 mb-3 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          <p className="text-xs text-[#DB0011]">{error}</p>
        </div>
      )}

      {tab === "my-cards" ? (
        <>
          {/* Card carousel */}
          <div className="mx-4 mb-3">
            {loading ? (
              <div className="w-full bg-gray-100 animate-pulse rounded-2xl" style={{ aspectRatio: "1.586" }} />
            ) : cards.length === 0 ? (
              <div
                className="w-full bg-gradient-to-br from-[#C40010] to-[#6B0009] rounded-2xl flex flex-col items-center justify-center gap-2"
                style={{ aspectRatio: "1.586" }}
              >
                <CreditCard size={36} className="text-white/40" />
                <p className="text-white/60 text-sm">No cards yet — tap + to add one</p>
              </div>
            ) : (
              <CardFace card={selectedCard} />
            )}
          </div>

          {/* Pagination dots — only when multiple cards */}
          {dotCount > 1 && (
            <div className="flex justify-center gap-2 mb-5">
              {Array.from({ length: dotCount }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedIndex(i)}
                  className={`rounded-full transition-all ${
                    i === selectedIndex
                      ? "h-2.5 w-2.5 bg-[#DB0011]"
                      : "h-2 w-2 bg-[#CCCCCC] mt-px"
                  }`}
                />
              ))}
            </div>
          )}

          {/* Card type rows */}
          <div className="mx-4 space-y-3 mb-5">
            <button
              onClick={() => openIssue("virtual")}
              className="w-full flex items-center gap-3.5 bg-white border border-[#F0F0F0] rounded-2xl px-4 py-4 active:bg-[#FAFAFA] transition-colors"
            >
              <div className="h-11 w-11 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                <Monitor size={20} className="text-[#DB0011]" strokeWidth={1.8} />
              </div>
              <div className="flex-1 text-left">
                <p className="text-[14px] font-bold text-[#1A1A1A]">Virtual Card</p>
                <p className="text-[12px] text-[#AAAAAA] mt-0.5">For online payments</p>
              </div>
              <ChevronRight size={16} className="text-[#CCCCCC]" />
            </button>

            <button
              onClick={() => openIssue("physical")}
              className="w-full flex items-center gap-3.5 bg-white border border-[#F0F0F0] rounded-2xl px-4 py-4 active:bg-[#FAFAFA] transition-colors"
            >
              <div className="h-11 w-11 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                <CreditCard size={20} className="text-[#DB0011]" strokeWidth={1.8} />
              </div>
              <div className="flex-1 text-left">
                <p className="text-[14px] font-bold text-[#1A1A1A]">Physical Card</p>
                <p className="text-[12px] text-[#AAAAAA] mt-0.5">For ATM, POS and in-store</p>
              </div>
              <ChevronRight size={16} className="text-[#CCCCCC]" />
            </button>
          </div>

          {/* Get Physical Card promo */}
          <div className="mx-4 rounded-2xl bg-red-50 overflow-hidden relative" style={{ minHeight: 120 }}>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 rotate-[-8deg]">
              <CardFace mini />
            </div>
            <div className="relative z-10 px-5 py-5" style={{ maxWidth: "58%" }}>
              <p className="text-[18px] font-bold text-[#DB0011] leading-tight mb-1.5">Get a Physical Card</p>
              <p className="text-[13px] text-[#1A1A1A] leading-snug">Shop, withdraw and pay worldwide.</p>
            </div>
          </div>
        </>
      ) : (
        /* Card Management tab */
        selectedCard ? (
          <CardManagement
            card={selectedCard}
            onToggleFreeze={() => toggleFreeze(selectedCard)}
            onUpdateControl={(key, value) => updateControl(selectedCard, key, value)}
            onViewDetails={() => router.push(`/cards/${selectedCard.id}`)}
            freezeLoading={actionLoading === selectedCard.id}
            actionError={actionError}
          />
        ) : (
          <div className="mx-4 text-center py-16">
            <CreditCard size={36} className="text-[#E3E3E3] mx-auto mb-3" />
            <p className="text-[13px] text-[#AAAAAA]">No card to manage</p>
          </div>
        )
      )}

      {showIssue && (
        <IssueCardSheet
          accounts={accounts}
          initialKind={issueKind}
          onClose={() => setShowIssue(false)}
          onIssued={(card) => {
            setCards((prev) => [...prev, card]);
            setShowIssue(false);
          }}
        />
      )}
    </div>
  );
}

// ── Card Management tab content ───────────────────────────────────────────────
function CardManagement({
  card, onToggleFreeze, onUpdateControl, onViewDetails, freezeLoading, actionError,
}: {
  card: Card;
  onToggleFreeze: () => void;
  onUpdateControl: (key: keyof CardControls, value: boolean) => void;
  onViewDetails: () => void;
  freezeLoading: boolean;
  actionError: string;
}) {
  const { convert, displayCurrency } = useCurrency();
  const isFrozen = card.status === "FROZEN";
  const isBlocked = card.status === "BLOCKED";

  return (
    <div className="mx-4 space-y-3">
      {actionError && (
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          <p className="text-xs text-[#DB0011]">{actionError}</p>
        </div>
      )}

      {/* Card preview */}
      <CardFace card={card} />

      {/* Freeze */}
      <div className="bg-white rounded-2xl border border-[#F0F0F0] px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[14px] font-bold text-[#1A1A1A]">{isFrozen ? "Card Frozen" : "Freeze Card"}</p>
            <p className="text-[12px] text-[#AAAAAA] mt-0.5">{isFrozen ? "Tap to unfreeze" : "Temporarily lock your card"}</p>
          </div>
          <button
            onClick={onToggleFreeze}
            disabled={freezeLoading || isBlocked}
            className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-colors disabled:opacity-40 ${
              isFrozen ? "bg-blue-50 text-blue-600" : "bg-red-50 text-[#DB0011]"
            }`}
          >
            {freezeLoading ? "…" : isFrozen ? "Unfreeze" : "Freeze"}
          </button>
        </div>
      </div>

      {/* Spending limits */}
      <div className="bg-white rounded-2xl border border-[#F0F0F0] px-4 py-4">
        <p className="text-[13px] font-bold text-[#1A1A1A] mb-3">Spending Limits</p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Daily",   value: card.spendingLimits.daily },
            { label: "Monthly", value: card.spendingLimits.monthly },
            { label: "Per Txn", value: card.spendingLimits.perTransaction },
          ].map(({ label, value }) => (
            <div key={label} className="bg-[#F8F8F8] rounded-xl p-3 text-center">
              <p className="text-[11px] text-[#AAAAAA] mb-1">{label}</p>
              <p className="text-[13px] font-bold text-[#1A1A1A]">{formatCurrency(convert(value, card.currency), displayCurrency)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl border border-[#F0F0F0] px-4 py-4">
        <p className="text-[13px] font-bold text-[#1A1A1A] mb-4">Card Controls</p>
        <div className="space-y-4">
          {([
            { key: "online"        as keyof CardControls, label: "Online Payments",   desc: "E-commerce & web transactions" },
            { key: "contactless"   as keyof CardControls, label: "Contactless",       desc: "Tap to pay" },
            { key: "international" as keyof CardControls, label: "International Use", desc: "Payments outside home country" },
            { key: "atm"           as keyof CardControls, label: "ATM Withdrawals",   desc: "Cash at ATMs" },
          ]).map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="text-[13px] font-semibold text-[#1A1A1A]">{label}</p>
                <p className="text-[11px] text-[#AAAAAA]">{desc}</p>
              </div>
              <Toggle checked={card.controls[key]} onChange={(v) => onUpdateControl(key, v)} disabled={isBlocked} />
            </div>
          ))}
        </div>
      </div>

      {/* View full details */}
      <button
        onClick={onViewDetails}
        className="w-full py-3.5 rounded-2xl border border-[#F0F0F0] bg-white text-[13px] font-semibold text-[#DB0011] flex items-center justify-center gap-1"
      >
        View Full Details <ChevronRight size={15} />
      </button>
    </div>
  );
}

// ── Issue Card Sheet ──────────────────────────────────────────────────────────
function IssueCardSheet({
  accounts, initialKind = "physical", onClose, onIssued,
}: {
  accounts: Account[];
  initialKind?: "physical" | "virtual";
  onClose: () => void;
  onIssued: (card: Card) => void;
}) {
  const [cardKind, setCardKind] = useState<"physical" | "virtual">(initialKind);
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [cardType, setCardType] = useState("DEBIT");
  const [tier, setTier] = useState("STANDARD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!accountId) { setError("Please select an account."); return; }
    setLoading(true);
    setError("");
    try {
      const res = cardKind === "virtual"
        ? await cardsApi.issueVirtual(accountId)
        : await cardsApi.issue({ accountId, type: cardType, tier });
      onIssued(res.data.data);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e?.response?.data?.message || "Could not issue card. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full bg-white rounded-t-2xl shadow-2xl pb-safe">
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#E0E0E0]" />
        </div>
        <div className="flex items-center justify-between px-5 pt-2 pb-4">
          <h2 className="text-[15px] font-bold text-[#1A1A1A]">Issue New Card</h2>
          <button onClick={onClose} className="h-7 w-7 flex items-center justify-center rounded-full bg-[#F2F2F2] text-[#666]">
            <X size={14} />
          </button>
        </div>

        <div className="px-5 pb-8">
          {/* Kind selector */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            {(["physical", "virtual"] as const).map((kind) => (
              <button
                key={kind}
                onClick={() => setCardKind(kind)}
                className={`rounded-2xl border-2 p-4 text-left transition-colors ${
                  cardKind === kind ? "border-[#DB0011] bg-red-50" : "border-[#F0F0F0] bg-[#FAFAFA]"
                }`}
              >
                <div className="mb-2">
                  {kind === "physical"
                    ? <CreditCard size={22} className={cardKind === kind ? "text-[#DB0011]" : "text-[#999]"} />
                    : <Monitor size={22} className={cardKind === kind ? "text-[#DB0011]" : "text-[#999]"} />
                  }
                </div>
                <p className={`text-[13px] font-bold ${cardKind === kind ? "text-[#DB0011]" : "text-[#1A1A1A]"}`}>
                  {kind === "physical" ? "Physical" : "Virtual"}
                </p>
                <p className="text-[11px] text-[#AAAAAA] mt-0.5">
                  {kind === "physical" ? "Delivered to your address" : "Instant, digital only"}
                </p>
              </button>
            ))}
          </div>

          {/* Account */}
          <div className="mb-4">
            <label className="block text-[11px] font-semibold text-[#999] uppercase tracking-wide mb-1.5">Link to Account</label>
            {accounts.length === 0 ? (
              <p className="text-sm text-[#999]">No accounts found.</p>
            ) : (
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full border border-[#E3E3E3] rounded-xl px-3 py-2.5 text-[13px] text-[#1A1A1A] bg-white focus:outline-none focus:border-[#DB0011] transition-colors"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.type} — {acc.accountNumber} ({acc.currency})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Physical extras */}
          {cardKind === "physical" && (
            <>
              <div className="mb-4">
                <label className="block text-[11px] font-semibold text-[#999] uppercase tracking-wide mb-1.5">Card Type</label>
                <div className="flex gap-2">
                  {["DEBIT", "CREDIT", "PREPAID"].map((t) => (
                    <button
                      key={t}
                      onClick={() => setCardType(t)}
                      className={`flex-1 py-2 rounded-xl border text-[12px] font-semibold transition-colors ${
                        cardType === t ? "border-[#DB0011] bg-[#DB0011] text-white" : "border-[#E3E3E3] text-[#767676]"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-[11px] font-semibold text-[#999] uppercase tracking-wide mb-1.5">Tier</label>
                <div className="flex gap-2">
                  {["STANDARD", "GOLD", "PLATINUM"].map((t) => (
                    <button
                      key={t}
                      onClick={() => setTier(t)}
                      className={`flex-1 py-2 rounded-xl border text-[12px] font-semibold transition-colors ${
                        tier === t ? "border-[#DB0011] bg-[#DB0011] text-white" : "border-[#E3E3E3] text-[#767676]"
                      }`}
                    >
                      {t === "STANDARD" ? "Standard" : t === "GOLD" ? "Gold" : "Platinum"}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="mb-4 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
              <p className="text-[12px] text-[#DB0011]">{error}</p>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || !accountId}
            className="w-full bg-[#DB0011] hover:bg-[#b0000d] disabled:opacity-40 text-white font-bold py-3.5 rounded-2xl transition-colors text-[14px]"
          >
            {loading ? "Issuing…" : `Issue ${cardKind === "virtual" ? "Virtual" : "Physical"} Card`}
          </button>
        </div>
      </div>
    </div>
  );
}
