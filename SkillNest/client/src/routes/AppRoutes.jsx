import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import AdminLayout from "../layouts/AdminLayout";
import StudentLayout from "../layouts/StudentLayout";

import { AdminHome } from "../pages/admin/AdminHome";
import { ManageCourses } from "../pages/admin/ManageCourses";
import { ManageVideos } from "../pages/admin/ManageVideos";
import { ManageQuizzes } from "../pages/admin/ManageQuizzes";
import { ManageStudents } from "../pages/admin/ManageStudents";
import { ManageTeachers } from "../pages/admin/ManageTeachers";
import { Analytics } from "../pages/admin/Analytics";
import { Settings } from "../pages/admin/Settings";

import { StudentHome } from "../pages/student/StudentHome";
import { CourseList } from "../pages/student/CourseList";
import { CourseDetails } from "../pages/student/CourseDetails";
import { MyCourses } from "../pages/student/MyCourses";
import { MyProgress } from "../pages/student/MyProgress";
import { Profile } from "../pages/student/Profile";
import { VideoPlayer } from "../pages/student/VideoPlayer";
import { QuizPage } from "../pages/student/QuizPage";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ADMIN */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <RoleRoute allow={["admin"]}>
              <AdminLayout />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminHome/>} />
        <Route path="courses" element={<ManageCourses />} />
        <Route path="videos" element={<ManageVideos />} />
        <Route path="quizzes" element={<ManageQuizzes />} />
        <Route path="students" element={<ManageStudents />} />
        <Route path="teachers" element={<ManageTeachers />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* STUDENT */}
      <Route
        path="/student"
        element={
          <ProtectedRoute>
            <RoleRoute allow={["student"]}>
              <StudentLayout />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentHome/>} />
        <Route path="courses" element={<CourseList/>} />
        <Route path="courses/:courseId" element={<CourseDetails />} />
        <Route path="my-courses" element={<MyCourses />} />
        <Route path="progress" element={<MyProgress />} />
        <Route path="profile" element={<Profile />} />
        <Route path="courses/:courseId/video/:videoId" element={<VideoPlayer />} />
        <Route path="courses/:courseId/quiz/:quizId" element={<QuizPage />} />
      </Route>

      <Route path="*" element={<div className="p-6">404 Not Found</div>} />
    </Routes>
  );
};

export default AppRoutes;