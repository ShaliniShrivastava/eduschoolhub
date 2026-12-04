
import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";

import { useNavigate, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  GraduationCap,
  Building2,
  School,
  Users,
  UserRound,
  CreditCard,
  Globe,
  Wallet,
  Mail,
  Headset,
  BarChart3,
  Bell,
  Settings,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Menu,
  X,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  CalendarDays,
  RefreshCw,
  CircleHelp,
  Clock,
  Crown,
  Database,
  PieChart,
  Layers,
  MessageCircle,
  AlertCircle,
  Inbox,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import apiClient from "../../../app-services/apiClient";
import { useAuth } from "../../../app-context/AuthContext";

/* =====================================================
   CONFIGURATION
===================================================== */

const BASE = "/super-admin";

const EMPTY_DATA = {
  user: null,
  users: {},
  schools: [],
  totalSchools: null,
  activeSchools: null,
  expiredSchools: null,
  expiringSoon: null,
  totalRevenue: null,
  revenueTrend: null,
  upcomingRenewals: null,
  supportTickets: null,
  recentPayments: null,
  contactEnquiries: {},
  demoRequests: {},
  websiteContent: {},
  trends: {},
  history: {},
  unreadNotifications: null,
};

const NAV_ITEMS = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    label: "Schools",
    icon: School,
    path: "/schools",
    children: [
      {
        label: "All Schools",
        path: "/schools",
      },
      {
        label: "Add School",
        path: "/schools/add",
      },
    ],
  },
  {
    label: "Subscriptions",
    icon: CreditCard,
    path: "/subscriptions",
  },
  {
    label: "Domains",
    icon: Globe,
    path: "/domains",
  },
  {
    label: "Revenue",
    icon: Wallet,
    path: "/revenue",
  },
  {
    label: "Enquiries",
    icon: Mail,
    path: "/enquiries",
  },
  {
    label: "Support",
    icon: Headset,
    path: "/support",
  },
  {
    label: "Analytics",
    icon: BarChart3,
    path: "/analytics",
  },
  {
    label: "Notifications",
    icon: Bell,
    path: "/notifications",
  },
  {
    label: "Website/CMS",
    icon: Layers,
    path: "/cms",
  },
  {
    label: "Settings",
    icon: Settings,
    path: "/settings",
  },
];

const PANEL =
  "min-w-0 rounded-xl border border-slate-200/60 bg-white shadow-[0_3px_18px_rgba(30,64,175,0.035)]";

const SECONDARY_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200/70 bg-white px-3.5 py-2.5 text-xs font-semibold text-blue-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 active:scale-[0.98]";

/* =====================================================
   UTILITIES
===================================================== */

const isNumber = (value) =>
  value !== null &&
  value !== undefined &&
  value !== "" &&
  Number.isFinite(Number(value));

const number = (value) =>
  isNumber(value)
    ? Number(value).toLocaleString("en-IN")
    : "—";

const currency = (value) =>
  isNumber(value)
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(Number(value))
    : "—";

const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

const formatDate = (value) => {
  if (!value) return "Date not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "Time not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Time not available";
  }

  const today = new Date();
  const yesterday = new Date();

  yesterday.setDate(today.getDate() - 1);

  const time = date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

  if (date.toDateString() === today.toDateString()) {
    return `Today, ${time}`;
  }

  if (
    date.toDateString() === yesterday.toDateString()
  ) {
    return `Yesterday, ${time}`;
  }

  return formatDate(value);
};

const greeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
};

const schoolName = (school) =>
  school?.schoolName ||
  school?.school?.schoolName ||
  school?.school?.name ||
  school?.name ||
  "Unnamed school";

const expiryDate = (school) =>
  school?.subscription?.endDate ||
  school?.subscription?.expiryDate ||
  school?.subscriptionEndDate ||
  school?.subscriptionExpiry ||
  school?.expiryDate ||
  school?.renewalDate ||
  null;

const daysRemaining = (value) => {
  if (!value) return null;

  const expiry = new Date(value);
  const today = new Date();

  if (Number.isNaN(expiry.getTime())) {
    return null;
  }

  const start = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const end = Date.UTC(
    expiry.getFullYear(),
    expiry.getMonth(),
    expiry.getDate()
  );

  return Math.round((end - start) / 86400000);
};

const schoolStatus = (school) => {
  const status =
    school?.status ||
    school?.schoolStatus;

  if (status) return normalize(status);

  if (typeof school?.isActive === "boolean") {
    return school.isActive ? "active" : "inactive";
  }

  return "";
};

const arrayOrNull = (value) =>
  Array.isArray(value)
    ? value.filter(Boolean)
    : null;

function getSchoolRecords(response) {
  const body = response?.data || {};
  const payload = body.data ?? body;

  const records = [
    payload,
    payload.schools,
    payload.items,
    payload.results,
    body.schools,
  ].find(Array.isArray);

  const total =
    payload.pagination?.total ??
    payload.pagination?.totalSchools ??
    payload.pagination?.totalItems ??
    body.pagination?.total ??
    payload.totalSchools ??
    payload.totalCount ??
    payload.total ??
    body.totalSchools ??
    body.total;

  return {
    schools: records || [],
    recognized: Array.isArray(records),
    total: isNumber(total) ? Number(total) : null,
  };
}

/* =====================================================
   BRAND LOGO
===================================================== */

function BrandLogo() {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 40 40"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="brandGradient"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>

        <path
          d="M3 8 L15 3 L15 29 L3 24 Z"
          fill="#1E3A8A"
        />

        <path
          d="M17 5 L28 11 L28 36 L17 30 Z"
          fill="url(#brandGradient)"
        />

        <path
          d="M30 9 L37 5 L37 28 L30 33 Z"
          fill="#60A5FA"
        />
      </svg>
    </div>
  );
}

/* =====================================================
   SIDEBAR
===================================================== */

function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  unreadNotifications,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const [schoolsOpen, setSchoolsOpen] =
    useState(true);

  const goTo = (path) => {
    navigate(`${BASE}${path}`);
    setMobileOpen(false);
  };

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex h-dvh w-[230px] shrink-0 flex-col
          border-r border-blue-100/60
          bg-gradient-to-b from-white to-[#F1F7FF]
          transition-all duration-300
          lg:sticky lg:top-0 lg:translate-x-0
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
          ${
            collapsed
              ? "lg:w-[76px]"
              : "lg:w-[220px]"
          }
        `}
      >
        {/* Logo */}

        <div className="flex h-[72px] shrink-0 items-center gap-2.5 px-4">
          <BrandLogo />

          <div
            className={`min-w-0 flex-1 ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            <h1 className="text-[19px] font-extrabold tracking-tight text-[#172554]">
              EduSchoolHub
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-slate-500 lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}

        <nav className="flex-1 overflow-y-auto px-3 py-3">
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;

              const active =
                location.pathname ===
                  `${BASE}${item.path}` ||
                (item.path !== "/dashboard" &&
                  location.pathname.startsWith(
                    `${BASE}${item.path}/`
                  ));

              return (
                <div key={item.path}>
                  <button
                    type="button"
                    title={item.label}
                    aria-current={
                      active ? "page" : undefined
                    }
                    aria-expanded={
                      item.children
                        ? schoolsOpen
                        : undefined
                    }
                    onClick={() => {
                      if (
                        item.children &&
                        (!collapsed || mobileOpen)
                      ) {
                        setSchoolsOpen(
                          (previous) => !previous
                        );
                      } else {
                        goTo(item.path);
                      }
                    }}
                    className={`
                      relative flex w-full items-center
                      gap-3 rounded-lg px-3 py-3
                      text-left text-[13px] font-medium
                      transition-all duration-200
                      ${
                        collapsed
                          ? "lg:justify-center"
                          : ""
                      }
                      ${
                        active
                          ? "bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 text-white shadow-[0_4px_12px_rgba(37,99,235,0.22)]"
                          : "text-[#536582] hover:bg-blue-100/60 hover:text-blue-600"
                      }
                    `}
                  >
                    <Icon
                      size={18}
                      strokeWidth={1.8}
                      className="shrink-0"
                    />

                    <span
                      className={`flex-1 ${
                        collapsed ? "lg:hidden" : ""
                      }`}
                    >
                      {item.label}
                    </span>

                    {item.children && (
                      <ChevronDown
                        size={14}
                        className={`
                          transition-transform
                          ${
                            schoolsOpen
                              ? "rotate-180"
                              : ""
                          }
                          ${
                            collapsed
                              ? "lg:hidden"
                              : ""
                          }
                        `}
                      />
                    )}

                    {item.label === "Notifications" &&
                      Number(unreadNotifications) >
                        0 && (
                        <span className="absolute right-3 h-2 w-2 rounded-full bg-pink-500" />
                      )}
                  </button>

                  {item.children && schoolsOpen && (
                    <div
                      className={`space-y-1 py-2 pl-8 ${
                        collapsed ? "lg:hidden" : ""
                      }`}
                    >
                      {item.children.map((child) => (
                        <button
                          type="button"
                          key={child.path}
                          onClick={() =>
                            goTo(child.path)
                          }
                          className={`
                            flex w-full items-center
                            gap-2 rounded-md px-2 py-2
                            text-left text-xs
                            hover:bg-blue-50
                            hover:text-blue-600
                            ${
                              location.pathname ===
                              `${BASE}${child.path}`
                                ? "font-semibold text-blue-600"
                                : "text-slate-500"
                            }
                          `}
                        >
                          <span className="h-1 w-1 rounded-full bg-blue-400" />

                          {child.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        {/* Admin information card */}

        <div className="mt-auto p-3">
          <div
            className={`
              relative overflow-hidden rounded-xl
              bg-gradient-to-br from-[#EAF3FF]
              via-[#E6EBFF] to-[#DCD9FF] p-4
              ${collapsed ? "lg:hidden" : ""}
            `}
          >
            <div className="pointer-events-none absolute -bottom-12 -right-10 h-36 w-36 rounded-full bg-indigo-400/20" />

            <div className="pointer-events-none absolute -bottom-10 -right-20 h-40 w-40 rounded-full bg-blue-500/20" />

            <div className="relative">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/70 text-blue-600">
                <Crown size={20} />
              </div>

              <h3 className="text-sm font-bold text-[#172554]">
                Super Admin
              </h3>

              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                Everything you need to manage your
                school network, all in one place.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setCollapsed((previous) => !previous)
            }
            className="mt-2 hidden w-full items-center justify-center gap-2 rounded-lg py-2 text-xs text-slate-500 hover:bg-blue-100/60 lg:flex"
          >
            {collapsed ? (
              <ChevronRight size={19} />
            ) : (
              <>
                <ChevronLeft size={17} />
                Collapse sidebar
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

/* =====================================================
   HEADER
===================================================== */

function Header({
  user,
  search,
  setSearch,
  onMenu,
  unreadNotifications,
}) {
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] =
    useState(false);

  const profileRef = useRef(null);

  const name = user?.name || "Admin";

  useEffect(() => {
    const close = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", close);

    return () =>
      document.removeEventListener(
        "mousedown",
        close
      );
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-blue-100/50 bg-[#F5FAFF]/95 backdrop-blur-xl">
      <div className="flex h-[64px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onMenu}
            aria-label="Open navigation"
            className="rounded-lg p-2 text-slate-600 hover:bg-blue-100 lg:hidden"
          >
            <Menu size={22} />
          </button>

          <div className="relative hidden w-full max-w-[480px] sm:block">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search schools, payments, enquiries..."
              className="w-full rounded-lg border border-white bg-white py-2.5 pl-10 pr-4 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <span className="text-sm font-bold text-slate-800 sm:hidden">
            EduSchoolHub
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={() =>
              navigate(`${BASE}/notifications`)
            }
            aria-label="Notifications"
            className="relative text-slate-500 transition hover:text-blue-600"
          >
            <Bell size={20} strokeWidth={1.8} />

            {Number(unreadNotifications) > 0 && (
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-white bg-pink-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              navigate(`${BASE}/support`)
            }
            aria-label="Help and support"
            className="hidden text-slate-500 hover:text-blue-600 sm:block"
          >
            <CircleHelp size={20} />
          </button>

          <div
            ref={profileRef}
            className="relative"
          >
            <button
              type="button"
              onClick={() =>
                setProfileOpen((previous) => !previous)
              }
              aria-expanded={profileOpen}
              className="flex items-center gap-2.5 rounded-xl bg-white/70 p-1.5 pr-2.5 hover:bg-white"
            >
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 text-sm font-bold text-white">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  name.charAt(0).toUpperCase()
                )}
              </div>

              <span className="hidden max-w-[110px] truncate text-xs font-semibold text-slate-700 md:block">
                {name}
              </span>

              <ChevronDown
                size={13}
                className="text-slate-400"
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-3 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                <div className="border-b border-slate-100 px-3 py-3">
                  <p className="text-sm font-semibold text-slate-800">
                    {name}
                  </p>

                  <p className="mt-1 break-all text-xs text-slate-400">
                    {user?.email || "Super Administrator"}
                  </p>
                </div>

                {[
                  {
                    label: "Account settings",
                    icon: Settings,
                    path: "/settings",
                  },
                  {
                    label: "Notifications",
                    icon: Bell,
                    path: "/notifications",
                  },
                  {
                    label: "Help & support",
                    icon: Headset,
                    path: "/support",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      type="button"
                      key={item.path}
                      onClick={() => {
                        setProfileOpen(false);
                        navigate(`${BASE}${item.path}`);
                      }}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-xs text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Icon size={16} />

                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile search */}

      <div className="px-4 pb-3 sm:hidden">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search dashboard..."
            className="w-full rounded-lg border border-blue-100 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-blue-400"
          />
        </div>
      </div>
    </header>
  );
}

/* =====================================================
   SPARKLINE
===================================================== */

function Sparkline({ values, color }) {
  const id = React.useId();

  if (
    !Array.isArray(values) ||
    values.length < 2 ||
    values.some((value) => !isNumber(value))
  ) {
    return null;
  }

  const data = values.map(Number);

  const min = Math.min(...data);
  const max = Math.max(...data);

  const points = data.map((value, index) => ({
    x: 3 + (index / (data.length - 1)) * 94,
    y:
      27 -
      ((value - min) / (max - min || 1)) * 23,
  }));

  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  return (
    <svg
      viewBox="0 0 100 34"
      className="h-8 w-[76px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={id}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor={color}
            stopOpacity=".25"
          />

          <stop
            offset="100%"
            stopColor={color}
            stopOpacity="0"
          />
        </linearGradient>
      </defs>

      <path
        d={`${line} L 97 34 L 3 34 Z`}
        fill={`url(#${id})`}
      />

      <path
        d={line}
        stroke={color}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* =====================================================
   STAT CARD
===================================================== */

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  background,
  trend,
  history,
  loading,
  onClick,
}) {
  const hasTrend = isNumber(trend);
  const positive = Number(trend) >= 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${PANEL} group p-3.5 text-left transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md`}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          style={{
            backgroundColor: background,
            color,
          }}
        >
          <Icon size={23} strokeWidth={2} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium leading-4 text-slate-500">
            {title}
          </p>

          {loading ? (
            <div className="mt-2 h-6 w-16 animate-pulse rounded bg-slate-100" />
          ) : (
            <h3 className="mt-1.5 break-words text-[21px] font-extrabold leading-tight tracking-tight text-[#172554]">
              {value}
            </h3>
          )}
        </div>
      </div>

      <div className="mt-3 flex min-h-7 items-center justify-between gap-1">
        {hasTrend ? (
          <span
            className={`flex items-center gap-1 text-xs font-bold ${
              positive
                ? "text-emerald-500"
                : "text-rose-500"
            }`}
          >
            {positive ? (
              <ArrowUpRight size={14} />
            ) : (
              <ArrowDownRight size={14} />
            )}

            {positive ? "+" : "-"}
            {Math.abs(Number(trend))}%
          </span>
        ) : (
          <span className="flex items-center gap-1 text-[10px] text-slate-400 group-hover:text-blue-600">
            View details
            <ArrowRight size={12} />
          </span>
        )}

        <Sparkline
          values={history}
          color={color}
        />
      </div>
    </button>
  );
}

/* =====================================================
   PANEL HEADER
===================================================== */

function PanelHeader({
  title,
  subtitle,
  icon: Icon,
  color = "#2563EB",
  background = "#EFF6FF",
  onViewAll,
}) {
  return (
    <div className="flex items-center justify-between gap-3 p-4">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{
            color,
            backgroundColor: background,
          }}
        >
          <Icon size={21} />
        </div>

        <div className="min-w-0">
          <h3 className="text-[14px] font-bold tracking-tight text-[#172554]">
            {title}
          </h3>

          {subtitle && (
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-blue-600 hover:text-blue-800"
        >
          View all
          <ArrowRight size={13} />
        </button>
      )}
    </div>
  );
}

/* =====================================================
   HUMANIZED EMPTY STATE
===================================================== */

function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  loading,
  action,
  onAction,
}) {
  return (
    <div className="flex min-h-[150px] flex-col items-center justify-center px-5 py-7 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">
        {loading ? (
          <RefreshCw
            size={22}
            className="animate-spin text-blue-500"
          />
        ) : (
          <Icon
            size={23}
            strokeWidth={1.6}
            className="text-blue-400"
          />
        )}
      </div>

      <h4 className="text-xs font-semibold text-slate-600">
        {loading ? "Getting things ready..." : title}
      </h4>

      {!loading && (
        <>
          <p className="mt-1.5 max-w-[260px] text-[11px] leading-relaxed text-slate-400">
            {description}
          </p>

          {action && (
            <button
              type="button"
              onClick={onAction}
              className="mt-3 flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              {action}
              <ArrowRight size={13} />
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* =====================================================
   REVENUE CHART
===================================================== */

function RevenueChart({
  revenueTrend,
  loading,
  navigate,
}) {
  const gradientId = React.useId();

  const [period, setPeriod] =
    useState("This Year");

  const [hovered, setHovered] =
    useState(null);

  const availablePeriods = useMemo(() => {
    const periods = [];

    if (Array.isArray(revenueTrend?.values)) {
      periods.push("This Year");
    }

    [
      "This Year",
      "Last 6 Months",
      "This Month",
    ].forEach((item) => {
      if (
        Array.isArray(
          revenueTrend?.[item]?.values
        ) &&
        !periods.includes(item)
      ) {
        periods.push(item);
      }
    });

    return periods;
  }, [revenueTrend]);

  const selectedPeriod =
    availablePeriods.includes(period)
      ? period
      : availablePeriods[0];

  const chart = useMemo(() => {
    const source =
      revenueTrend?.[selectedPeriod] ||
      (selectedPeriod === "This Year"
        ? revenueTrend
        : null);

    if (
      !Array.isArray(source?.labels) ||
      !Array.isArray(source?.values) ||
      !source.values.length ||
      source.labels.length !==
        source.values.length ||
      source.values.some(
        (value) => !isNumber(value)
      )
    ) {
      return null;
    }

    const values = source.values.map(Number);

    const width = 700;
    const height = 220;

    const left = 55;
    const right = 30;
    const top = 25;
    const bottom = 32;

    const max = Math.max(...values, 1) * 1.2;
    const min = Math.min(...values, 0);

    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;

    const points = values.map((value, index) => ({
      x:
        values.length === 1
          ? left + plotWidth / 2
          : left +
            (index / (values.length - 1)) *
              plotWidth,

      y:
        top +
        ((max - value) / (max - min || 1)) *
          plotHeight,

      value,
      label: source.labels[index],
    }));

    let line = `M ${points[0].x} ${points[0].y}`;

    for (let i = 1; i < points.length; i++) {
      const previous = points[i - 1];
      const current = points[i];

      const middleX =
        (previous.x + current.x) / 2;

      line += ` C ${middleX} ${previous.y}, ${middleX} ${current.y}, ${current.x} ${current.y}`;
    }

    const first = points[0];
    const last = points[points.length - 1];

    const area = `${line} L ${last.x} ${
      height - bottom
    } L ${first.x} ${height - bottom} Z`;

    return {
      width,
      height,
      left,
      right,
      top,
      bottom,
      max,
      min,
      plotHeight,
      points,
      line,
      area,
    };
  }, [revenueTrend, selectedPeriod]);

  const activePoint = chart
    ? chart.points[hovered] ||
      chart.points[chart.points.length - 1]
    : null;

  const compactCurrency = (value) => {
    if (Math.abs(value) >= 100000) {
      return `₹${Number(
        (value / 100000).toFixed(1)
      )}L`;
    }

    if (Math.abs(value) >= 1000) {
      return `₹${Number(
        (value / 1000).toFixed(1)
      )}K`;
    }

    return `₹${Math.round(value)}`;
  };

  return (
    <section className={PANEL}>
      <div className="flex flex-wrap items-center justify-between">
        <PanelHeader
          title="Revenue Overview"
          subtitle="Track revenue across your school network"
          icon={BarChart3}
        />

        {availablePeriods.length > 0 && (
          <select
            value={selectedPeriod}
            onChange={(event) => {
              setPeriod(event.target.value);
              setHovered(null);
            }}
            aria-label="Revenue period"
            className="mb-2 mr-4 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-blue-300"
          >
            {availablePeriods.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        )}
      </div>

      {!chart ? (
        <EmptyState
          icon={BarChart3}
          loading={loading}
          title="Your revenue overview"
          description="Revenue history isn't available from the dashboard yet."
          action="Explore revenue"
          onAction={() =>
            navigate(`${BASE}/revenue`)
          }
        />
      ) : (
        <div className="overflow-x-auto px-3 pb-4">
          <svg
            viewBox={`0 0 ${chart.width} ${chart.height}`}
            className="h-auto w-full min-w-[360px]"
            aria-label="Revenue history chart"
          >
            <defs>
              <linearGradient
                id={gradientId}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#3B82F6"
                  stopOpacity=".23"
                />

                <stop
                  offset="100%"
                  stopColor="#3B82F6"
                  stopOpacity=".015"
                />
              </linearGradient>
            </defs>

            {[0, 1, 2, 3, 4].map((tick) => {
              const y =
                chart.top +
                (tick / 4) * chart.plotHeight;

              const value =
                chart.max -
                (tick / 4) *
                  (chart.max - chart.min);

              return (
                <g key={tick}>
                  <line
                    x1={chart.left}
                    y1={y}
                    x2={chart.width - chart.right}
                    y2={y}
                    stroke="#EDF2F7"
                    strokeDasharray="4 4"
                  />

                  <text
                    x={chart.left - 12}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="#94A3B8"
                  >
                    {compactCurrency(value)}
                  </text>
                </g>
              );
            })}

            <path
              d={chart.area}
              fill={`url(#${gradientId})`}
            />

            <path
              d={chart.line}
              stroke="#2563EB"
              strokeWidth="2.8"
              fill="none"
              strokeLinecap="round"
            />

            {chart.points.map((point, index) => (
              <g key={index}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={activePoint === point ? 5 : 3.5}
                  fill="#2563EB"
                  stroke="white"
                  strokeWidth="1.8"
                />

                <circle
                  cx={point.x}
                  cy={point.y}
                  r="12"
                  fill="transparent"
                  tabIndex={0}
                  className="cursor-pointer"
                  onMouseEnter={() =>
                    setHovered(index)
                  }
                  onFocus={() =>
                    setHovered(index)
                  }
                  onClick={() =>
                    setHovered(index)
                  }
                >
                  <title>
                    {point.label}:{" "}
                    {currency(point.value)}
                  </title>
                </circle>

                {index %
                  Math.max(
                    1,
                    Math.ceil(
                      chart.points.length / 8
                    )
                  ) ===
                  0 && (
                  <text
                    x={point.x}
                    y={chart.height - 9}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#64748B"
                  >
                    {point.label}
                  </text>
                )}
              </g>
            ))}

            {activePoint && (
              <g
                transform={`translate(${Math.min(
                  chart.width - 112,
                  Math.max(
                    chart.left,
                    activePoint.x - 45
                  )
                )}, ${Math.max(
                  0,
                  activePoint.y - 34
                )})`}
              >
                <rect
                  width="100"
                  height="25"
                  rx="6"
                  fill="#2563EB"
                />

                <text
                  x="50"
                  y="16"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="white"
                >
                  {currency(activePoint.value)}
                </text>
              </g>
            )}
          </svg>
        </div>
      )}
    </section>
  );
}

/* =====================================================
   SCHOOL STATUS DONUT
===================================================== */

function SchoolStatusChart({ data, loading }) {
  const total = Number(data.totalSchools);

  const validTotal =
    isNumber(data.totalSchools) && total > 0;

  const items = [
    {
      label: "Active schools",
      value: data.activeSchools,
      color: "#10C99A",
    },
    {
      label: "Expired schools",
      value: data.expiredSchools,
      color: "#8B5CF6",
    },
    {
      label: "Expiring soon",
      value: data.expiringSoon,
      color: "#F472A8",
    },
  ];

  const radius = 55;
  const circumference = 2 * Math.PI * radius;

  const allKnown = items.every(
    (item) =>
      isNumber(item.value) &&
      Number(item.value) >= 0
  );

  const sum = items.reduce(
    (result, item) =>
      result +
      (isNumber(item.value)
        ? Number(item.value)
        : 0),
    0
  );

  /*
    Use a segmented donut only when the API
    explicitly confirms exclusive categories.
    Otherwise show the active-school share.
  */

  const canSegment =
    validTotal &&
    allKnown &&
    sum <= total &&
    data.statusCategoriesExclusive === true;

  const chartItems = canSegment
    ? items
    : items.slice(0, 1);

  let offset = 0;

  return (
    <section className={PANEL}>
      <PanelHeader
        title="School Status"
        subtitle="A quick look at your school network"
        icon={PieChart}
      />

      {loading ? (
        <EmptyState loading />
      ) : (
        <div className="flex flex-col items-center gap-6 px-5 pb-6 pt-3 sm:flex-row xl:flex-col min-[1500px]:flex-row">
          <div className="relative h-[165px] w-[165px] shrink-0">
            <svg
              viewBox="0 0 140 140"
              className="h-full w-full -rotate-90"
              aria-label="School status chart"
            >
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#EEF2F7"
                strokeWidth="22"
              />

              {chartItems.map((item) => {
                const length =
                  validTotal && isNumber(item.value)
                    ? Math.min(
                        1,
                        Math.max(
                          0,
                          Number(item.value) / total
                        )
                      ) * circumference
                    : 0;

                const currentOffset = offset;

                offset += length;

                return (
                  <circle
                    key={item.label}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={item.color}
                    strokeWidth="22"
                    strokeDasharray={`${length} ${circumference}`}
                    strokeDashoffset={-currentOffset}
                    className="transition-all duration-700"
                  />
                );
              })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[28px] font-extrabold tracking-tight text-[#172554]">
                {number(data.totalSchools)}
              </span>

              <span className="text-xs text-slate-400">
                Schools
              </span>
            </div>
          </div>

          <div className="w-full flex-1 space-y-4">
            {items.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2"
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor: item.color,
                  }}
                />

                <span className="flex-1 text-[11px] font-medium text-slate-500">
                  {item.label}
                </span>

                <span className="text-xs font-bold text-[#172554]">
                  {number(item.value)}
                </span>

                <span className="w-9 text-right text-[11px] text-slate-400">
                  {validTotal &&
                  isNumber(item.value)
                    ? `${Math.round(
                        (Number(item.value) / total) *
                          100
                      )}%`
                    : "—"}
                </span>
              </div>
            ))}

            {!canSegment && (
              <p className="text-[10px] leading-relaxed text-slate-400">
                The chart shows the active school share.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/* =====================================================
   STATUS LABEL
===================================================== */

function StatusBadge({ status }) {
  const value = normalize(status);

  let style = "bg-slate-100 text-slate-500";

  if (
    [
      "active",
      "paid",
      "completed",
      "resolved",
      "success",
    ].includes(value)
  ) {
    style = "bg-emerald-50 text-emerald-600";
  } else if (
    [
      "pending",
      "inprogress",
      "processing",
    ].includes(value)
  ) {
    style = "bg-amber-50 text-amber-600";
  } else if (
    [
      "open",
      "failed",
      "expired",
      "overdue",
    ].includes(value)
  ) {
    style = "bg-rose-50 text-rose-500";
  }

  return (
    <span
      className={`inline-flex rounded-md px-2.5 py-1 text-[10px] font-semibold capitalize ${style}`}
    >
      {status || "Unknown"}
    </span>
  );
}

/* =====================================================
   UPCOMING RENEWALS
===================================================== */

function UpcomingRenewals({
  items,
  loading,
  navigate,
  search,
}) {
  return (
    <section className={PANEL}>
      <PanelHeader
        title="Upcoming Renewals"
        icon={CalendarDays}
        color="#7C3AED"
        background="#F3E8FF"
        onViewAll={() =>
          navigate(`${BASE}/subscriptions`)
        }
      />

      {!items?.length ? (
        <EmptyState
          icon={CalendarDays}
          loading={loading}
          title={
            items === null
              ? "Stay ahead of renewals"
              : search
                ? "No matching renewals"
                : "No upcoming renewals"
          }
          description={
            items === null
              ? "Renewal information is not available yet."
              : "Renewals due in the next 30 days will appear here."
          }
        />
      ) : (
        <div className="divide-y divide-slate-100 px-4 pb-2">
          {items.slice(0, 4).map((item, index) => {
            const date =
              item.expiryDate || expiryDate(item);

            const days = daysRemaining(date);

            return (
              <div
                key={item._id || item.id || index}
                className="flex items-center justify-between gap-2 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Building2 size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-700">
                      {schoolName(item)}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-400">
                      {formatDate(date)}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-semibold ${
                    days === null
                      ? "bg-slate-100 text-slate-500"
                      : days <= 5
                        ? "bg-rose-50 text-rose-500"
                        : days <= 10
                          ? "bg-amber-50 text-amber-600"
                          : "bg-blue-50 text-blue-600"
                  }`}
                >
                  {days === null
                    ? "Upcoming"
                    : days < 0
                      ? `${Math.abs(days)}d overdue`
                      : days === 0
                        ? "Due today"
                        : `${days} days`}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* =====================================================
   SUPPORT TICKETS
===================================================== */

function SupportTickets({
  items,
  loading,
  navigate,
  search,
}) {
  return (
    <section className={PANEL}>
      <PanelHeader
        title="Support Tickets"
        icon={Headset}
        color="#7C3AED"
        background="#F3E8FF"
        onViewAll={() =>
          navigate(`${BASE}/support`)
        }
      />

      {!items?.length ? (
        <EmptyState
          icon={Headset}
          loading={loading}
          title={
            items === null
              ? "Support at a glance"
              : search
                ? "No matching tickets"
                : "You're all caught up"
          }
          description={
            items === null
              ? "Support ticket information isn't available yet."
              : "New support requests will appear here."
          }
        />
      ) : (
        <div className="divide-y divide-slate-100 px-4 pb-2">
          {items.slice(0, 4).map((item, index) => (
            <div
              key={item._id || item.id || index}
              className="flex items-center justify-between gap-2 py-3.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    normalize(item.status) === "open"
                      ? "bg-pink-500"
                      : "bg-amber-400"
                  }`}
                />

                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-700">
                    {item.subject ||
                      item.title ||
                      "Support request"}
                  </p>

                  <p className="mt-1 truncate text-[10px] text-slate-400">
                    {item.ticketNumber ||
                      item.ticketId ||
                      ""}
                    {" "}
                    {formatTime(item.createdAt)}
                  </p>
                </div>
              </div>

              <StatusBadge status={item.status} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* =====================================================
   RECENT PAYMENTS
===================================================== */

function RecentPayments({
  items,
  loading,
  navigate,
  search,
}) {
  return (
    <section className={PANEL}>
      <PanelHeader
        title="Recent Payments"
        icon={CreditCard}
        color="#7C3AED"
        background="#F3E8FF"
        onViewAll={() =>
          navigate(`${BASE}/revenue`)
        }
      />

      {!items?.length ? (
        <EmptyState
          icon={Wallet}
          loading={loading}
          title={
            items === null
              ? "Keep track of payments"
              : search
                ? "No matching payments"
                : "No recent payments"
          }
          description={
            items === null
              ? "Payment information isn't available from the dashboard yet."
              : "Your latest transactions will appear here."
          }
        />
      ) : (
        <div className="divide-y divide-slate-100 px-4 pb-2">
          {items.slice(0, 4).map((item, index) => (
            <div
              key={item._id || item.id || index}
              className="flex items-center justify-between gap-2 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-500">
                  <Building2 size={18} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-700">
                    {schoolName(item)}
                  </p>

                  <p className="mt-1 text-[10px] text-slate-400">
                    {formatTime(
                      item.paymentDate ||
                        item.createdAt
                    )}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="mb-1 text-xs font-bold text-[#172554]">
                  {currency(item.amount)}
                </p>

                <StatusBadge status={item.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* =====================================================
   ADMIN CONTROL PANEL
===================================================== */

function AdminPanel({
  navigate,
  data,
  autoRefresh,
  setAutoRefresh,
  lastUpdated,
}) {
  const actions = [
    {
      title: "Manage schools",
      description: "View and manage school accounts",
      icon: School,
      color: "#2563EB",
      background: "#EFF6FF",
      path: "/schools",
      count: data.totalSchools,
    },
    {
      title: "Subscriptions",
      description: "Manage plans and renewals",
      icon: CreditCard,
      color: "#7C3AED",
      background: "#F5F3FF",
      path: "/subscriptions",
    },
    {
      title: "Contact enquiries",
      description: "Connect with interested schools",
      icon: MessageCircle,
      color: "#D97706",
      background: "#FFFBEB",
      path: "/enquiries",
      count: data.contactEnquiries?.total,
    },
    {
      title: "Website content",
      description: "Keep your website up to date",
      icon: Globe,
      color: "#059669",
      background: "#ECFDF5",
      path: "/cms",
      count: data.websiteContent?.totalPages,
    },
    {
      title: "Support center",
      description: "Help schools resolve issues",
      icon: Headset,
      color: "#DB2777",
      background: "#FDF2F8",
      path: "/support",
    },
    {
      title: "Platform settings",
      description: "Manage your preferences",
      icon: Settings,
      color: "#475569",
      background: "#F1F5F9",
      path: "/settings",
    },
  ];

  return (
    <section className={PANEL}>
      <PanelHeader
        title="Admin Control Panel"
        subtitle="Get to the tools you use most, without the extra clicks"
        icon={ShieldCheck}
      />

      <div className="grid grid-cols-1 gap-3 px-4 pb-4 sm:grid-cols-2 xl:grid-cols-3">
        {actions.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.path}
              onClick={() =>
                navigate(`${BASE}${item.path}`)
              }
              className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-blue-200 hover:bg-blue-50/40"
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                style={{
                  color: item.color,
                  backgroundColor: item.background,
                }}
              >
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-700">
                  {item.title}

                  {isNumber(item.count) && (
                    <span className="ml-2 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] text-blue-600">
                      {number(item.count)}
                    </span>
                  )}
                </p>

                <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </div>

              <ChevronRight
                size={16}
                className="shrink-0 text-slate-300 group-hover:text-blue-600"
              />
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
        <p className="text-[11px] text-slate-400">
          {lastUpdated
            ? `Last updated at ${lastUpdated.toLocaleTimeString(
                "en-IN",
                {
                  hour: "2-digit",
                  minute: "2-digit",
                }
              )}`
            : "Waiting for dashboard data"}
        </p>

        <label className="flex cursor-pointer items-center gap-2.5">
          <span className="text-xs text-slate-500">
            Auto refresh
          </span>

          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(event) =>
              setAutoRefresh(event.target.checked)
            }
            className="peer sr-only"
          />

          <span
            className={`relative h-5 w-9 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-blue-400 ${
              autoRefresh
                ? "bg-blue-600"
                : "bg-slate-300"
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                autoRefresh
                  ? "translate-x-4"
                  : ""
              }`}
            />
          </span>
        </label>
      </div>
    </section>
  );
}

/* =====================================================
   MAIN DASHBOARD
===================================================== */

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [data, setData] = useState(EMPTY_DATA);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [warnings, setWarnings] = useState([]);

  const [search, setSearch] = useState("");

  const [collapsed, setCollapsed] =
    useState(false);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [autoRefresh, setAutoRefresh] =
    useState(false);

  const [lastUpdated, setLastUpdated] =
    useState(null);

  const requestRef = useRef(null);

  /* ===================================================
     FETCH REAL BACKEND DATA
  =================================================== */

  const fetchDashboard = useCallback(async () => {
    if (requestRef.current) return;

    const controller = new AbortController();

    requestRef.current = controller;

    const signal = controller.signal;

    try {
      setLoading(true);
      setError("");
      setWarnings([]);

      const results = await Promise.allSettled([
        apiClient.get(
          "/super-admin/dashboard",
          { signal }
        ),

        apiClient.get(
          "/super-admin/statistics",
          { signal }
        ),

        apiClient.get(
          "/super-admin/schools",
          { signal }
        ),
      ]);

      if (signal.aborted) return;

      const [
        dashboardResult,
        statisticsResult,
        schoolsResult,
      ] = results;

      const isSuccessful = (result) =>
        result.status === "fulfilled" &&
        result.value?.data?.success !== false;

      if (!results.some(isSuccessful)) {
        const failed = results.find(
          (result) =>
            result.status === "rejected"
        );

        throw (
          failed?.reason ||
          new Error("Dashboard data is unavailable")
        );
      }

      const dashboard = isSuccessful(
        dashboardResult
      )
        ? dashboardResult.value.data
        : null;

      const statistics = isSuccessful(
        statisticsResult
      )
        ? statisticsResult.value.data?.data ||
          statisticsResult.value.data
        : null;

      const schoolResponse = isSuccessful(
        schoolsResult
      )
        ? getSchoolRecords(schoolsResult.value)
        : null;

      const requestWarnings = [];

      if (!dashboard) {
        requestWarnings.push(
          "We couldn't refresh your admin profile."
        );
      }

      if (!statistics) {
        requestWarnings.push(
          "Some platform statistics couldn't be updated."
        );
      }

      if (!schoolResponse?.recognized) {
        requestWarnings.push(
          "School information is temporarily unavailable."
        );
      }

      setData((previous) => {
        const schools = schoolResponse?.recognized
          ? schoolResponse.schools
          : previous.schools;

        const totalSchools =
          schoolResponse?.recognized
            ? schoolResponse.total
            : previous.totalSchools;

        const completeList =
          isNumber(totalSchools) &&
          schools.length === Number(totalSchools);

        const statusesKnown =
          completeList &&
          schools.every((school) =>
            Boolean(schoolStatus(school))
          );

        const activeSchools = statusesKnown
          ? schools.filter(
              (school) =>
                schoolStatus(school) === "active"
            ).length
          : null;

        const allExpiryDatesKnown =
          completeList &&
          schools.every(
            (school) =>
              daysRemaining(expiryDate(school)) !==
              null
          );

        const renewals = schools
          .map((school) => ({
            ...school,
            expiryDate: expiryDate(school),
            daysRemaining: daysRemaining(
              expiryDate(school)
            ),
          }))
          .filter(
            (school) =>
              school.daysRemaining !== null &&
              school.daysRemaining >= 0 &&
              school.daysRemaining <= 30
          )
          .sort(
            (a, b) =>
              a.daysRemaining - b.daysRemaining
          );

        const expiredSchools = allExpiryDatesKnown
          ? schools.filter(
              (school) =>
                daysRemaining(expiryDate(school)) <
                0
            ).length
          : null;

        const expiringSoon = allExpiryDatesKnown
          ? renewals.length
          : null;

        const dashboardPayload =
          dashboard?.data || dashboard || {};

        const dashboardStats =
          dashboardPayload.statistics ||
          dashboardPayload.stats ||
          {};

        return {
          ...previous,

          user:
            dashboard?.user ||
            dashboardPayload.user ||
            previous.user,

          users:
            statistics?.users ||
            previous.users,

          schools,

          totalSchools:
            dashboardStats.totalSchools ??
            totalSchools,

          activeSchools:
            dashboardStats.activeSchools ??
            activeSchools,

          expiredSchools:
            dashboardStats.expiredSchools ??
            expiredSchools,

          expiringSoon:
            dashboardStats.expiringSoon ??
            expiringSoon,

          totalRevenue:
            dashboardStats.totalRevenue ??
            statistics?.totalRevenue ??
            previous.totalRevenue,

          revenueTrend:
            dashboardPayload.revenueTrend ??
            statistics?.revenueTrend ??
            previous.revenueTrend,

          upcomingRenewals:
            arrayOrNull(
              dashboardPayload.upcomingRenewals
            ) ??
            (schools.some((school) =>
              Boolean(expiryDate(school))
            ) || allExpiryDatesKnown
              ? renewals
              : previous.upcomingRenewals),

          supportTickets:
            arrayOrNull(
              dashboardPayload.supportTickets
            ) ?? previous.supportTickets,

          recentPayments:
            arrayOrNull(
              dashboardPayload.recentPayments
            ) ?? previous.recentPayments,

          contactEnquiries:
            statistics?.contactEnquiries ||
            previous.contactEnquiries,

          demoRequests:
            statistics?.demoRequests ||
            previous.demoRequests,

          websiteContent:
            statistics?.websiteContent ||
            previous.websiteContent,

          trends:
            dashboardStats.trends ||
            previous.trends,

          history:
            dashboardStats.history ||
            previous.history,

          unreadNotifications:
            dashboardPayload.unreadNotifications ??
            previous.unreadNotifications,

          statusCategoriesExclusive:
            dashboardStats.statusCategoriesExclusive ===
            true,
        };
      });

      setWarnings(requestWarnings);
      setLastUpdated(new Date());
    } catch (err) {
      if (signal.aborted) return;

      console.error(
        "Dashboard API error:",
        err
      );

      const status = err.response?.status;

      if (status === 401) {
        setError(
          "Your session has expired. Please sign in again."
        );
      } else if (status === 403) {
        setError(
          "You don't have permission to view this dashboard."
        );
      } else if (status === 404) {
        setError(
          "We couldn't find the dashboard service. Please check the backend deployment."
        );
      } else if (!err.response) {
        setError(
          "We couldn't connect to the server. Make sure your backend is running."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Something went wrong while loading your dashboard. Please try again."
        );
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;

        if (!signal.aborted) {
          setLoading(false);
        }
      }
    }
  }, []);

  /* Initial API request */

  useEffect(() => {
    fetchDashboard();

    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, [fetchDashboard]);

  /* Optional automatic refresh */

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchDashboard();
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [autoRefresh, fetchDashboard]);

  /* Close mobile navigation with Escape */

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () =>
      document.removeEventListener(
        "keydown",
        handleEscape
      );
  }, []);

  const admin = {
    ...data.user,
    ...user,
  };

  const initialLoading =
    loading && !lastUpdated;

  /* ===================================================
     STATISTICS
  =================================================== */

  const cards = [
    {
      title: "Total Schools",
      value: number(data.totalSchools),
      icon: Building2,
      color: "#2563EB",
      background: "#EAF3FF",
      key: "totalSchools",
      path: "/schools",
    },
    {
      title: "Active Schools",
      value: number(data.activeSchools),
      icon: Users,
      color: "#10B981",
      background: "#E6FBF3",
      key: "activeSchools",
      path: "/schools",
    },
    {
      title: "Expiring Soon",
      value: number(data.expiringSoon),
      icon: Clock,
      color: "#F59E0B",
      background: "#FFF4E5",
      key: "expiringSoon",
      path: "/subscriptions",
    },
    {
      title: "Total Students",
      value: number(data.users?.students),
      icon: GraduationCap,
      color: "#8B5CF6",
      background: "#F2EAFF",
      key: "totalStudents",
      path: "/analytics",
    },
    {
      title: "Total Staff",
      value: number(data.users?.staff),
      icon: UserRound,
      color: "#EC4899",
      background: "#FCE7F3",
      key: "totalStaff",
      path: "/analytics",
    },
    {
      title: "Revenue",
      value: currency(data.totalRevenue),
      icon: Database,
      color: "#10B981",
      background: "#E6FBF3",
      key: "totalRevenue",
      path: "/revenue",
    },
  ];

  /* ===================================================
     SEARCH
  =================================================== */

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filter = (items) => {
      if (!Array.isArray(items)) return null;

      if (!query) return items;

      return items.filter((item) =>
        [
          schoolName(item),
          item.subject,
          item.title,
          item.status,
          item.ticketNumber,
          item.ticketId,
          item.amount,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query)
        )
      );
    };

    const matchingSchools = query
      ? data.schools.filter((school) =>
          [
            schoolName(school),
            school.schoolCode,
            school.code,
            school.city,
            school.address?.city,
            school.email,
          ].some((value) =>
            String(value ?? "")
              .toLowerCase()
              .includes(query)
          )
        )
      : [];

    const matchingPages = query
      ? NAV_ITEMS.filter((item) =>
          item.label.toLowerCase().includes(query)
        )
      : [];

    return {
      renewals: filter(data.upcomingRenewals),
      tickets: filter(data.supportTickets),
      payments: filter(data.recentPayments),
      schools: matchingSchools,
      pages: matchingPages,
    };
  }, [data, search]);

  /* ===================================================
     DASHBOARD LAYOUT
  =================================================== */

  return (
    <div className="min-h-screen bg-[#F0F7FD] font-sans text-slate-800">
      <div className="flex min-h-screen">
        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          unreadNotifications={
            data.unreadNotifications
          }
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            user={admin}
            search={search}
            setSearch={setSearch}
            onMenu={() => setMobileOpen(true)}
            unreadNotifications={
              data.unreadNotifications
            }
          />

          <main className="mx-auto w-full max-w-[1920px] flex-1 space-y-4 p-4 sm:p-5 xl:p-6">
            {/* Welcome section */}

            <section className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
              <div>
                <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-[#14213D] sm:text-[30px]">
                  Dashboard
                </h1>

                <h2 className="mt-1 text-[16px] font-bold tracking-tight text-[#172554]">
                  {greeting()},{" "}
                  {admin?.name?.split(" ")[0] ||
                    "Admin"}{" "}
                  👋
                </h2>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Here's what's happening across your
                  school network today.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`${BASE}/schools/add`)
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(37,99,235,0.20)] transition hover:from-blue-700 hover:to-blue-600 active:scale-[0.98]"
                >
                  <Plus size={16} />
                  Add School
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`${BASE}/enquiries`)
                  }
                  className={SECONDARY_BUTTON}
                >
                  <MessageCircle size={16} />
                  View Enquiries
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`${BASE}/subscriptions`)
                  }
                  className={SECONDARY_BUTTON}
                >
                  <CalendarDays size={16} />
                  View Renewals
                </button>

                <button
                  type="button"
                  onClick={fetchDashboard}
                  disabled={loading}
                  aria-label="Refresh dashboard"
                  title="Refresh dashboard"
                  className={`${SECONDARY_BUTTON} disabled:opacity-50`}
                >
                  <RefreshCw
                    size={15}
                    className={
                      loading ? "animate-spin" : ""
                    }
                  />
                </button>
              </div>
            </section>

            {/* Error message */}

            {error && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    size={20}
                    className="shrink-0 text-rose-500"
                  />

                  <div>
                    <p className="text-xs font-semibold text-rose-700">
                      {error}
                    </p>

                    {lastUpdated && (
                      <p className="mt-1 text-[11px] text-rose-500">
                        Showing your previously loaded
                        information.
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={fetchDashboard}
                  className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-rose-600"
                >
                  Try again
                </button>
              </div>
            )}

            {warnings.length > 0 && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-3.5">
                <AlertCircle
                  size={18}
                  className="shrink-0 text-amber-500"
                />

                <div className="space-y-1">
                  {warnings.map((warning) => (
                    <p
                      key={warning}
                      className="text-xs text-amber-700"
                    >
                      {warning}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Search results */}

            {search.trim() && (
              <section className={`${PANEL} p-4`}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Search results for "{search}"
                  </h3>

                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="flex items-center gap-1 text-xs text-blue-600"
                  >
                    <X size={14} />
                    Clear
                  </button>
                </div>

                {!filtered.schools.length &&
                !filtered.pages.length &&
                !filtered.renewals?.length &&
                !filtered.tickets?.length &&
                !filtered.payments?.length ? (
                  <p className="py-3 text-xs text-slate-400">
                    We couldn't find a match. Try a
                    different school name or keyword.
                  </p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {filtered.pages.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          type="button"
                          key={item.path}
                          onClick={() =>
                            navigate(
                              `${BASE}${item.path}`
                            )
                          }
                          className="flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-left text-xs text-blue-600"
                        >
                          <Icon size={16} />
                          {item.label}
                          <ArrowRight
                            size={13}
                            className="ml-auto"
                          />
                        </button>
                      );
                    })}

                    {filtered.schools
                      .slice(0, 6)
                      .map((school, index) => (
                        <button
                          type="button"
                          key={
                            school._id ||
                            school.id ||
                            index
                          }
                          onClick={() =>
                            navigate(`${BASE}/schools`)
                          }
                          className="flex items-center gap-2 rounded-lg border border-slate-100 p-3 text-left text-xs text-slate-600 hover:bg-blue-50"
                        >
                          <School
                            size={16}
                            className="text-blue-500"
                          />

                          {schoolName(school)}
                        </button>
                      ))}
                  </div>
                )}
              </section>
            )}

            {/* Six statistics cards */}

            <section className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 md:grid-cols-3 min-[1440px]:grid-cols-6">
              {cards.map((card) => (
                <StatCard
                  key={card.key}
                  {...card}
                  trend={data.trends?.[card.key]}
                  history={data.history?.[card.key]}
                  loading={initialLoading}
                  onClick={() =>
                    navigate(`${BASE}${card.path}`)
                  }
                />
              ))}
            </section>

            {/* Revenue and school status */}

            <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
              <RevenueChart
                revenueTrend={data.revenueTrend}
                loading={initialLoading}
                navigate={navigate}
              />

              <SchoolStatusChart
                data={data}
                loading={initialLoading}
              />
            </section>

            {/* Recent activity */}

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <UpcomingRenewals
                items={filtered.renewals}
                loading={initialLoading}
                navigate={navigate}
                search={search}
              />

              <SupportTickets
                items={filtered.tickets}
                loading={initialLoading}
                navigate={navigate}
                search={search}
              />

              <RecentPayments
                items={filtered.payments}
                loading={initialLoading}
                navigate={navigate}
                search={search}
              />
            </section>

            {/* Admin management panel */}

            <AdminPanel
              navigate={navigate}
              data={data}
              autoRefresh={autoRefresh}
              setAutoRefresh={setAutoRefresh}
              lastUpdated={lastUpdated}
            />

            {/* Footer */}

            <footer className="flex flex-wrap items-center justify-between gap-3 py-3">
              <p className="text-[11px] text-slate-400">
                © {new Date().getFullYear()}{" "}
                EduSchoolHub. All rights reserved.
              </p>

              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                {loading ? (
                  <>
                    <RefreshCw
                      size={13}
                      className="animate-spin"
                    />
                    Updating dashboard
                  </>
                ) : error ? (
                  <>
                    <AlertCircle
                      size={13}
                      className="text-rose-500"
                    />
                    Connection unavailable
                  </>
                ) : warnings.length ? (
                  <>
                    <AlertCircle
                      size={13}
                      className="text-amber-500"
                    />
                    Some data unavailable
                  </>
                ) : lastUpdated ? (
                  <>
                    <CheckCircle2
                      size={13}
                      className="text-emerald-500"
                    />
                    Dashboard up to date
                  </>
                ) : (
                  "Waiting for data"
                )}
              </div>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
