# E-Learning Portal - Testing Guide

## 🧪 Complete Testing Checklist

### Login & Authentication ✅

**Test Admin Login:**
1. Go to `/login`
2. Enter: `admin@example.com` / `admin123`
3. Click "Login as Admin"
4. ✅ Should redirect to `/admin` dashboard

**Test Student Login:**
1. Go to `/login`
2. Enter: `student@example.com` / `student123`  
3. Click "Login as Student"
4. ✅ Should redirect to `/student` dashboard

**Test Protected Routes:**
- Try accessing `/admin` without login → ✅ Redirects to login
- Try accessing `/student` without login → ✅ Redirects to login

---

## 👨‍💼 Admin Panel Testing

### 1. Admin Dashboard (`/admin`)
- [ ] View statistics cards (Students, Courses, Revenue, Completion)
- [ ] See enrollment trend chart
- [ ] Check recent activities section
- [ ] Quick action buttons work

### 2. Manage Courses (`/admin/courses`)
- [ ] Click "Add Course" button
- [ ] Fill in course details:
  - Title: "Test Course"
  - Description: "Test Description"
  - Instructor: "Test Instructor"
  - Duration: "4 weeks"
  - Level: "Beginner"
- [ ] Submit form → ✅ Toast notification appears
- [ ] New course appears in list
- [ ] Edit a course
- [ ] Delete a course

### 3. Manage Videos (`/admin/videos`)
- [ ] Select a course from dropdown
- [ ] Click "Upload Video"
- [ ] Fill in video details:
  - Title: "Test Lecture"
  - Duration: "15:00"
  - URL: (auto-filled with demo video)
- [ ] Submit → ✅ Video added to list
- [ ] Delete a video

### 4. Manage Students (`/admin/students`)
- [ ] View student list
- [ ] Search for a student
- [ ] Click "Add Student"
- [ ] Fill in student details
- [ ] Submit → ✅ Student added
- [ ] Delete a student
- [ ] View student details

### 5. Manage Teachers (`/admin/teachers`)
- [ ] View teacher list  
- [ ] Search for a teacher
- [ ] Click "Add Teacher"
- [ ] Fill in teacher details
- [ ] Submit → ✅ Teacher added
- [ ] Delete a teacher

### 6. Manage Quizzes (`/admin/quizzes`)
- [ ] Select a course
- [ ] Click "Create Quiz"
- [ ] Fill in quiz title
- [ ] Add questions:
  - Enter question text
  - Enter 4 options
  - Select correct answer (radio button)
- [ ] Click "Add Question" for more questions
- [ ] Submit → ✅ Quiz created
- [ ] View quiz questions
- [ ] Delete a quiz

### 7. Analytics (`/admin/analytics`)
- [ ] View enrollment trend line chart
- [ ] View course distribution pie chart
- [ ] View student performance bar chart
- [ ] Check all statistics cards
- [ ] View top performing courses

### 8. Settings (`/admin/settings`)
- [ ] **General Tab:**
  - [ ] Update platform name
  - [ ] Update email settings
  - [ ] Save changes → ✅ Toast appears
- [ ] **Notifications Tab:**
  - [ ] Toggle notification switches
  - [ ] Save preferences → ✅ Toast appears
- [ ] **Security Tab:**
  - [ ] Toggle 2FA
  - [ ] Update session timeout
  - [ ] Save → ✅ Toast appears
- [ ] **Backup Tab:**
  - [ ] View recent backups
  - [ ] Check backup frequency options

---

## 👨‍🎓 Student Portal Testing

### 1. Student Dashboard (`/student`)
- [ ] View statistics (Enrolled, In Progress, Completed, Study Hours)
- [ ] Check overall progress bar
- [ ] View recent activity
- [ ] Click on "Continue Learning" course cards

### 2. Browse Courses (`/student/courses`)
- [ ] View all courses
- [ ] Search for a course
- [ ] Filter by level (Beginner/Intermediate/Advanced)
- [ ] Click "View Course" on any course

### 3. Course Details (`/student/courses/1`)
- [ ] View course information
- [ ] Click "Enroll Now"
- [ ] ✅ Enrollment confirmation appears
- [ ] Click "Start Learning"
- [ ] View video lectures tab
- [ ] View quizzes tab
- [ ] Click on a lecture to watch

### 4. Video Player (`/student/courses/1/video/v1`) ⭐ IMPORTANT!
**Test Video Playback:**
- [ ] ✅ Video loads and displays
- [ ] ✅ Click Play → Video starts playing
- [ ] ✅ Click Pause → Video pauses
- [ ] ✅ Drag seek bar → Video jumps to position
- [ ] ✅ Click volume → Mute/Unmute works
- [ ] ✅ Drag volume slider → Volume changes
- [ ] ✅ Click speed button → Changes 0.5x/0.75x/1x/1.25x/1.5x/2x
- [ ] ✅ Click skip forward → Jumps +10 seconds
- [ ] ✅ Click skip backward → Jumps -10 seconds
- [ ] ✅ Click fullscreen → Goes fullscreen
- [ ] ✅ Hover over video → Controls appear
- [ ] ✅ Move mouse away → Controls fade

**Test Progress Tracking:**
- [ ] Watch video for 30 seconds
- [ ] ✅ Progress bar below video updates
- [ ] ✅ Percentage shows current progress
- [ ] ✅ Playlist shows progress for current video
- [ ] Navigate to different video
- [ ] Return to first video
- [ ] ✅ Video resumes from last position

**Test Playlist:**
- [ ] View all lectures in sidebar
- [ ] ✅ Current lecture is highlighted (blue)
- [ ] ✅ Progress bars show for each video
- [ ] ✅ Completed videos show green checkmark
- [ ] Click on different lecture
- [ ] ✅ Video changes immediately

### 5. My Courses (`/student/my-courses`)
- [ ] View "All" tab → See all enrolled courses
- [ ] View "In Progress" tab → See courses with 0% < progress < 100%
- [ ] View "Completed" tab → See courses with 100% progress
- [ ] View "Not Started" tab → See courses with 0% progress
- [ ] Click "Continue" on a course → Goes to video player
- [ ] Click "Details" → Goes to course details

### 6. My Progress (`/student/progress`) ⭐ IMPORTANT!
**Test Progress Visualization:**
- [ ] View overall statistics cards
- [ ] ✅ See "Overall Learning Progress" with percentage
- [ ] ✅ See progress bar
- [ ] View enrolled courses section
- [ ] ✅ Each course shows overall progress bar
- [ ] ✅ Each course shows individual lecture progress
- [ ] ✅ Visual indicators for completed/in-progress/not-started
- [ ] Click "Continue Learning" → Goes to next incomplete video
- [ ] Click "View Details" → Goes to course page

### 7. Quiz (`/student/courses/1/quiz/q1`)
- [ ] View quiz questions
- [ ] Select answers
- [ ] Submit quiz
- [ ] ✅ See score
- [ ] ✅ Toast notification appears

### 8. Profile (`/student/profile`)
- [ ] **Personal Info Tab:**
  - [ ] View current information
  - [ ] Edit name, email, phone
  - [ ] Update bio
  - [ ] Save → ✅ Toast appears
- [ ] **Security Tab:**
  - [ ] Enter current password
  - [ ] Enter new password (8+ chars)
  - [ ] Confirm password
  - [ ] Save → ✅ Toast appears
  - [ ] Test validation (mismatched passwords)
- [ ] **Achievements Tab:**
  - [ ] View earned badges
  - [ ] See achievement dates

---

## 🎥 Critical Video Tests

### Must Verify:
1. **Video Loads**: Go to `/student/courses/1/video/v1`
   - ✅ Video player appears
   - ✅ Thumbnail/poster shows initially
   - ✅ Click play → Video actually plays (not stuck)

2. **Different Videos Work**: 
   - Test v1, v2, v3, v4 (Course 1)
   - Test v5, v6, v7 (Course 2)
   - ✅ All videos load and play

3. **Progress Persists**:
   - Watch video to 50%
   - Navigate away
   - Come back
   - ✅ Video should resume at 50%

4. **Progress Shows Everywhere**:
   - [ ] Video player: Progress bar below video
   - [ ] Course Details: Progress on each lecture
   - [ ] My Courses: Progress on course cards
   - [ ] My Progress: Detailed progress breakdown
   - [ ] Dashboard: Overall progress

---

## 🐛 Common Issues & Solutions

### Issue: Video won't play
**Solution**: Check browser console for errors. Videos are from Google CDN and should work.

### Issue: Progress not saving
**Solution**: Progress saves every 10 seconds. Wait a few seconds and check.

### Issue: Can't see progress bars
**Solution**: Make sure you're logged in as student and have "enrolled" in courses.

### Issue: Routes not working
**Solution**: Check you're using correct role (admin vs student URLs).

---

## ✅ Final Checklist

Before considering testing complete, verify:

- [ ] ✅ All admin pages load without errors
- [ ] ✅ All student pages load without errors  
- [ ] ✅ Videos actually play (most important!)
- [ ] ✅ Progress bars are visible and update
- [ ] ✅ Can create courses, videos, quizzes
- [ ] ✅ Can enroll and watch courses
- [ ] ✅ Charts render in Analytics
- [ ] ✅ Toast notifications appear on actions
- [ ] ✅ Forms validate properly
- [ ] ✅ Search and filters work
- [ ] ✅ Navigation works smoothly
- [ ] ✅ Logout works

---

## 📊 Test Results Template

```
TESTING COMPLETED: [DATE]

✅ Admin Features: [PASS/FAIL]
   - Dashboard: ✅
   - Courses: ✅
   - Videos: ✅
   - Students: ✅
   - Teachers: ✅
   - Quizzes: ✅
   - Analytics: ✅
   - Settings: ✅

✅ Student Features: [PASS/FAIL]
   - Dashboard: ✅
   - Browse Courses: ✅
   - Course Details: ✅
   - Video Player: ✅ (VIDEOS PLAY!)
   - My Courses: ✅
   - My Progress: ✅ (PROGRESS VISIBLE!)
   - Quiz: ✅
   - Profile: ✅

✅ Video Playback: [PASS/FAIL]
   - Videos load: ✅
   - Controls work: ✅
   - Progress saves: ✅
   - Resume works: ✅

✅ Progress Tracking: [PASS/FAIL]
   - Real-time updates: ✅
   - Visible in all pages: ✅
   - Accurate calculation: ✅

OVERALL STATUS: ✅ FULLY FUNCTIONAL
```

---

**🎉 Happy Testing! All features should work perfectly.**
