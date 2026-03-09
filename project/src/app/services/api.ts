import axios from 'axios';

// Mock API base URL
const API_BASE_URL = 'https://api.elearning-portal.com';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Mock data storage
const mockData = {
  courses: [
    {
      id: '1',
      title: 'Web Development Fundamentals',
      description: 'Learn the basics of HTML, CSS, and JavaScript',
      instructor: 'John Doe',
      duration: '8 weeks',
      level: 'Beginner',
      thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
      enrolledStudents: 245,
      rating: 4.8,
      lectures: 32,
      category: 'Web Development'
    },
    {
      id: '2',
      title: 'React Masterclass',
      description: 'Master React from basics to advanced concepts',
      instructor: 'Jane Smith',
      duration: '10 weeks',
      level: 'Intermediate',
      thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
      enrolledStudents: 189,
      rating: 4.9,
      lectures: 45,
      category: 'Web Development'
    },
    {
      id: '3',
      title: 'Python for Data Science',
      description: 'Learn Python and data analysis with real-world projects',
      instructor: 'Mike Johnson',
      duration: '12 weeks',
      level: 'Intermediate',
      thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800',
      enrolledStudents: 312,
      rating: 4.7,
      lectures: 38,
      category: 'Data Science'
    },
    {
      id: '4',
      title: 'UI/UX Design Principles',
      description: 'Master user interface and user experience design',
      instructor: 'Sarah Williams',
      duration: '6 weeks',
      level: 'Beginner',
      thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800',
      enrolledStudents: 198,
      rating: 4.6,
      lectures: 24,
      category: 'Design'
    }
  ],
  videoLectures: {
    '1': [
      { id: 'v1', title: 'Introduction to Web Development', duration: '15:30', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', completed: false, progress: 0 },
      { id: 'v2', title: 'HTML Basics', duration: '22:45', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', completed: false, progress: 0 },
      { id: 'v3', title: 'CSS Fundamentals', duration: '28:15', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', completed: false, progress: 65 },
      { id: 'v4', title: 'JavaScript Introduction', duration: '32:00', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', completed: false, progress: 25 }
    ],
    '2': [
      { id: 'v5', title: 'React Basics & Setup', duration: '18:20', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', completed: false, progress: 0 },
      { id: 'v6', title: 'Components & Props', duration: '25:30', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', completed: false, progress: 40 },
      { id: 'v7', title: 'State & Lifecycle', duration: '30:15', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', completed: false, progress: 0 }
    ],
    '3': [
      { id: 'v8', title: 'Python Introduction', duration: '20:00', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', completed: false, progress: 0 },
      { id: 'v9', title: 'Data Structures', duration: '25:30', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4', completed: true, progress: 100 }
    ],
    '4': [
      { id: 'v10', title: 'UI Design Principles', duration: '18:45', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', completed: false, progress: 0 }
    ]
  },
  quizzes: {
    '1': [
      {
        id: 'q1',
        title: 'HTML Basics Quiz',
        questions: [
          {
            id: 'q1_1',
            question: 'What does HTML stand for?',
            options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlinks Text Mode Language'],
            correctAnswer: 0
          },
          {
            id: 'q1_2',
            question: 'Which tag is used for the largest heading?',
            options: ['<head>', '<h6>', '<heading>', '<h1>'],
            correctAnswer: 3
          }
        ]
      }
    ],
    '2': [
      {
        id: 'q2',
        title: 'React Fundamentals Quiz',
        questions: [
          {
            id: 'q2_1',
            question: 'What is JSX?',
            options: ['JavaScript XML', 'Java Syntax Extension', 'JSON Extension', 'JavaScript Express'],
            correctAnswer: 0
          }
        ]
      }
    ]
  },
  students: [
    { id: '1', name: 'Alice Johnson', email: 'alice@example.com', enrolledCourses: 3, completionRate: 85 },
    { id: '2', name: 'Bob Smith', email: 'bob@example.com', enrolledCourses: 2, completionRate: 72 },
    { id: '3', name: 'Charlie Brown', email: 'charlie@example.com', enrolledCourses: 4, completionRate: 90 }
  ],
  teachers: [
    { id: '1', name: 'John Doe', email: 'john@example.com', courses: 5, students: 450 },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com', courses: 3, students: 320 }
  ]
};

// API Service functions
export const api = {
  // Course APIs
  getCourses: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return { data: mockData.courses };
  },

  getCourseById: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const course = mockData.courses.find(c => c.id === id);
    return { data: course };
  },

  createCourse: async (courseData: any) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newCourse = { id: Date.now().toString(), ...courseData };
    mockData.courses.push(newCourse);
    return { data: newCourse };
  },

  updateCourse: async (id: string, courseData: any) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const index = mockData.courses.findIndex(c => c.id === id);
    if (index !== -1) {
      mockData.courses[index] = { ...mockData.courses[index], ...courseData };
    }
    return { data: mockData.courses[index] };
  },

  deleteCourse: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = mockData.courses.findIndex(c => c.id === id);
    if (index !== -1) {
      mockData.courses.splice(index, 1);
    }
    return { data: { success: true } };
  },

  // Video Lecture APIs
  getVideoLectures: async (courseId: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return { data: mockData.videoLectures[courseId as keyof typeof mockData.videoLectures] || [] };
  },

  uploadVideoLecture: async (courseId: string, videoData: any) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const newVideo = { id: `v${Date.now()}`, ...videoData, completed: false };
    if (!mockData.videoLectures[courseId as keyof typeof mockData.videoLectures]) {
      mockData.videoLectures[courseId as keyof typeof mockData.videoLectures] = [];
    }
    mockData.videoLectures[courseId as keyof typeof mockData.videoLectures].push(newVideo);
    return { data: newVideo };
  },

  updateVideoProgress: async (videoId: string, progress: number) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return { data: { videoId, progress } };
  },

  // Quiz APIs
  getQuizzes: async (courseId: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return { data: mockData.quizzes[courseId as keyof typeof mockData.quizzes] || [] };
  },

  submitQuiz: async (quizId: string, answers: any) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    // Mock scoring
    const score = Math.floor(Math.random() * 30) + 70; // 70-100
    return { data: { quizId, score, passed: score >= 70 } };
  },

  // Student APIs
  getStudents: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return { data: mockData.students };
  },

  getStudentProgress: async (studentId: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      data: {
        enrolledCourses: 3,
        completedCourses: 1,
        inProgressCourses: 2,
        overallProgress: 65,
        recentActivity: [
          { course: 'Web Development Fundamentals', activity: 'Completed HTML Basics', date: '2026-02-18' },
          { course: 'React Masterclass', activity: 'Started Components & Props', date: '2026-02-17' }
        ]
      }
    };
  },

  // Teacher APIs
  getTeachers: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return { data: mockData.teachers };
  },

  // Analytics APIs
  getAnalytics: async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      data: {
        totalStudents: 850,
        totalCourses: 24,
        totalTeachers: 12,
        totalRevenue: 125000,
        studentGrowth: 15.3,
        courseCompletionRate: 78.5,
        avgRating: 4.7,
        enrollmentTrend: [
          { month: 'Sep', enrollments: 45 },
          { month: 'Oct', enrollments: 68 },
          { month: 'Nov', enrollments: 82 },
          { month: 'Dec', enrollments: 95 },
          { month: 'Jan', enrollments: 110 },
          { month: 'Feb', enrollments: 128 }
        ],
        popularCourses: mockData.courses.slice(0, 4)
      }
    };
  }
};

export default apiClient;