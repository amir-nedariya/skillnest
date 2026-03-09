import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Video,
  ClipboardList,
  User,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { useAuth } from "../context/AuthContext";

const StudentLayout = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navItems = [
    { path: "/student", label: "Dashboard", icon: LayoutDashboard, end: true },
    { path: "/student/courses", label: "All Courses", icon: BookOpen },
    { path: "/student/my-courses", label: "My Courses", icon: Video },
    { path: "/student/progress", label: "Progress", icon: ClipboardList },
    { path: "/student/profile", label: "Profile", icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        title="E-Learning Portal"
        subtitle="Student Panel"
        navItems={navItems}
        isOpen={isOpen}
        setIsOpen={setIsOpen}
      />

      <div className="flex-1 min-w-0">
        <Topbar
          user={user}
          onMenuClick={() => setIsOpen(true)}
          onLogout={handleLogout}
          panelName="Student Dashboard"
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

export default StudentLayout;