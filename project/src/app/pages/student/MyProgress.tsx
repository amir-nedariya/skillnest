import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Progress } from '../../components/ui/progress';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Award, 
  PlayCircle,
  Target,
  Calendar,
  Video
} from 'lucide-react';

export const MyProgress: React.FC = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnrolledCourses();
  }, []);

  const fetchEnrolledCourses = async () => {
    try {
      // Fetch courses with mock enrolled data
      const coursesRes = await api.getCourses();
      
      // Simulate enrolled courses with progress data
      const enrolledCoursesData = await Promise.all(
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
            lastAccessed: '2 days ago',
            enrolledDate: '2026-01-15'
          };
        })
      );
      
      setCourses(enrolledCoursesData);
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinueLearning = (courseId: string, videos: any[]) => {
    // Find first incomplete video or video with progress
    const nextVideo = videos.find(v => !v.completed && v.progress > 0) || videos.find(v => !v.completed) || videos[0];
    if (nextVideo) {
      navigate(`/student/courses/${courseId}/video/${nextVideo.id}`);
    }
  };

  const handleViewCourse = (courseId: string) => {
    navigate(`/student/courses/${courseId}`);
  };

  if (loading) {
    return <div className="p-6">Loading your progress...</div>;
  }

  const totalEnrolled = courses.length;
  const totalCompleted = courses.filter(c => c.overallProgress === 100).length;
  const totalInProgress = courses.filter(c => c.overallProgress > 0 && c.overallProgress < 100).length;
  const overallCompletionRate = courses.length > 0 
    ? Math.round(courses.reduce((sum, c) => sum + c.overallProgress, 0) / courses.length) 
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-1">My Learning Progress</h2>
        <p className="text-gray-600">Track your course completion and achievements</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Enrolled</p>
                <p className="text-3xl mt-1">{totalEnrolled}</p>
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
                <p className="text-3xl mt-1">{totalInProgress}</p>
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
                <p className="text-3xl mt-1">{totalCompleted}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <Award className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completion Rate</p>
                <p className="text-3xl mt-1">{overallCompletionRate}%</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overall Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Overall Learning Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Average Completion Across All Courses</span>
              <span className="font-medium">{overallCompletionRate}%</span>
            </div>
            <Progress value={overallCompletionRate} className="h-4" />
            <p className="text-xs text-gray-500 mt-2">
              Keep up the great work! You're making steady progress.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Enrolled Courses with Detailed Progress */}
      <div className="space-y-4">
        <h3 className="text-xl">My Enrolled Courses</h3>
        
        {courses.map((course) => (
          <Card key={course.id} className="overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Course Image */}
              <div className="md:col-span-1">
                <img 
                  src={course.thumbnail} 
                  alt={course.title} 
                  className="w-full h-48 md:h-full object-cover"
                />
              </div>

              {/* Course Details and Progress */}
              <div className="md:col-span-2 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="text-xl">{course.title}</h4>
                      {course.overallProgress === 100 && (
                        <Badge className="bg-green-500">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Completed
                        </Badge>
                      )}
                      {course.overallProgress > 0 && course.overallProgress < 100 && (
                        <Badge variant="secondary">In Progress</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{course.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Enrolled: {course.enrolledDate}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Last accessed: {course.lastAccessed}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress Section */}
                <div className="space-y-4">
                  {/* Overall Course Progress */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-700">Overall Progress</span>
                      <span className="text-sm font-medium">{course.overallProgress}%</span>
                    </div>
                    <Progress value={course.overallProgress} className="h-2.5" />
                    <div className="flex items-center justify-between mt-2 text-xs text-gray-600">
                      <span>{course.completedVideos} of {course.totalVideos} lectures completed</span>
                      {course.overallProgress < 100 && (
                        <span>{100 - course.overallProgress}% remaining</span>
                      )}
                    </div>
                  </div>

                  {/* Individual Video Progress */}
                  <div>
                    <p className="text-sm font-medium mb-3 flex items-center gap-2">
                      <Video className="w-4 h-4" />
                      Lecture Progress
                    </p>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {course.videos.map((video: any, index: number) => (
                        <div key={video.id} className="flex items-center gap-3 text-sm">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0">
                            {video.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                            ) : video.progress > 0 ? (
                              <div className="w-5 h-5 rounded-full border-2 border-blue-500 flex items-center justify-center">
                                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-xs text-gray-700 truncate">{index + 1}. {video.title}</p>
                              <span className="text-xs text-gray-500 ml-2">
                                {video.completed ? '100%' : `${Math.round(video.progress)}%`}
                              </span>
                            </div>
                            {!video.completed && (
                              <Progress value={video.progress} className="h-1 mt-1" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3 pt-2">
                    <Button 
                      onClick={() => handleContinueLearning(course.id, course.videos)}
                      className="flex-1"
                    >
                      <PlayCircle className="w-4 h-4 mr-2" />
                      {course.overallProgress === 100 ? 'Review Course' : 'Continue Learning'}
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => handleViewCourse(course.id)}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
