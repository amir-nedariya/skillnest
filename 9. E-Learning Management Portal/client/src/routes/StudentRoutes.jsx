import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";
import StudentLayout from "../layouts/StudentLayout";

import StudentDashboard from "../pages/student/StudentDashboard";
import MyCourses from "../pages/student/MyCourses";
import Certificates from "../pages/student/Certificates";
import Profile from "../pages/student/Profile";
import AllCourses from "../pages/student/AllCourses"; // 👈

const StudentRoutes = () => {
  return (
    <ProtectedRoute role="student">
      <Routes>
        <Route element={<StudentLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="all-courses" element={<AllCourses />} /> {/* 👈 */}
          <Route path="courses" element={<MyCourses />} />
          <Route path="certificates" element={<Certificates />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </ProtectedRoute>
  );
};

export default StudentRoutes;
