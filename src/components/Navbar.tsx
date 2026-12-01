"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LogOut,
  Menu,
  X,
  Home,
  BookOpen,
  Users,
  AlertTriangle,
  GraduationCap,
  QrCode,
  Library,
  Bot,
  Sparkles,
  Smartphone,
  Gamepad2,
  Layers,
  Award,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import toast from "react-hot-toast";
import ActivePing from "./ActivePing";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  accent?: "amber" | "violet" | "emerald" | "indigo" | "default";
}

function getRoleMeta(role: string | null) {
  switch (role) {
    case "admin":
      return {
        label: "Administrator",
        badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
      };
    case "teacher":
      return {
        label: "Wali Kelas",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      };
    case "student":
      return {
        label: "Portal Siswa",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    default:
      return null;
  }
}

function getMainNavItems(role: string): NavItem[] {
  if (role === "admin") {
    return [
      { href: "/admin", label: "Dasbor", icon: <Home className="w-5 h-5 shrink-0" /> },
      { href: "/admin/student", label: "Kelola Siswa", icon: <Users className="w-5 h-5 shrink-0" /> },
      { href: "/admin/teacher", label: "Kelola Guru", icon: <GraduationCap className="w-5 h-5 shrink-0" /> },
      { href: "/admin/resources", label: "Sumber Belajar", icon: <BookOpen className="w-5 h-5 shrink-0" /> },
      { href: "/admin/raport", label: "Raport LMS", icon: <Award className="w-5 h-5 shrink-0" />, accent: "amber" },
      { href: "/admin/references", label: "Modul Guru", icon: <Library className="w-5 h-5 shrink-0" /> },
      { href: "/admin/scanner", label: "Scanner", icon: <QrCode className="w-5 h-5 shrink-0" /> },
    ];
  }

  if (role === "teacher") {
    return [
      { href: "/teacher", label: "Dasbor Guru", icon: <Home className="w-5 h-5 shrink-0" /> },
      { href: "/teacher/student", label: "Kelola Siswa", icon: <Users className="w-5 h-5 shrink-0" /> },
      { href: "/teacher/raport", label: "Raport LMS", icon: <Award className="w-5 h-5 shrink-0" />, accent: "amber" },
      { href: "/teacher/scanner", label: "Scanner Kelas", icon: <QrCode className="w-5 h-5 shrink-0" /> },
      { href: "/teacher/references", label: "Modul Referensi", icon: <Library className="w-5 h-5 shrink-0" /> },
    ];
  }

  if (role === "student") {
    return [
      { href: "/student", label: "Profil & Absensi", icon: <Home className="w-5 h-5 shrink-0" /> },
      { href: "/student/course", label: "Ruang Belajar", icon: <BookOpen className="w-5 h-5 shrink-0" /> },
      { href: "/student/games", label: "Game Koding", icon: <Gamepad2 className="w-5 h-5 shrink-0" />, accent: "amber" },
      { href: "/student/flashcards", label: "Flash Card", icon: <Layers className="w-5 h-5 shrink-0" />, accent: "indigo" },
      { href: "/student/ai-lab", label: "Lab Maya", icon: <Sparkles className="w-5 h-5 shrink-0" />, accent: "violet" },
    ];
  }

  return [];
}

export default function Navbar({
  role,
  children,
}: {
  role: string | null;
  children?: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogoutClick = () => {
    setMobileOpen(false);
    setShowLogoutModal(true);
  };

  const executeLogout = async () => {
    setShowLogoutModal(false);
    toast.loading("Proses logout...", { id: "logout" });

    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Logout berhasil! Sampai jumpa.", { id: "logout" });
      window.location.href = "/login";
    } catch {
      toast.error("Gagal logout.", { id: "logout" });
    }
  };

  const isRouteActive = (href: string) => {
    if (href === "/admin" || href === "/teacher" || href === "/student") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Layout untuk pengunjung belum login (Publik: top bar bersih minimalis)
  if (!role) {
    return (
      <div className="min-h-screen w-full max-w-full flex flex-col overflow-x-clip">
        <header className="sticky top-0 z-40 w-full max-w-full backdrop-blur-xl bg-white/85 border-b border-gray-100 px-3 sm:px-6 py-3 flex justify-between items-center gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 shrink">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-primary to-primary-hover flex items-center justify-center text-white text-xs sm:text-base font-black shadow-md shadow-primary/20 shrink-0">
              SD
            </div>
            <span className="text-sm sm:text-xl font-extrabold text-text-header tracking-tight truncate">
              SDN 231 Sukaasih
            </span>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              href="/#app-marketplace"
              className="text-[11px] sm:text-sm font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-full border border-emerald-200/70 flex items-center gap-1 sm:gap-1.5 transition-colors whitespace-nowrap"
            >
              <Smartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
              <span className="hidden min-[390px]:inline">Download APK</span>
              <span className="min-[390px]:hidden">APK</span>
            </Link>
            <Link
              href="/login"
              className="text-[11px] sm:text-sm font-bold text-primary hover:text-primary-hover px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-primary/25 hover:bg-primary/5 transition-colors whitespace-nowrap"
            >
              Login
            </Link>
          </div>
        </header>
        {children}
      </div>
    );
  }

  const roleMeta = getRoleMeta(role);
  const mainItems = getMainNavItems(role);
  const serviceItems: NavItem[] = [
    { href: "/temanmu", label: "TemanMu", icon: <Bot className="w-5 h-5 shrink-0" />, accent: "violet" },
    { href: "/download", label: "Download APK", icon: <Smartphone className="w-5 h-5 shrink-0" />, accent: "emerald" },
  ];

  const renderLinkItem = (item: NavItem, isCompact: boolean, onNavigate?: () => void) => {
    const active = isRouteActive(item.href);

    let activeClass = "bg-indigo-50 text-indigo-700 border-indigo-200/80 shadow-xs";
    const idleClass = "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900 border-transparent";
    let iconIdleClass = "text-gray-400 group-hover:text-gray-700";

    if (item.accent === "amber") {
      if (active) activeClass = "bg-amber-50 text-amber-800 border-amber-200 shadow-xs";
      else iconIdleClass = "text-amber-500";
    } else if (item.accent === "violet") {
      if (active) activeClass = "bg-violet-50 text-violet-700 border-violet-200 shadow-xs";
      else iconIdleClass = "text-violet-600";
    } else if (item.accent === "emerald") {
      if (active) activeClass = "bg-emerald-50 text-emerald-700 border-emerald-200 shadow-xs";
      else iconIdleClass = "text-emerald-600";
    } else if (item.accent === "indigo") {
      if (active) activeClass = "bg-cyan-50 text-cyan-800 border-cyan-200 shadow-xs";
      else iconIdleClass = "text-cyan-600";
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        title={isCompact ? item.label : undefined}
        className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl border font-bold text-sm transition-all whitespace-nowrap ${
          isCompact ? "justify-center px-2" : ""
        } ${active ? activeClass : idleClass}`}
      >
        <span className={active ? "" : iconIdleClass}>{item.icon}</span>
        {!isCompact && <span className="truncate">{item.label}</span>}
      </Link>
    );
  };

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col md:flex-row bg-bg-light overflow-x-clip">
      {(role === "teacher" || role === "student") && <ActivePing />}

      {/* Mobile Header Bar (< md) */}
      <header className="md:hidden sticky top-0 z-40 w-full max-w-full backdrop-blur-xl bg-white/90 border-b border-gray-100 px-3.5 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-primary-hover flex items-center justify-center text-white font-black text-sm shadow-sm shrink-0">
            SD
          </div>
          <div className="min-w-0">
            <p className="font-extrabold text-sm text-text-header truncate">SDN 231 Sukaasih</p>
            {roleMeta && (
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider truncate">
                {roleMeta.label}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Buka Menu"
          className="p-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors border border-gray-200 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Desktop Sticky Left Sidebar (>= md) */}
      <aside
        className={`hidden md:flex md:flex-col sticky top-0 h-screen shrink-0 bg-white border-r border-gray-200/80 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-30 transition-all duration-300 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        {/* Sidebar Brand Header */}
        <div
          className={`px-4 py-4 border-b border-gray-100 flex items-center gap-2 ${
            collapsed ? "justify-center flex-col gap-3" : "justify-between"
          }`}
        >
          <Link href={`/${role}`} className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-primary-hover flex items-center justify-center text-white font-black shadow-md shadow-primary/20 shrink-0">
              SD
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-extrabold text-sm text-gray-900 truncate whitespace-nowrap">
                  SDN 231 Sukaasih
                </p>
                {roleMeta && (
                  <span
                    className={`inline-block mt-0.5 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border ${roleMeta.badgeClass}`}
                  >
                    {roleMeta.label}
                  </span>
                )}
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? "Perlebar Sidebar" : "Perkecil Sidebar"}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Scrollable Sidebar Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 custom-scrollbar">
          <div>
            {!collapsed && (
              <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                Menu Utama
              </p>
            )}
            <nav className="flex flex-col gap-1">
              {mainItems.map((item) => renderLinkItem(item, collapsed))}
            </nav>
          </div>

          <div className="border-t border-gray-100 pt-4">
            {!collapsed && (
              <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                Layanan & Aplikasi
              </p>
            )}
            <nav className="flex flex-col gap-1">
              {serviceItems.map((item) => renderLinkItem(item, collapsed))}
            </nav>
          </div>
        </div>

        {/* Pinned Logout Footer */}
        <div className="p-3 border-t border-gray-100 bg-gray-50/50">
          <button
            type="button"
            onClick={handleLogoutClick}
            title={collapsed ? "Logout" : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all cursor-pointer whitespace-nowrap ${
              collapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs animate-in fade-in duration-200"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-primary-hover flex items-center justify-center text-white font-black shadow-sm shrink-0">
                  SD
                </div>
                <div className="min-w-0">
                  <p className="font-extrabold text-sm text-gray-900 truncate">
                    SDN 231 Sukaasih
                  </p>
                  {roleMeta && (
                    <span
                      className={`inline-block mt-0.5 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border ${roleMeta.badgeClass}`}
                    >
                      {roleMeta.label}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
              <div>
                <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                  Menu Utama
                </p>
                <nav className="flex flex-col gap-1">
                  {mainItems.map((item) =>
                    renderLinkItem(item, false, () => setMobileOpen(false))
                  )}
                </nav>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                  Layanan & Aplikasi
                </p>
                <nav className="flex flex-col gap-1">
                  {serviceItems.map((item) =>
                    renderLinkItem(item, false, () => setMobileOpen(false))
                  )}
                </nav>
              </div>
            </div>

            <div className="p-3 border-t border-gray-100 bg-gray-50/50">
              <button
                type="button"
                onClick={handleLogoutClick}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {children}
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Konfirmasi Keluar</h3>
              <p className="text-gray-500 text-sm mb-6">
                Apakah Anda yakin ingin keluar dari sistem? Anda harus login kembali untuk mengakses Dashboard.
              </p>

              <div className="flex gap-3 w-full">
                <button
                  type="button"
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-xl transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={executeLogout}
                  className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-red-500/30"
                >
                  Ya, Keluar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
