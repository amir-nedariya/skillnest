import { Routes, Route, Navigate } from "react-router-dom";
import InstructorLayout from "../layouts/InstructorLayout";
import InstructorDashboard from "../pages/instructor/InstructorDashboard";
import CreateCourse from "../pages/instructor/CreateCourse";
import MyCourses from "../pages/instructor/MyCourses";
import AddLesson from "../pages/instructor/AddLesson";

const InstructorRoutes = () => {
  return (
    <Routes>
      <Route element={<InstructorLayout />}>
        <Route index element={<InstructorDashboard />} />
        <Route path="courses" element={<MyCourses />} />
        <Route path="create-course" element={<CreateCourse />} />
        <Route path="add-lesson" element={<AddLesson />} />
      </Route>

      <Route path="*" element={<Navigate to="/instructor" replace />} />
    </Routes>
  );
};

export default InstructorRoutes;
