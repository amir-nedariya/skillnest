# E-Learning Management Portal

A comprehensive e-learning platform with role-based access for administrators and students, featuring video lectures, quizzes, and progress tracking.

## Demo Credentials

### Admin Account
- **Email:** admin@example.com
- **Password:** any password

### Student Account
- **Email:** student@example.com
- **Password:** any password

**Note:** Any email containing "admin" will be logged in as an admin. All other emails will be logged in as students.

## Features

### Admin Features
- **Dashboard:** View platform analytics and statistics
- **Course Management:** Create, edit, and delete courses
- **Video Management:** Upload and manage video lectures for courses
- **Student Management:** View and manage enrolled students
- **Teacher Management:** Manage instructors
- **Quiz Management:** Create and manage quizzes
- **Analytics:** Track enrollment trends and course performance
- **Settings:** Configure platform settings

### Student Features
- **Dashboard:** View enrolled courses and learning progress
- **Course Catalog:** Browse and search available courses
- **Course Details:** View course information, lectures, and quizzes
- **Video Player:** Stream course lectures with:
  - Play/Pause controls
  - Volume control
  - Playback speed adjustment (0.5x to 2x)
  - Seek/Skip forward & backward (10 seconds)
  - Fullscreen mode
  - Progress tracking
  - Auto-advance to next lecture
- **Quiz System:** Take quizzes with:
  - Multiple-choice questions
  - Instant grading
  - Answer review
  - Retake option
- **Progress Tracking:** Monitor course completion and performance

## Technology Stack

- **Frontend:** React 18 with TypeScript
- **Routing:** React Router v7 (Data Mode)
- **Styling:** Tailwind CSS v4
- **UI Components:** Radix UI
- **Charts:** Recharts
- **Icons:** Lucide React
- **HTTP Client:** Axios
- **State Management:** React Context API
- **Mock Data:** In-memory data storage for demo purposes

## Authentication Flow

1. User opens website → Login/Register page
2. Enter credentials → JWT token stored in localStorage
3. Role check (Admin/Student)
4. Redirect to respective dashboard
5. Protected routes verify authentication and role

## Video Player Features

The custom video player includes:
- **Progress Tracking:** Automatically saves watch progress every 10 seconds
- **Completion Detection:** Marks lecture as complete when 80% watched
- **Auto-Play:** Automatically plays next lecture on completion
- **Playlist:** View and navigate all course lectures
- **Custom Controls:** Professional video controls with full keyboard support

## Course Enrollment Flow

1. Student logs in → Browse courses
2. Select course → View course details
3. Click "Enroll Now"
4. Access video lectures and quizzes
5. Track progress through completion

## Quiz System

- **Question Types:** Multiple choice
- **Navigation:** Jump to any question
- **Progress Indicator:** Visual progress bar
- **Scoring:** Automatic grading (passing score: 70%)
- **Review:** View correct/incorrect answers after submission
- **Retake:** Option to retake failed quizzes

## Mock API

The application uses a mock API service that simulates backend calls with:
- Realistic response times
- Data persistence during session
- JWT token validation
- Error handling

## Future Enhancements

- Real backend integration with database
- User profile management
- Certificate generation
- Discussion forums
- Live classes
- Assignment submissions
- Payment integration
- Mobile app
