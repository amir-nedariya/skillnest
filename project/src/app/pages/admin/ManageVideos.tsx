import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Upload, Video, Clock, CheckCircle2, Plus } from 'lucide-react';
import { toast } from 'sonner';

export const ManageVideos: React.FC = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    duration: '',
    url: ''
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchVideoLectures(selectedCourse);
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const response = await api.getCourses();
      setCourses(response.data);
      if (response.data.length > 0) {
        setSelectedCourse(response.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchVideoLectures = async (courseId: string) => {
    try {
      const response = await api.getVideoLectures(courseId);
      setVideos(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching video lectures:', error);
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.duration) {
      toast.error('Please fill all required fields');
      return;
    }

    if (editingVideo) {
      // Update existing video
      const updatedVideos = videos.map(v => 
        v.id === editingVideo.id 
          ? { ...v, title: formData.title, duration: formData.duration, url: formData.url }
          : v
      );
      setVideos(updatedVideos);
      toast.success('Video updated successfully');
    } else {
      // Create new video
      const newVideo = {
        id: `v${Date.now()}`,
        title: formData.title,
        duration: formData.duration,
        url: formData.url || demoVideos[Math.floor(Math.random() * demoVideos.length)],
        completed: false,
        progress: 0
      };
      setVideos([...videos, newVideo]);
      toast.success('Video added successfully');
    }

    setIsDialogOpen(false);
    setEditingVideo(null);
    setFormData({ title: '', duration: '', url: '' });
  };

  const handleEdit = (video: any) => {
    setEditingVideo(video);
    setFormData({
      title: video.title,
      duration: video.duration,
      url: video.url
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (videoId: string) => {
    if (confirm('Are you sure you want to delete this video?')) {
      setVideos(videos.filter(v => v.id !== videoId));
      toast.success('Video deleted successfully');
    }
  };

  const openCreateDialog = () => {
    setEditingVideo(null);
    setFormData({ title: '', duration: '', url: '' });
    setIsDialogOpen(true);
  };

  const demoVideos = [
    'https://example.com/videos/demo1.mp4',
    'https://example.com/videos/demo2.mp4',
    'https://example.com/videos/demo3.mp4'
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl mb-1">Manage Videos</h2>
          <p className="text-gray-600">Upload and organize video lectures for courses</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog} disabled={!selectedCourse}>
              <Plus className="w-4 h-4 mr-2" />
              Upload Video
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingVideo ? 'Edit Video' : 'Upload New Video'}</DialogTitle>
              <DialogDescription>
                {editingVideo ? 'Update video details' : 'Add a new video lecture to this course'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Video Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Introduction to React Hooks"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration *</Label>
                <Input
                  id="duration"
                  placeholder="e.g., 15:30"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                />
                <p className="text-xs text-gray-500">Format: MM:SS or HH:MM:SS</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="url">Video URL (Optional)</Label>
                <Input
                  id="url"
                  placeholder="https://example.com/video.mp4"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                />
                <p className="text-xs text-gray-500">Leave blank to use demo video</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit}>
                {editingVideo ? 'Update Video' : 'Upload Video'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course Selection */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Select Course</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {courses.map((course) => (
                <button
                  key={course.id}
                  onClick={() => setSelectedCourse(course.id)}
                  className={`
                    w-full text-left p-3 rounded-lg transition-colors
                    ${selectedCourse === course.id
                      ? 'bg-blue-50 border-2 border-blue-500'
                      : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }
                  `}
                >
                  <p className="text-sm line-clamp-1">{course.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{course.instructor}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Video Lectures List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              {courses.find(c => c.id === selectedCourse)?.title || 'Select a course'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12">
                <Video className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 mb-2">Loading video lectures...</p>
              </div>
            ) : videos.length === 0 ? (
              <div className="text-center py-12">
                <Video className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 mb-2">No video lectures yet</p>
                <p className="text-sm text-gray-500">Upload your first video lecture to get started</p>
              </div>
            ) : (
              <div className="space-y-3">
                {videos.map((video, index) => (
                  <div
                    key={video.id}
                    className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Video className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-gray-500">Lecture {index + 1}</span>
                      </div>
                      <p className="text-sm truncate">{video.title}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <Clock className="w-3 h-3" />
                          <span>{video.duration}</span>
                        </div>
                        {video.completed && (
                          <div className="flex items-center gap-1 text-xs text-green-600">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Completed</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(video)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDelete(video.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};