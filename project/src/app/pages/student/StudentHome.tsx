import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Progress } from '../../components/ui/progress';
import { BookOpen, Clock, TrendingUp, Award, PlayCircle } from 'lucide-react';
import { Button } from '../../components/ui/button';

export const StudentHome: React.FC = () => {
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const response = await api.getStudentProgress('student-id');
        setProgress(response.data);
      } catch (error) {
        console.error('Error fetching progress:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, []);

  if (loading) {
    return <div>Loading your dashboard...</div>;
  }

  const stats = [
    {
      title: 'Enrolled Courses',
      value: progress?.enrolledCourses || 0,
      icon: BookOpen,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'In Progress',
      value: progress?.inProgressCourses || 0,
      icon: PlayCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    },
    {
      title: 'Completed',
      value: progress?.completedCourses || 0,
      icon: Award,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Study Hours',
      value: '42h',
      icon: Clock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-1">Welcome back!</h2>
        <p className="text-gray-600">Continue your learning journey</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{stat.title}</p>
                    <p className="text-3xl mt-1">{stat.value}</p>
                  </div>
                  <div className={`${stat.bgColor} p-3 rounded-full`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Overall Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Completion Rate</span>
              <span>{progress?.overallProgress || 0}%</span>
            </div>
            <Progress value={progress?.overallProgress || 0} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {progress?.recentActivity?.map((activity: any, index: number) => (
              <div key={index} className="flex items-start gap-4 p-3 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <PlayCircle className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{activity.activity}</p>
                  <p className="text-xs text-gray-600 mt-1">{activity.course}</p>
                  <p className="text-xs text-gray-500 mt-1">{activity.date}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Continue Learning */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Continue Learning</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => window.location.href = '/student/progress'}>
              View All Progress
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer" onClick={() => window.location.href = '/student/courses/1'}>
              <img 
                src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800" 
                alt="Course" 
                className="w-full h-32 object-cover"
              />
              <div className="p-4">
                <h4 className="mb-2">Web Development Fundamentals</h4>
                <p className="text-sm text-gray-600 mb-3">Continue from: CSS Fundamentals</p>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                    <span>Course Progress</span>
                    <span>45%</span>
                  </div>
                  <Progress value={45} className="h-2" />
                </div>
              </div>
            </div>
            <div className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer" onClick={() => window.location.href = '/student/courses/2'}>
              <img 
                src="https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800" 
                alt="Course" 
                className="w-full h-32 object-cover"
              />
              <div className="p-4">
                <h4 className="mb-2">React Masterclass</h4>
                <p className="text-sm text-gray-600 mb-3">Continue from: Components & Props</p>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                    <span>Course Progress</span>
                    <span>30%</span>
                  </div>
                  <Progress value={30} className="h-2" />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};