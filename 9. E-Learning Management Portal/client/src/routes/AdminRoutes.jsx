import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";
import AdminLayout from "../layouts/AdminLayout";

import AdminDashboard from "../pages/admin/AdminDashboard";
import Users from "../pages/admin/Users";
import Courses from "../pages/admin/Courses";
import Approvals from "../pages/admin/Approvals";

const AdminRoutes = () => {
  return (
    <Routes>
      {/* 🔒 Protected Admin Wrapper */}
      <Route
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        {/* ✅ /admin */}
        <Route index element={<AdminDashboard />} />

        {/* ✅ /admin/users */}
        <Route path="users" element={<Users />} />

        {/* ✅ /admin/courses */}
        <Route path="courses" element={<Courses />} />

        {/* ✅ /admin/approvals */}
        <Route path="approvals" element={<Approvals />} />
      </Route>
    </Routes>
  );
};

export default AdminRoutes;
