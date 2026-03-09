import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { courseApi } from "../../api/courseApi";
import { videoApi } from "../../api/videoApi";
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
  Clock,
  RefreshCw,
  Video,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const normalizeVideo = (video) => ({
  ...video,
  id: video?._id || video?.id,
  progress: Number(video?.progress ?? 0),
  completed: Boolean(video?.completed ?? false),
});

const fallbackVideo =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

const isYouTubeUrl = (url = "") => /youtu\.be|youtube\.com/.test(url);

const getYouTubeEmbedUrl = (url = "") => {
  try {
    if (!url) return "";

    if (url.includes("youtu.be/")) {
      const id = url.split("youtu.be/")[1]?.split("?")[0];
      return id
        ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`
        : "";
    }

    if (url.includes("youtube.com/watch")) {
      const parsed = new URL(url);
      const id = parsed.searchParams.get("v");
      return id
        ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`
        : "";
    }

    if (url.includes("youtube.com/embed/")) {
      return url;
    }

    return "";
  } catch {
    return "";
  }
};

export const VideoPlayer = () => {
  const { courseId, videoId } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const saveTimerRef = useRef(null);

  const [course, setCourse] = useState(null);
  const [videoLectures, setVideoLectures] = useState([]);
  const [currentVideo, setCurrentVideo] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [watchProgress, setWatchProgress] = useState(0);

  const currentIndex = useMemo(
    () => videoLectures.findIndex((v) => String(v.id) === String(videoId)),
    [videoLectures, videoId]
  );

  const currentVideoUrl = currentVideo?.url || fallbackVideo;
  const isYoutubeVideo = isYouTubeUrl(currentVideoUrl);
  const youtubeEmbedUrl = getYouTubeEmbedUrl(currentVideoUrl);

  const fetchVideoData = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      else setLoading(true);

      const [courseRes, videosRes] = await Promise.all([
        courseApi.getCourseById(courseId),
        videoApi.getCourseVideosWithProgress(courseId),
      ]);

      const normalizedVideos = (videosRes.data || [])
        .map(normalizeVideo)
        .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));

      setCourse(courseRes.data);
      setVideoLectures(normalizedVideos);

      const found =
        normalizedVideos.find((v) => String(v.id) === String(videoId)) ||
        normalizedVideos[0] ||
        null;

      setCurrentVideo(found);

      if (showToast) toast.success("Video data refreshed");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load video data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (courseId && videoId) {
      fetchVideoData();
    }

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [courseId, videoId]);

  const saveProgress = async (progressValue, forceCompleted = false) => {
    try {
      if (!videoId || isYoutubeVideo) return;

      const safeProgress = Math.max(0, Math.min(100, Math.round(progressValue)));
      const completed = forceCompleted || safeProgress >= 80;

      await videoApi.updateProgress(videoId, safeProgress, completed);

      setVideoLectures((prev) =>
        prev.map((item) =>
          String(item.id) === String(videoId)
            ? { ...item, progress: safeProgress, completed }
            : item
        )
      );

      setCurrentVideo((prev) =>
        prev ? { ...prev, progress: safeProgress, completed } : prev
      );
    } catch (error) {
      console.error("Error saving progress:", error?.response?.data || error);
    }
  };

  useEffect(() => {
    if (isYoutubeVideo) return;

    const video = videoRef.current;
    if (!video || !currentVideo) return;

    const handleLoadedMetadata = () => {
      const videoDuration = video.duration || 0;
      setDuration(videoDuration);

      const startProgress = Number(currentVideo.progress || 0);

      if (startProgress > 0 && videoDuration > 0) {
        const startTime = (startProgress / 100) * videoDuration;
        video.currentTime = startTime;
        setCurrentTime(startTime);
        setWatchProgress(startProgress);
      } else {
        setCurrentTime(0);
        setWatchProgress(0);
      }

      video.volume = volume;
      video.muted = isMuted;
      video.playbackRate = playbackSpeed;
    };

    const handleTimeUpdate = () => {
      const ct = video.currentTime || 0;
      const dur = video.duration || 0;
      const progressValue = dur > 0 ? (ct / dur) * 100 : 0;

      setCurrentTime(ct);
      setWatchProgress(progressValue);

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        if (progressValue > 0) {
          saveProgress(progressValue);
        }
      }, 1200);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    const handleEnded = async () => {
      setIsPlaying(false);
      setWatchProgress(100);
      await saveProgress(100, true);
      toast.success("Lecture completed!");

      const nextVideo = videoLectures[currentIndex + 1];
      if (nextVideo) {
        setTimeout(() => {
          navigate(`/student/courses/${courseId}/video/${nextVideo.id}`);
        }, 1200);
      }
    };

    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("ended", handleEnded);

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("ended", handleEnded);
    };
  }, [
    currentVideo,
    currentIndex,
    videoLectures,
    videoId,
    courseId,
    navigate,
    volume,
    isMuted,
    playbackSpeed,
    isYoutubeVideo,
  ]);

  const togglePlay = async () => {
    if (isYoutubeVideo) {
      toast.info("YouTube videos use built-in player controls");
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    try {
      if (video.paused) {
        await video.play();
      } else {
        video.pause();
      }
    } catch {
      toast.error("Unable to control playback");
    }
  };

  const toggleMute = () => {
    if (isYoutubeVideo) {
      toast.info("YouTube videos use built-in player controls");
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleVolumeChange = (value) => {
    if (isYoutubeVideo) return;

    const video = videoRef.current;
    if (!video) return;

    const newVolume = Number(value) / 100;
    video.volume = newVolume;
    setVolume(newVolume);

    if (newVolume === 0) {
      video.muted = true;
      setIsMuted(true);
    } else {
      video.muted = false;
      setIsMuted(false);
    }
  };

  const handleSeek = (value) => {
    if (isYoutubeVideo) return;

    const video = videoRef.current;
    if (!video || !duration) return;

    const newTime = (Number(value) / 100) * duration;
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const skipForward = () => {
    if (isYoutubeVideo) return;

    const video = videoRef.current;
    if (!video) return;

    video.currentTime = Math.min(
      video.currentTime + 10,
      duration || video.duration || 0
    );
  };

  const skipBackward = () => {
    if (isYoutubeVideo) return;

    const video = videoRef.current;
    if (!video) return;

    video.currentTime = Math.max(video.currentTime - 10, 0);
  };

  const changePlaybackSpeed = () => {
    if (isYoutubeVideo) {
      toast.info("YouTube videos use built-in player controls");
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
    const currentSpeedIndex = speeds.indexOf(playbackSpeed);
    const nextSpeed = speeds[(currentSpeedIndex + 1) % speeds.length];

    video.playbackRate = nextSpeed;
    setPlaybackSpeed(nextSpeed);
    toast.success(`Playback speed: ${nextSpeed}x`);
  };

  const toggleFullscreen = async () => {
    const wrapper = videoRef.current?.parentElement || document.getElementById("video-wrapper");
    if (!wrapper) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await wrapper.requestFullscreen();
      }
    } catch {
      toast.error("Fullscreen not supported");
    }
  };

  const formatTime = (seconds) => {
    const sec = Number(seconds || 0);
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = Math.floor(sec % 60);

    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, "0")}:${secs
        .toString()
        .padStart(2, "0")}`;
    }

    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleVideoSelect = (video) => {
    navigate(`/student/courses/${courseId}/video/${video.id}`);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-40 animate-pulse rounded-2xl bg-slate-100" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm">
            <div className="aspect-video animate-pulse rounded-2xl bg-slate-100" />
            <div className="mt-5 h-6 w-56 animate-pulse rounded bg-slate-200" />
          </div>
          <div className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm">
            <div className="h-6 w-36 animate-pulse rounded bg-slate-200" />
            <div className="mt-4 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentVideo) {
    return (
      <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-14 text-center shadow-sm">
        <Video className="mx-auto h-14 w-14 text-slate-300" />
        <h3 className="mt-4 text-lg font-semibold text-slate-900">
          Video not found
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          This lecture may have been removed or is not available.
        </p>
        <button
          onClick={() => navigate(`/student/courses/${courseId}`)}
          className="mt-5 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Back to Course
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate(`/student/courses/${courseId}`)}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Course
        </button>

        <button
          onClick={() => fetchVideoData(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={cls("h-4 w-4", refreshing && "animate-spin")} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <div id="video-wrapper" className="relative aspect-video bg-black">
              {isYoutubeVideo ? (
                youtubeEmbedUrl ? (
                  <iframe
                    className="h-full w-full"
                    src={youtubeEmbedUrl}
                    title={currentVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white">
                    Invalid YouTube URL
                  </div>
                )
              ) : (
                <video
                  ref={videoRef}
                  className="h-full w-full"
                  poster="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800"
                  onError={() => {
                    toast.error("Failed to load video. Using fallback source.");
                  }}
                >
                  <source src={currentVideoUrl} type="video/mp4" />
                  <source src={fallbackVideo} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              )}

              {!isYoutubeVideo && (
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/80 via-transparent to-black/40 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="line-clamp-1 text-sm font-semibold text-white md:text-base">
                      {currentVideo.title}
                    </h3>

                    <button
                      onClick={toggleFullscreen}
                      className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
                    >
                      <Maximize className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-center">
                    <button
                      onClick={togglePlay}
                      className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/30"
                    >
                      {isPlaying ? (
                        <Pause className="h-8 w-8" />
                      ) : (
                        <Play className="ml-1 h-8 w-8" />
                      )}
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="w-12 text-xs font-medium text-white">
                        {formatTime(currentTime)}
                      </span>

                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={duration ? (currentTime / duration) * 100 : 0}
                        onChange={(e) => handleSeek(e.target.value)}
                        className="h-1.5 flex-1 cursor-pointer rounded-lg accent-blue-500"
                      />

                      <span className="w-12 text-right text-xs font-medium text-white">
                        {formatTime(duration)}
                      </span>
                    </div>

                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={togglePlay}
                          className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
                        >
                          {isPlaying ? (
                            <Pause className="h-5 w-5" />
                          ) : (
                            <Play className="h-5 w-5" />
                          )}
                        </button>

                        <button
                          onClick={skipBackward}
                          className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
                        >
                          <SkipBack className="h-5 w-5" />
                        </button>

                        <button
                          onClick={skipForward}
                          className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
                        >
                          <SkipForward className="h-5 w-5" />
                        </button>

                        <div className="ml-1 flex items-center gap-2">
                          <button
                            onClick={toggleMute}
                            className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
                          >
                            {isMuted || volume === 0 ? (
                              <VolumeX className="h-5 w-5" />
                            ) : (
                              <Volume2 className="h-5 w-5" />
                            )}
                          </button>

                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={isMuted ? 0 : volume * 100}
                            onChange={(e) => handleVolumeChange(e.target.value)}
                            className="h-1.5 w-24 cursor-pointer rounded-lg accent-blue-500"
                          />
                        </div>
                      </div>

                      <button
                        onClick={changePlaybackSpeed}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                      >
                        <Settings className="h-4 w-4" />
                        {playbackSpeed}x
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {currentVideo.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {course?.title || "Course Lecture"}
                  </p>
                </div>

                {!isYoutubeVideo && watchProgress >= 80 && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Completed
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Watch Progress</span>
                  <span className="font-semibold text-slate-900">
                    {Math.round(watchProgress)}%
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{
                      width: `${Math.max(0, Math.min(100, watchProgress || 0))}%`,
                    }}
                  />
                </div>

                <p className="text-xs text-slate-500">
                  {isYoutubeVideo
                    ? "YouTube videos use built-in player controls."
                    : "Complete at least 80% to mark this lecture as finished."}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Course Content
              </h2>
              <p className="text-sm text-slate-500">
                Lecture {currentIndex + 1} of {videoLectures.length}
              </p>
            </div>

            <div className="max-h-[620px] space-y-3 overflow-y-auto pr-1">
              {videoLectures.map((video, index) => {
                const active = String(video.id) === String(videoId);

                return (
                  <button
                    key={video.id}
                    onClick={() => handleVideoSelect(video)}
                    className={cls(
                      "w-full rounded-3xl border p-3 text-left transition",
                      active
                        ? "border-blue-200 bg-blue-50"
                        : "border-slate-200 bg-slate-50 hover:bg-white"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={cls(
                          "flex h-11 w-11 items-center justify-center rounded-2xl",
                          active ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700"
                        )}
                      >
                        {video.completed ? (
                          <CheckCircle2
                            className={cls(
                              "h-5 w-5",
                              active ? "text-white" : "text-emerald-600"
                            )}
                          />
                        ) : (
                          <Play className="h-5 w-5" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Lecture {video.order || index + 1}
                        </p>

                        <p className="line-clamp-2 text-sm font-semibold text-slate-900">
                          {video.title}
                        </p>

                        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{video.duration}</span>
                        </div>

                        {video.progress > 0 && !video.completed && (
                          <div className="mt-3 space-y-1">
                            <div className="flex items-center justify-between text-[11px] text-slate-500">
                              <span>Progress</span>
                              <span>{Math.round(video.progress)}%</span>
                            </div>

                            <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-blue-600"
                                style={{
                                  width: `${Math.max(
                                    0,
                                    Math.min(100, Number(video.progress || 0))
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {video.completed && (
                          <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Completed
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};