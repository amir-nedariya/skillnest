import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Users, Star, Clock, BookOpen, Play, CheckCircle2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Progress } from '../../components/ui/progress';

export const CourseDetails: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<any>(null);
  const [videoLectures, setVideoLectures] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
    }
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      const [courseRes, videosRes, quizzesRes] = await Promise.all([
        api.getCourseById(courseId!),
        api.getVideoLectures(courseId!),
        api.getQuizzes(courseId!)
      ]);

      setCourse(courseRes.data);
      setVideoLectures(videosRes.data);
      setQuizzes(quizzesRes.data);
    } catch (error) {
      console.error('Error fetching course data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = () => {
    setIsEnrolled(true);
    toast.success('Successfully enrolled in the course!');
  };

  const handleStartLecture = (videoId: string) => {
    navigate(`/student/courses/${courseId}/video/${videoId}`);
  };

  const handleStartQuiz = (quizId: string) => {
    navigate(`/student/courses/${courseId}/quiz/${quizId}`);
  };

  if (loading) {
    return <div>Loading course details...</div>;
  }

  if (!course) {
    return <div>Course not found</div>;
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate('/student/courses')}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Courses
      </Button>

      {/* Course Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <img src={course.thumbnail} alt={course.title} className="w-full h-64 object-cover rounded-t-lg" />
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <CardTitle className="text-2xl mb-2">{course.title}</CardTitle>
                  <p className="text-gray-600">{course.description}</p>
                </div>
                <Badge variant="secondary" className="text-sm">
                  {course.level}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <BookOpen className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                  <p className="text-sm text-gray-600">Lectures</p>
                  <p className="text-lg">{course.lectures}</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <Clock className="w-6 h-6 mx-auto mb-2 text-orange-600" />
                  <p className="text-sm text-gray-600">Duration</p>
                  <p className="text-lg">{course.duration}</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <Users className="w-6 h-6 mx-auto mb-2 text-green-600" />
                  <p className="text-sm text-gray-600">Students</p>
                  <p className="text-lg">{course.enrolledStudents}</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <Star className="w-6 h-6 mx-auto mb-2 text-yellow-600 fill-current" />
                  <p className="text-sm text-gray-600">Rating</p>
                  <p className="text-lg">{course.rating}</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Instructor</p>
                  <p className="text-lg">{course.instructor}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Category</p>
                  <p className="text-lg">{course.category}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enrollment Card */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Course Access</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isEnrolled ? (
                <>
                  <p className="text-sm text-gray-600">
                    Enroll in this course to access all video lectures, quizzes, and learning materials.
                  </p>
                  <Button className="w-full" onClick={handleEnroll}>
                    Enroll Now
                  </Button>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <span className="text-sm text-green-700">You are enrolled</span>
                  </div>
                  <Button className="w-full" onClick={() => handleStartLecture(videoLectures[0]?.id)}>
                    <Play className="w-4 h-4 mr-2" />
                    Start Learning
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Course Content */}
      {isEnrolled && (
        <Card>
          <CardHeader>
            <CardTitle>Course Content</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="lectures">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="lectures">Video Lectures</TabsTrigger>
                <TabsTrigger value="quizzes">Quizzes</TabsTrigger>
              </TabsList>

              <TabsContent value="lectures" className="mt-4">
                <div className="space-y-2">
                  {videoLectures.map((video, index) => (
                    <div
                      key={video.id}
                      className="flex items-center gap-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => handleStartLecture(video.id)}
                    >
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        {video.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-green-600" />
                        ) : (
                          <Play className="w-6 h-6 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs text-gray-500">Lecture {index + 1}</span>
                          {video.completed && (
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                          )}
                        </div>
                        <p className="text-sm mb-2">{video.title}</p>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <Clock className="w-3 h-3" />
                            <span>{video.duration}</span>
                          </div>
                          {video.progress > 0 && (
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <Progress value={video.progress} className="h-1.5 flex-1" />
                                <span className="text-xs text-gray-600">{Math.round(video.progress)}%</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <Button size="sm">
                        {video.completed ? 'Rewatch' : video.progress > 0 ? 'Continue' : 'Watch'}
                      </Button>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="quizzes" className="mt-4">
                <div className="space-y-2">
                  {quizzes.map((quiz, index) => (
                    <div
                      key={quiz.id}
                      className="flex items-center gap-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-6 h-6 text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm mb-1">{quiz.title}</p>
                        <p className="text-xs text-gray-600">{quiz.questions.length} questions</p>
                      </div>
                      <Button size="sm" onClick={() => handleStartQuiz(quiz.id)}>
                        Start Quiz
                      </Button>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
};