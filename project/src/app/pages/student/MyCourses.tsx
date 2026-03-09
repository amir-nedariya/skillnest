import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  PlayCircle, 
  Award,
  TrendingUp,
  Calendar
} from 'lucide-react';

export const MyCourses: React.FC = () => {
  const navigate = useNavigate();
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnrolledCourses();
  }, []);

  const fetchEnrolledCourses = async () => {
    try {
      const coursesRes = await api.getCourses();
      
      // Simulate enrolled courses with progress
      const enrolled = await Promise.all(
        coursesRes.data.slice(0, 3).map(async (course: any) => {
          const videos = await api.getVideoLectures(course.id);
          const totalVideos = videos.data.length;
          const completedVideos = videos.data.filter((v: any) => v.completed).length;
          const totalProgress = videos.data.reduce((sum: number, v: any) => sum + (v.progress || 0), 0);
          const averageProgress = totalVideos > 0 ? totalProgress / totalVideos : 0;
          
          return {
            ...course,
            videos: videos.data,
            totalVideos,
            completedVideos,
            overallProgress: Math.round(averageProgress),
            enrolledDate: '2026-01-15',
            lastAccessed: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toLocaleDateString()
          };
        })
      );
      
      setEnrolledCourses(enrolled);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinueLearning = (courseId: string, videos: any[]) => {
    const nextVideo = videos.find(v => !v.completed && v.progress > 0) || videos.find(v => !v.completed) || videos[0];
    if (nextVideo) {
      navigate(`/student/courses/${courseId}/video/${nextVideo.id}`);
    }
  };

  const handleViewCourse = (courseId: string) => {
    navigate(`/student/courses/${courseId}`);
  };

  if (loading) {
    return <div className="p-6">Loading your courses...</div>;
  }

  const inProgressCourses = enrolledCourses.filter(c => c.overallProgress > 0 && c.overallProgress < 100);
  const completedCourses = enrolledCourses.filter(c => c.overallProgress === 100);
  const notStartedCourses = enrolledCourses.filter(c => c.overallProgress === 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl mb-1">My Courses</h2>
          <p className="text-gray-600">Manage and track your enrolled courses</p>
        </div>
        <Button onClick={() => navigate('/student/courses')}>
          <BookOpen className="w-4 h-4 mr-2" />
          Browse Courses
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Enrolled</p>
                <p className="text-3xl mt-1">{enrolledCourses.length}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-3xl mt-1">{inProgressCourses.length}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <PlayCircle className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-3xl mt-1">{completedCourses.length}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <Award className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Courses Tabs */}
      <Tabs defaultValue="all">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All ({enrolledCourses.length})</TabsTrigger>
          <TabsTrigger value="progress">In Progress ({inProgressCourses.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedCourses.length})</TabsTrigger>
          <TabsTrigger value="not-started">Not Started ({notStartedCourses.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <CourseGrid 
            courses={enrolledCourses} 
            onContinue={handleContinueLearning}
            onView={handleViewCourse}
          />
        </TabsContent>

        <TabsContent value="progress" className="mt-6">
          <CourseGrid 
            courses={inProgressCourses} 
            onContinue={handleContinueLearning}
            onView={handleViewCourse}
          />
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          <CourseGrid 
            courses={completedCourses} 
            onContinue={handleContinueLearning}
            onView={handleViewCourse}
          />
        </TabsContent>

        <TabsContent value="not-started" className="mt-6">
          <CourseGrid 
            courses={notStartedCourses} 
            onContinue={handleContinueLearning}
            onView={handleViewCourse}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

const CourseGrid: React.FC<{
  courses: any[];
  onContinue: (courseId: string, videos: any[]) => void;
  onView: (courseId: string) => void;
}> = ({ courses, onContinue, onView }) => {
  if (courses.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed rounded-lg">
        <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
        <p className="text-gray-600">No courses in this category</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course) => (
        <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
          <img src={course.thumbnail} alt={course.title} className="w-full h-48 object-cover" />
          <CardHeader>
            <div className="flex items-start justify-between gap-2 mb-2">
              <CardTitle className="text-lg line-clamp-2">{course.title}</CardTitle>
              {course.overallProgress === 100 && (
                <Badge className="bg-green-500 flex-shrink-0">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Done
                </Badge>
              )}
            </div>
            <p className="text-sm text-gray-600 line-clamp-2">{course.description}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Progress</span>
                <span className="font-medium">{course.overallProgress}%</span>
              </div>
              <Progress value={course.overallProgress} className="h-2" />
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{course.completedVideos} of {course.totalVideos} lectures</span>
                {course.overallProgress < 100 && (
                  <span>{100 - course.overallProgress}% remaining</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>Enrolled {course.enrolledDate}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{course.lastAccessed}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button 
                className="flex-1"
                onClick={() => onContinue(course.id, course.videos)}
              >
                <PlayCircle className="w-4 h-4 mr-2" />
                {course.overallProgress === 100 ? 'Review' : course.overallProgress > 0 ? 'Continue' : 'Start'}
              </Button>
              <Button 
                variant="outline"
                onClick={() => onView(course.id)}
              >
                Details
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
