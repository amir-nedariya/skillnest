import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Video,
  Users,
  GraduationCap,
  ClipboardList,
  BarChart3,
  Settings,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { useAuth } from "../context/AuthContext";

const AdminLayout = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navItems = [
    { path: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { path: "/admin/courses", label: "Manage Courses", icon: BookOpen },
    { path: "/admin/videos", label: "Manage Videos", icon: Video },
    { path: "/admin/quizzes", label: "Manage Quizzes", icon: ClipboardList },
    { path: "/admin/students", label: "Manage Students", icon: Users },
    { path: "/admin/teachers", label: "Manage Teachers", icon: GraduationCap },
    { path: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { path: "/admin/settings", label: "Settings", icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        title="E-Learning Portal"
        subtitle="Admin Panel"
        navItems={navItems}
        isOpen={isOpen}
        setIsOpen={setIsOpen}
      />

      <div className="flex-1 min-w-0">
        <Topbar
          user={user}
          onMenuClick={() => setIsOpen(true)}
          onLogout={handleLogout}
          panelName="Admin Dashboard"
        />

        <main className="p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;