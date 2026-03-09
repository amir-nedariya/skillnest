import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  SkipBack, 
  SkipForward, 
  Settings,
  ArrowLeft,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { toast } from 'sonner';

export const VideoPlayer: React.FC = () => {
  const { courseId, videoId } = useParams<{ courseId: string; videoId: string }>();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [course, setCourse] = useState<any>(null);
  const [videoLectures, setVideoLectures] = useState<any[]>([]);
  const [currentVideo, setCurrentVideo] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [watchProgress, setWatchProgress] = useState(0);
  const [showControls, setShowControls] = useState(true);

  useEffect(() => {
    if (courseId && videoId) {
      fetchVideoData();
    }
  }, [courseId, videoId]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      const progress = (video.currentTime / video.duration) * 100;
      setWatchProgress(progress);

      // Auto-save progress every 10 seconds
      if (Math.floor(video.currentTime) % 10 === 0) {
        saveProgress(progress);
      }
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
      // Set initial progress if video has saved progress
      if (currentVideo?.progress && currentVideo.progress > 0) {
        const startTime = (currentVideo.progress / 100) * video.duration;
        video.currentTime = startTime;
        setWatchProgress(currentVideo.progress);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      saveProgress(100);
      toast.success('Lecture completed!');
      
      // Auto-play next lecture
      const currentIndex = videoLectures.findIndex(v => v.id === videoId);
      if (currentIndex < videoLectures.length - 1) {
        const nextVideo = videoLectures[currentIndex + 1];
        setTimeout(() => {
          navigate(`/student/courses/${courseId}/video/${nextVideo.id}`);
        }, 2000);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('ended', handleEnded);
    };
  }, [videoLectures, videoId, courseId, navigate]);

  const fetchVideoData = async () => {
    try {
      const [courseRes, videosRes] = await Promise.all([
        api.getCourseById(courseId!),
        api.getVideoLectures(courseId!)
      ]);

      setCourse(courseRes.data);
      setVideoLectures(videosRes.data);
      
      const video = videosRes.data.find((v: any) => v.id === videoId);
      setCurrentVideo(video);
    } catch (error) {
      console.error('Error fetching video data:', error);
    }
  };

  const saveProgress = async (progress: number) => {
    try {
      await api.updateVideoProgress(videoId!, progress);
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (value: number) => {
    const video = videoRef.current;
    if (!video) return;

    const newVolume = value / 100;
    video.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const handleSeek = (value: number) => {
    const video = videoRef.current;
    if (!video) return;

    const newTime = (value / 100) * duration;
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const skipForward = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.min(video.currentTime + 10, duration);
  };

  const skipBackward = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(video.currentTime - 10, 0);
  };

  const changePlaybackSpeed = () => {
    const video = videoRef.current;
    if (!video) return;

    const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    
    video.playbackRate = nextSpeed;
    setPlaybackSpeed(nextSpeed);
    toast.success(`Playback speed: ${nextSpeed}x`);
  };

  const toggleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;

    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      video.requestFullscreen();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleVideoSelect = (video: any) => {
    navigate(`/student/courses/${courseId}/video/${video.id}`);
  };

  const currentIndex = videoLectures.findIndex(v => v.id === videoId);

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate(`/student/courses/${courseId}`)}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Course
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Player */}
        <div className="lg:col-span-2">
          <Card className="overflow-hidden">
            <div className="relative bg-black aspect-video">
              {/* Video Element */}
              <video
                ref={videoRef}
                className="w-full h-full"
                poster="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800"
                onError={(e) => {
                  console.error('Video error:', e);
                  toast.error('Failed to load video. Using demo video.');
                }}
              >
                <source src={currentVideo?.url || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'} type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Custom Controls Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/50 opacity-0 hover:opacity-100 transition-opacity flex flex-col justify-between p-4">
                {/* Top Bar */}
                <div className="flex items-center justify-between">
                  <h3 className="text-white">{currentVideo?.title}</h3>
                  <Button variant="ghost" size="sm" onClick={toggleFullscreen} className="text-white hover:text-white">
                    <Maximize className="w-5 h-5" />
                  </Button>
                </div>

                {/* Center Play Button */}
                <div className="flex items-center justify-center">
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={togglePlay}
                    className="w-16 h-16 rounded-full bg-white/20 hover:bg-white/30 text-white"
                  >
                    {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                  </Button>
                </div>

                {/* Bottom Controls */}
                <div className="space-y-2">
                  {/* Progress Bar */}
                  <div className="flex items-center gap-2">
                    <span className="text-white text-sm">{formatTime(currentTime)}</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={(currentTime / duration) * 100 || 0}
                      onChange={(e) => handleSeek(parseFloat(e.target.value))}
                      className="flex-1 h-1 bg-white/30 rounded-lg cursor-pointer"
                    />
                    <span className="text-white text-sm">{formatTime(duration)}</span>
                  </div>

                  {/* Control Buttons */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={togglePlay} className="text-white hover:text-white">
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={skipBackward} className="text-white hover:text-white">
                        <SkipBack className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={skipForward} className="text-white hover:text-white">
                        <SkipForward className="w-5 h-5" />
                      </Button>
                      
                      {/* Volume Control */}
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={toggleMute} className="text-white hover:text-white">
                          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                        </Button>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={isMuted ? 0 : volume * 100}
                          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                          className="w-20 h-1 bg-white/30 rounded-lg cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={changePlaybackSpeed} className="text-white hover:text-white">
                        <Settings className="w-5 h-5 mr-1" />
                        {playbackSpeed}x
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle>{currentVideo?.title}</CardTitle>
                  <p className="text-sm text-gray-600 mt-2">{course?.title}</p>
                </div>
                {watchProgress >= 80 && (
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Watch Progress</span>
                  <span>{Math.round(watchProgress)}%</span>
                </div>
                <Progress value={watchProgress} className="h-2" />
                <p className="text-xs text-gray-500">
                  Complete at least 80% to mark this lecture as finished
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Playlist */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Course Content</CardTitle>
              <p className="text-sm text-gray-600">
                Lecture {currentIndex + 1} of {videoLectures.length}
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {videoLectures.map((video, index) => (
                  <div
                    key={video.id}
                    onClick={() => handleVideoSelect(video)}
                    className={`
                      p-3 rounded-lg cursor-pointer transition-colors
                      ${video.id === videoId 
                        ? 'bg-blue-50 border-2 border-blue-500' 
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                      }
                    `}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`
                        w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0
                        ${video.id === videoId ? 'bg-blue-500' : 'bg-gray-300'}
                      `}>
                        {video.completed ? (
                          <CheckCircle2 className={`w-5 h-5 ${video.id === videoId ? 'text-white' : 'text-green-600'}`} />
                        ) : (
                          <Play className={`w-5 h-5 ${video.id === videoId ? 'text-white' : 'text-gray-600'}`} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-500 mb-1">Lecture {index + 1}</p>
                        <p className="text-sm line-clamp-2 mb-2">{video.title}</p>
                        <div className="flex items-center gap-1 mb-2 text-xs text-gray-600">
                          <Clock className="w-3 h-3" />
                          <span>{video.duration}</span>
                        </div>
                        {/* Progress Bar for Each Video */}
                        {video.progress > 0 && !video.completed && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs text-gray-600">
                              <span>Progress</span>
                              <span>{Math.round(video.progress)}%</span>
                            </div>
                            <Progress value={video.progress} className="h-1.5" />
                          </div>
                        )}
                        {video.completed && (
                          <div className="flex items-center gap-1 text-xs text-green-600">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Completed</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};