import { useState, useRef, useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import Sidebar from "./sidebar";
import {
  Menu,
  Bell,
  BellOff,
  Banknote,
  Search,
  ChevronDown,
  User,
  LogOut,
  Settings,
  Plus,
} from "lucide-react";
import { useAuth } from "../context/use-auth";
import { useInstallments } from "../context/use-installments";
import { formatCurrency } from "../utils/installment-status";
import type { OverdueInstallmentItem } from "../types/installment";

/* ── Notification dropdown body (shared by desktop & mobile bells) ── */

function NotificationDropdownBody({
  items,
  onPay,
}: {
  items: OverdueInstallmentItem[];
  onPay: (item: OverdueInstallmentItem) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center px-4 py-8 text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100">
          <BellOff className="h-5 w-5 text-gray-400" />
        </div>
        <p className="text-sm font-semibold text-gray-700">
          You have no overdue installments.
        </p>
      </div>
    );
  }

  return (
    <div className="max-h-80 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-track]:bg-transparent">
      {items.map((item) => (
        <div
          key={`${item.installmentId}-${item.installmentNumber}`}
          className="rounded-xl border border-amber-100 bg-amber-50/40 px-3 py-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-gray-900">
                {item.title}
              </p>
              <p className="truncate text-2xs text-gray-400">
                {item.bankName} — قسط {item.installmentNumber}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
              سررسید شده
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-gray-800">
                {formatCurrency(item.amount)}
              </p>
              <p className="text-2xs text-gray-400">
                سررسید: {item.dueDateJalali}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onPay(item)}
              className="flex shrink-0 items-center gap-1 rounded-lg bg-linear-to-l from-indigo-500 to-violet-600 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all duration-200 hover:from-indigo-600 hover:to-violet-700 active:scale-95"
            >
              <Banknote className="h-3.5 w-3.5" />
              پرداخت قسط
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const mobileNotificationRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { overdueInstallments, refreshInstallments } = useInstallments();
  const hasOverdue = overdueInstallments.length > 0;

  // Keep the notification bell fresh as the user moves between pages
  // (installments may have been created, paid or deleted on those pages).
  useEffect(() => {
    void refreshInstallments();
  }, [location.pathname, refreshInstallments]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    if (profileOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [profileOpen]);

  // Close notifications dropdown on outside click (desktop + mobile bells)
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = e.target as Node;
      const insideDesktop =
        notificationRef.current?.contains(target) ?? false;
      const insideMobile =
        mobileNotificationRef.current?.contains(target) ?? false;

      if (!insideDesktop && !insideMobile) {
        setNotificationOpen(false);
      }
    }
    if (notificationOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [notificationOpen]);

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
  };

  // Go to the existing payment page for this specific overdue installment
  const handlePayOverdue = (item: OverdueInstallmentItem) => {
    setNotificationOpen(false);
    setSidebarOpen(false);
    navigate(`/installments/${item.installmentId}?pay=${item.installmentNumber}`);
  };

  const userName = user?.name || "کاربر";
  const userEmail = user?.email || "user@example.com";
  const userInitial = userName.charAt(0);

  return (
    <div dir="rtl" className="relative flex h-dvh overflow-hidden lg:h-dvh">
      {/* ── Page background (soft gradient + floating orbs, matching auth pages) ── */}
      <div className="absolute inset-0 bg-linear-to-bl from-[#eef2ff] via-[#f3e8ff] to-[#f0fdfa]" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -right-24 h-125 w-125 rounded-full bg-blue-400/20 blur-[100px] animate-pulse" />
        <div className="absolute top-1/3 -left-20 h-100 w-100 rounded-full bg-violet-400/20 blur-[80px] animate-pulse [animation-delay:1s]" />
        <div className="absolute -bottom-20 right-1/3 h-87.5 w-87.5 rounded-full bg-emerald-400/15 blur-[80px] animate-pulse [animation-delay:2s]" />
        <div className="absolute top-1/2 left-1/2 h-62.5 w-62.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-300/10 blur-[60px] animate-pulse [animation-delay:3s]" />
      </div>

      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content area */}
      <div className="relative z-10 flex flex-1 flex-col min-h-0 min-w-0">
        {/* ── Desktop Header ── */}
        <header className="sticky top-0 z-30 hidden h-16 shrink-0 items-center justify-between border-b border-white/60 bg-white/40 px-6 backdrop-blur-xl backdrop-saturate-150 lg:flex">
          {/* Right side: search */}
          <div className="relative w-80">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="جستجو..."
              dir="rtl"
              className="w-full rounded-xl border border-white/60 bg-white/50 py-2 pr-10 pl-4 text-sm text-gray-700 shadow-inner shadow-black/2 placeholder:text-gray-400 outline-none transition-all duration-200 focus:border-indigo-400/50 focus:bg-white/70 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Left side: actions + profile */}
          <div className="flex items-center gap-2">
            {/* Primary CTA — register a new installment */}
            <Link
              to="/installments/new/bank-facility"
              className="flex items-center gap-1.5 rounded-xl bg-linear-to-l from-indigo-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/25 transition-all duration-200 hover:from-indigo-600 hover:to-violet-700 hover:shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-0.5 active:translate-y-0"
            >
              <Plus className="h-4 w-4" />
              ثبت قسط جدید
            </Link>

            {/* Notification bell */}
            <div ref={notificationRef} className="relative">
              <button
                type="button"
                aria-label="اعلان‌ها"
                aria-haspopup="true"
                aria-expanded={notificationOpen}
                onClick={() => setNotificationOpen((o) => !o)}
                className={`relative flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition-all duration-200 hover:bg-white/60 hover:text-gray-600 ${
                  hasOverdue && !notificationOpen
                    ? "animate-bell-pulse shadow-md shadow-indigo-500/10"
                    : ""
                }`}
              >
                <Bell className="h-4.5 w-4.5" />
                {hasOverdue && (
                  <span className="pointer-events-none absolute left-1.5 top-1.5">
                    <span
                      className={`absolute inset-0 h-2 w-2 rounded-full bg-red-400 ${
                        notificationOpen ? "opacity-0" : "animate-notification-dot-ping"
                      }`}
                    />
                    <span className="relative h-2 w-2 rounded-full bg-red-400 shadow-sm shadow-red-400/50" />
                  </span>
                )}
              </button>

              {/* Notifications dropdown */}
              <div
                className={`absolute left-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] origin-top-left rounded-2xl border border-white/50 bg-white/90 p-2 shadow-xl shadow-black/8 backdrop-blur-xl transition-all duration-200 ${
                  notificationOpen
                    ? "scale-100 opacity-100"
                    : "pointer-events-none scale-95 opacity-0"
                }`}
              >
                <p className="mb-1.5 px-2 pt-1 text-2xs font-semibold uppercase tracking-widest text-gray-400">
                  اعلان‌ها
                </p>
                <NotificationDropdownBody
                  items={overdueInstallments}
                  onPay={handlePayOverdue}
                />
              </div>
            </div>

            <div className="mx-2 h-6 w-px bg-white/70" />

            {/* Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                onClick={() => setProfileOpen((o) => !o)}
                className={`flex items-center gap-3 rounded-xl py-1.5 pr-1.5 pl-3 transition-all duration-200 ${
                  profileOpen ? "bg-white/70" : "hover:bg-white/50"
                }`}
              >
                <div className="text-left">
                  <p className="text-[13px] font-semibold text-gray-800">
                    {userName}
                  </p>
                  <p className="text-[11px] text-gray-400">{userEmail}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-md shadow-indigo-500/20">
                  {userInitial}
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${profileOpen ? "rotate-180" : ""}`}
                />
              </button>

              {/* Dropdown menu */}
              <div
                className={`absolute left-0 top-full mt-2 w-64 origin-top-left rounded-2xl border border-white/50 bg-white/90 p-2 shadow-xl shadow-black/8 backdrop-blur-xl transition-all duration-200 ${
                  profileOpen
                    ? "scale-100 opacity-100"
                    : "pointer-events-none scale-95 opacity-0"
                }`}
              >
                {/* User info */}
                <div className="flex items-center gap-3 rounded-xl px-3 py-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-md shadow-indigo-500/20">
                    {userInitial}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {userName}
                    </p>
                    <p
                      dir="ltr"
                      className="truncate text-xs text-gray-500 text-left"
                    >
                      {userEmail}
                    </p>
                  </div>
                </div>

                <div className="mx-3 my-1 h-px bg-linear-to-l from-transparent via-gray-200 to-transparent" />

                {/* Links */}
                <Link
                  to="/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-indigo-50/60 hover:text-indigo-600"
                >
                  <User className="h-4 w-4" />
                  پروفایل
                </Link>

                <Link
                  to="/installments"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-indigo-50/60 hover:text-indigo-600"
                >
                  <Settings className="h-4 w-4" />
                  اقساط من
                </Link>

                <div className="mx-3 my-1 h-px bg-linear-to-l from-transparent via-gray-200 to-transparent" />

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 transition-colors hover:bg-red-50/60"
                >
                  <LogOut className="h-4 w-4" />
                  خروج از حساب
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* ── Mobile Header ── */}
        <header
          className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-white/60 px-4 lg:hidden"
          style={{
            background: "rgba(255, 255, 255, 0.55)",
            backdropFilter: "blur(16px) saturate(180%)",
            WebkitBackdropFilter: "blur(16px) saturate(180%)",
          }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 transition-all duration-200 hover:bg-white/60 hover:text-gray-700 active:scale-95"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-indigo-500 to-violet-600 text-2xs font-bold text-white shadow-md shadow-indigo-500/20">
              ک
            </div>
            <span className="text-sm font-bold text-gray-800">اقساط</span>
          </div>

          <div ref={mobileNotificationRef} className="relative">
            <button
              type="button"
              aria-label="اعلان‌ها"
              aria-haspopup="true"
              aria-expanded={notificationOpen}
              onClick={() => setNotificationOpen((o) => !o)}
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl text-gray-400 transition-all duration-200 hover:bg-white/60 hover:text-gray-600 active:scale-95 ${
                hasOverdue && !notificationOpen
                  ? "animate-bell-pulse shadow-md shadow-indigo-500/10"
                  : ""
              }`}
            >
              <Bell className="h-4.5 w-4.5" />
              {hasOverdue && (
                <span className="pointer-events-none absolute left-1.5 top-1.5">
                  <span
                    className={`absolute inset-0 h-2 w-2 rounded-full bg-red-400 ${
                      notificationOpen ? "opacity-0" : "animate-notification-dot-ping"
                    }`}
                  />
                  <span className="relative h-2 w-2 rounded-full bg-red-400 shadow-sm shadow-red-400/50" />
                </span>
              )}
            </button>

            {/* Notifications dropdown — aligns inward on mobile (dir=rtl) */}
            <div
              className={`absolute left-0 top-full mt-2 w-80 max-w-[calc(100vw-1.5rem)] origin-top-left rounded-2xl border border-white/50 bg-white/90 p-2 shadow-xl shadow-black/8 backdrop-blur-xl transition-all duration-200 ${
                notificationOpen
                  ? "scale-100 opacity-100"
                  : "pointer-events-none scale-95 opacity-0"
              }`}
            >
              <p className="mb-1.5 px-2 pt-1 text-2xs font-semibold uppercase tracking-widest text-gray-400">
                اعلان‌ها
              </p>
              <NotificationDropdownBody
                items={overdueInstallments}
                onPay={handlePayOverdue}
              />
            </div>
          </div>
        </header>

        {/* ── Page Content ── */}
        <main className="flex-1 overflow-y-auto min-h-0 p-3 sm:p-4 lg:p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
