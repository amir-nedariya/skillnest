import React, { useMemo, useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  BookOpen,
  Video,
  Users,
  GraduationCap,
  ClipboardList,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

const cls = (...classes) => classes.filter(Boolean).join(" ");

export const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = useMemo(
    () => [
      {
        label: "Dashboard",
        path: "/admin",
        icon: LayoutDashboard,
        end: true,
        desc: "Overview & KPIs",
      },
      {
        label: "Manage Courses",
        path: "/admin/courses",
        icon: BookOpen,
        desc: "Create & update courses",
      },
      {
        label: "Video Lectures",
        path: "/admin/videos",
        icon: Video,
        desc: "Upload & organize videos",
      },
      {
        label: "Teachers",
        path: "/admin/teachers",
        icon: GraduationCap,
        desc: "Manage instructors",
      },
      {
        label: "Students",
        path: "/admin/students",
        icon: Users,
        desc: "Manage learners",
      },
      {
        label: "Quizzes",
        path: "/admin/quizzes",
        icon: ClipboardList,
        desc: "Assessments & questions",
      },
      {
        label: "Analytics",
        path: "/admin/analytics",
        icon: BarChart3,
        desc: "Reports & performance",
      },
      {
        label: "Settings",
        path: "/admin/settings",
        icon: Settings,
        desc: "Platform configuration",
      },
    ],
    []
  );

  const isActive = (path, end = false) => {
    if (end) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  const pageTitle = useMemo(() => {
    const current = navItems.find((item) => isActive(item.path, item.end));
    return current?.label || "Admin Panel";
  }, [location.pathname, navItems]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={cls(
            "fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-200 bg-white/95 backdrop-blur-xl shadow-xl transition-transform duration-300 lg:static lg:z-auto lg:translate-x-0 lg:shadow-none",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {/* Brand */}
          <div className="flex h-[72px] items-center justify-between border-b border-slate-200 px-5">
            <Link
              to="/admin"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </div>

              <div>
                <h1 className="text-sm font-semibold tracking-wide text-slate-900">
                  E-Learning Portal
                </h1>
                <p className="text-xs text-slate-500">Admin Control Panel</p>
              </div>
            </Link>

            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* User card */}
          <div className="border-b border-slate-200 px-4 py-4">
            <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-sm font-semibold text-white">
                  {user?.name?.slice(0, 1)?.toUpperCase() || "A"}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {user?.name || "Admin"}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {user?.email || "admin@example.com"}
                  </p>
                </div>
              </div>

              <div className="mt-3 inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-medium text-blue-700">
                Supervised access: {user?.role || "admin"}
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="h-[calc(100vh-72px-112px-96px)] overflow-y-auto px-3 py-4">
            <div className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Main Navigation
            </div>

            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path, item.end);

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={cls(
                      "group flex items-center gap-3 rounded-2xl border px-3 py-3 transition-all",
                      active
                        ? "border-blue-200 bg-blue-50 text-blue-700 shadow-sm"
                        : "border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    <div
                      className={cls(
                        "flex h-10 w-10 items-center justify-center rounded-xl transition",
                        active
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {item.label}
                      </p>
                      <p
                        className={cls(
                          "truncate text-xs",
                          active ? "text-blue-600/80" : "text-slate-500"
                        )}
                      >
                        {item.desc}
                      </p>
                    </div>

                    <ChevronRight
                      className={cls(
                        "h-4 w-4 transition",
                        active
                          ? "translate-x-0 text-blue-600"
                          : "text-slate-400 group-hover:translate-x-0.5"
                      )}
                    />
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Footer action */}
          <div className="border-t border-slate-200 p-4">
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Topbar */}
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-xl">
            <div className="flex h-[72px] items-center justify-between px-4 md:px-6">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 shadow-sm transition hover:bg-slate-50 lg:hidden"
                >
                  <Menu className="h-5 w-5" />
                </button>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {pageTitle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage your platform efficiently
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden rounded-2xl border border-slate-200 bg-white px-4 py-2.5 sm:block">
                  <p className="text-sm font-medium text-slate-800">
                    {user?.name || "Admin"}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {user?.email || "admin@example.com"}
                  </p>
                </div>

                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          </header>

          {/* Page body */}
          <main className="flex-1 p-4 md:p-6">
            <div className="mx-auto max-w-7xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;