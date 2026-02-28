import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";

function linkClassName(active: boolean): string {
  return active
    ? "flex items-center gap-3 rounded-xl bg-[#eaf1ff] px-4 py-3 font-medium text-[#1f6cf0]"
    : "flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-slate-600 transition hover:bg-slate-100";
}

export default function DashboardLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const pageTitle = useMemo(() => {
    if (location.pathname.includes("/dashboard/booking-link")) return "Booking link";
    if (location.pathname.includes("/dashboard/saved-slots")) return "Saved slots";
    return "Availability";
  }, [location.pathname]);

  const userInitial = (user?.name?.trim().charAt(0) || "U").toUpperCase();

  const IconClock = (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
  const IconLink = (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10.5 13.5l3-3" />
      <path d="M7 17a4 4 0 010-5.7l2.1-2.1a4 4 0 015.7 0" />
      <path d="M17 7a4 4 0 010 5.7l-2.1 2.1a4 4 0 01-5.7 0" />
    </svg>
  );
  const IconCalendar = (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out.");
    } catch {
      toast.error("Logout failed.");
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-[#f7f9fc] text-slate-900">
      <div
        className={`grid h-full grid-cols-1 transition-all duration-300 ${
          sidebarCollapsed ? "lg:grid-cols-[84px_1fr]" : "lg:grid-cols-[300px_1fr]"
        }`}
      >
        <aside className="h-screen overflow-hidden border-r border-slate-200 bg-white">
          <div className={`flex items-center justify-between ${sidebarCollapsed ? "px-4 py-6" : "px-6 py-6"}`}>
            {sidebarCollapsed ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#006BFF] text-lg font-bold text-[#006BFF]">
                C
              </div>
            ) : (
              <p className="text-3xl font-semibold leading-none tracking-tight text-[#006BFF]">
                Calendly{" "}
                <span className="align-middle text-sm font-semibold uppercase tracking-[0.18em] text-[#4f87ee]">
                  Lite
                </span>
              </p>
            )}
            <button
              className="rounded-md p-2 text-slate-600 hover:bg-slate-100"
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              aria-label="Toggle sidebar"
            >
              {sidebarCollapsed ? "»" : "«"}
            </button>
          </div>

          {!sidebarCollapsed ? (
            <>
              <div className="px-3">
                <button
                  type="button"
                  className="w-full rounded-full border border-[#2b70f7] px-4 py-3 text-base font-medium text-[#2b70f7] hover:bg-[#f1f6ff]"
                >
                  + Create
                </button>
              </div>
              <nav className="mt-6 space-y-1 px-2 text-base">
                <NavLink to="/dashboard/availability" className={({ isActive }) => linkClassName(isActive)}>
                  {IconClock}
                  <span>Availability</span>
                </NavLink>
                <NavLink to="/dashboard/booking-link" className={({ isActive }) => linkClassName(isActive)}>
                  {IconLink}
                  <span>Booking link</span>
                </NavLink>
                <NavLink to="/dashboard/saved-slots" className={({ isActive }) => linkClassName(isActive)}>
                  {IconCalendar}
                  <span>Saved slots</span>
                </NavLink>
              </nav>
            </>
          ) : (
            <nav className="mt-3 space-y-2 px-3 text-xs">
              <NavLink
                to="/dashboard/availability"
                className={({ isActive }) =>
                  `mx-auto grid h-11 w-11 place-items-center rounded-lg ${
                    isActive ? "bg-[#eaf1ff] text-[#1f6cf0]" : "text-slate-600 hover:bg-slate-100"
                  }`
                }
                title="Availability"
              >
                {IconClock}
              </NavLink>
              <NavLink
                to="/dashboard/booking-link"
                className={({ isActive }) =>
                  `mx-auto grid h-11 w-11 place-items-center rounded-lg ${
                    isActive ? "bg-[#eaf1ff] text-[#1f6cf0]" : "text-slate-600 hover:bg-slate-100"
                  }`
                }
                title="Booking link"
              >
                {IconLink}
              </NavLink>
              <NavLink
                to="/dashboard/saved-slots"
                className={({ isActive }) =>
                  `mx-auto grid h-11 w-11 place-items-center rounded-lg ${
                    isActive ? "bg-[#eaf1ff] text-[#1f6cf0]" : "text-slate-600 hover:bg-slate-100"
                  }`
                }
                title="Saved slots"
              >
                {IconCalendar}
              </NavLink>
            </nav>
          )}
        </aside>

        <main className="h-screen overflow-y-auto px-4 py-6 lg:px-10 lg:py-8">
          <header className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-semibold leading-tight lg:text-4xl">{pageTitle}</h1>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className={`group flex items-center gap-2 rounded-full border border-[#d7e4ff] bg-white px-1.5 py-1 pr-2 shadow-sm transition hover:shadow ${
                  menuOpen ? "ring-2 ring-[#bfd6ff]" : ""
                }`}
                aria-label="User menu"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#1f6cf0] to-[#4f87ee] text-sm font-bold text-white shadow-sm">
                  {userInitial}
                </span>
                <span
                  className={`text-xs font-bold text-slate-500 transition ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </button>
              {menuOpen ? (
                <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                  <div className="border-b border-slate-100 bg-[#f8fbff] px-3 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Account</p>
                    <p className="mt-1 truncate text-sm font-semibold text-slate-800">{user?.name}</p>
                    <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      setMenuOpen(false);
                      await handleLogout();
                    }}
                    className="w-full px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Sign out
                  </button>
                </div>
              ) : null}
            </div>
          </header>

          <div className="mt-6 flex gap-8 border-b border-slate-200 text-xl">
            <span className="border-b-4 border-[#2b70f7] px-1 pb-4 font-medium text-[#2b70f7]">
              {pageTitle}
            </span>
          </div>

          <Outlet />
        </main>
      </div>
    </div>
  );
}
