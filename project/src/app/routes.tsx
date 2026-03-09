import { createBrowserRouter, Navigate } from 'react-router';
import { AuthPage } from './pages/AuthPage';
import { ProtectedRoute } from './components/ProtectedRoute';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminHome } from './pages/admin/AdminHome';
import { ManageCourses } from './pages/admin/ManageCourses';
import { ManageVideos } from './pages/admin/ManageVideos';
import { ManageTeachers } from './pages/admin/ManageTeachers';
import { ManageStudents } from './pages/admin/ManageStudents';
import { ManageQuizzes } from './pages/admin/ManageQuizzes';
import { Analytics } from './pages/admin/Analytics';
import { Settings } from './pages/admin/Settings';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentHome } from './pages/student/StudentHome';
import { CourseList } from './pages/student/CourseList';
import { CourseDetails } from './pages/student/CourseDetails';
import { VideoPlayer } from './pages/student/VideoPlayer';
import { QuizPage } from './pages/student/QuizPage';
import { MyProgress } from './pages/student/MyProgress';
import { MyCourses } from './pages/student/MyCourses';
import { Profile } from './pages/student/Profile';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />
  },
  {
    path: '/login',
    element: <AuthPage />
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <AdminHome />
      },
      {
        path: 'courses',
        element: <ManageCourses />
      },
      {
        path: 'videos',
        element: <ManageVideos />
      },
      {
        path: 'teachers',
        element: <ManageTeachers />
      },
      {
        path: 'students',
        element: <ManageStudents />
      },
      {
        path: 'quizzes',
        element: <ManageQuizzes />
      },
      {
        path: 'analytics',
        element: <Analytics />
      },
      {
        path: 'settings',
        element: <Settings />
      }
    ]
  },
  {
    path: '/student',
    element: (
      <ProtectedRoute allowedRoles={['student']}>
        <StudentDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <StudentHome />
      },
      {
        path: 'courses',
        element: <CourseList />
      },
      {
        path: 'courses/:courseId',
        element: <CourseDetails />
      },
      {
        path: 'courses/:courseId/video/:videoId',
        element: <VideoPlayer />
      },
      {
        path: 'courses/:courseId/quiz/:quizId',
        element: <QuizPage />
      },
      {
        path: 'my-courses',
        element: <MyCourses />
      },
      {
        path: 'progress',
        element: <MyProgress />
      },
      {
        path: 'profile',
        element: <Profile />
      }
    ]
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />
  }
]);