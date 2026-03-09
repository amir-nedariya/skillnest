import React, { useEffect, useMemo, useState } from "react";
import { courseApi } from "../../api/courseApi";
import { videoApi } from "../../api/videoApi";
import {
  Plus,
  Video,
  Clock,
  CheckCircle2,
  RefreshCw,
  Edit2,
  Trash2,
  Search,
  PlayCircle,
  X,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const initialForm = {
  title: "",
  duration: "",
  url: "",
  order: 1,
};

const normalizeId = (item) => ({
  ...item,
  id: item?._id || item?.id,
});

export const ManageVideos = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [videos, setVideos] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      const res = await courseApi.getCourses();
      const normalized = (res.data || []).map(normalizeId);
      setCourses(normalized);

      if (normalized.length > 0) {
        setSelectedCourse((prev) => prev || normalized[0].id);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load courses");
    } finally {
      setLoadingCourses(false);
    }
  };

  const fetchVideos = async (courseId, showToast = false) => {
    if (!courseId) return;

    try {
      setLoadingVideos(true);
      const res = await videoApi.getCourseVideosRaw(courseId);
      const normalized = (res.data || []).map(normalizeId);
      normalized.sort((a, b) => (a.order || 0) - (b.order || 0));
      setVideos(normalized);
      if (showToast) toast.success("Videos refreshed");
    } catch (error) {
      setVideos([]);
      toast.error(error?.response?.data?.message || "Failed to load videos");
    } finally {
      setLoadingVideos(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) fetchVideos(selectedCourse);
  }, [selectedCourse]);

  const selectedCourseData = useMemo(
    () => courses.find((course) => course.id === selectedCourse),
    [courses, selectedCourse]
  );

  const filteredVideos = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return videos;

    return videos.filter((video) => {
      return (
        video.title?.toLowerCase().includes(q) ||
        String(video.order || "").includes(q) ||
        video.duration?.toLowerCase().includes(q)
      );
    });
  }, [videos, searchTerm]);

  const stats = useMemo(() => {
    return {
      totalVideos: videos.length,
      completedTagged: videos.filter((v) => v.completed).length,
      totalDuration: videos.map((v) => v.duration).join(" • "),
    };
  }, [videos]);

  const openCreateDialog = () => {
    setEditingVideo(null);
    setFormData({
      title: "",
      duration: "",
      url: "",
      order: videos.length + 1,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (video) => {
    setEditingVideo(video);
    setFormData({
      title: video.title || "",
      duration: video.duration || "",
      url: video.url || "",
      order: video.order || 1,
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;
    setEditingVideo(null);
    setFormData(initialForm);
    setIsDialogOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "order" ? Number(value) : value,
    }));
  };

  const validateForm = () => {
    if (!selectedCourse) return "Please select a course";
    if (!formData.title.trim()) return "Video title is required";
    if (!formData.duration.trim()) return "Duration is required";
    return null;
  };

  const buildPayload = () => ({
    title: formData.title.trim(),
    duration: formData.duration.trim(),
    url:
      formData.url.trim() ||
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    order: Number(formData.order) || 1,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errorMsg = validateForm();
    if (errorMsg) {
      toast.error(errorMsg);
      return;
    }

    try {
      setSaving(true);
      const payload = buildPayload();

      if (editingVideo) {
        await videoApi.updateVideo(editingVideo.id, payload);
        toast.success("Video updated successfully");
      } else {
        await videoApi.createVideo(selectedCourse, payload);
        toast.success("Video added successfully");
      }

      closeDialog();
      fetchVideos(selectedCourse);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save video");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (video) => {
    const ok = window.confirm(`Delete "${video.title}" ?`);
    if (!ok) return;

    try {
      await videoApi.deleteVideo(video.id);
      toast.success("Video deleted successfully");
      fetchVideos(selectedCourse);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete video");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Manage Videos
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Upload, organize and update lecture videos course-wise.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => fetchVideos(selectedCourse, true)}
              disabled={!selectedCourse}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>

            <button
              onClick={openCreateDialog}
              disabled={!selectedCourse}
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              Upload Video
            </button>
          </div>
        </div>
      </div>

      {/* Course + Stats */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-4">
        {/* Course selection */}
        <div className="xl:col-span-1 rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Select Course</h2>
            <p className="text-sm text-slate-500">
              Choose a course to manage its videos
            </p>
          </div>

          {loadingCourses ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">
              <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm text-slate-500">No courses available</p>
            </div>
          ) : (
            <div className="space-y-2">
              {courses.map((course) => {
                const active = selectedCourse === course.id;
                return (
                  <button
                    key={course.id}
                    onClick={() => setSelectedCourse(course.id)}
                    className={cls(
                      "w-full rounded-2xl border px-4 py-3 text-left transition",
                      active
                        ? "border-blue-200 bg-blue-50"
                        : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                    )}
                  >
                    <p
                      className={cls(
                        "line-clamp-1 text-sm font-semibold",
                        active ? "text-blue-700" : "text-slate-900"
                      )}
                    >
                      {course.title}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                      {course.instructor}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Video list */}
        <div className="xl:col-span-3 space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Selected Course</p>
                  <h3 className="mt-2 line-clamp-1 text-lg font-semibold text-slate-900">
                    {selectedCourseData?.title || "No course selected"}
                  </h3>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <BookOpen className="h-6 w-6" />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Videos</p>
                  <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                    {stats.totalVideos}
                  </h3>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <Video className="h-6 w-6" />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Completed Tagged</p>
                  <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                    {stats.completedTagged}
                  </h3>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search video by title, duration or order..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Videos container */}
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                {selectedCourseData?.title || "Video Lectures"}
              </h2>
              <p className="text-sm text-slate-500">
                Manage uploaded lecture videos and sequence order
              </p>
            </div>

            {loadingVideos ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                ))}
              </div>
            ) : !selectedCourse ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
                <Video className="mx-auto h-12 w-12 text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">
                  Please select a course to manage videos
                </p>
              </div>
            ) : filteredVideos.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
                <PlayCircle className="mx-auto h-12 w-12 text-slate-300" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  No videos found
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Upload your first lecture video for this course.
                </p>
                <button
                  onClick={openCreateDialog}
                  className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  Upload Video
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredVideos.map((video, index) => (
                  <div
                    key={video.id}
                    className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-white md:flex-row md:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                        <Video className="h-7 w-7" />
                      </div>

                      <div>
                        <div className="mb-1 flex items-center gap-2">
                          <span className="rounded-full bg-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                            Lecture {video.order || index + 1}
                          </span>

                          {video.completed ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Completed
                            </span>
                          ) : null}
                        </div>

                        <h3 className="line-clamp-1 text-sm font-semibold text-slate-900">
                          {video.title}
                        </h3>

                        <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {video.duration}
                          </span>

                          {video.url ? (
                            <span className="line-clamp-1 max-w-[220px] md:max-w-[320px]">
                              {video.url}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="ml-auto flex items-center gap-2">
                      <button
                        onClick={() => openEditDialog(video)}
                        className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        <Edit2 className="h-4 w-4" />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(video)}
                        className="inline-flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  {editingVideo ? "Edit Video" : "Upload New Video"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editingVideo
                    ? "Update lecture details below."
                    : "Add a new lecture to the selected course."}
                </p>
              </div>

              <button
                onClick={closeDialog}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="space-y-5 px-6 py-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Video Title
                  </label>
                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Introduction to React Hooks"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      Duration
                    </label>
                    <input
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      placeholder="e.g. 15:30"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                    />
                    <p className="text-xs text-slate-500">
                      Format: MM:SS or HH:MM:SS
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      Order
                    </label>
                    <input
                      type="number"
                      min="1"
                      name="order"
                      value={formData.order}
                      onChange={handleChange}
                      placeholder="1"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Video URL
                  </label>
                  <input
                    name="url"
                    value={formData.url}
                    onChange={handleChange}
                    placeholder="https://example.com/video.mp4"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                  <p className="text-xs text-slate-500">
                    Leave blank to use a demo fallback video.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-5">
                <button
                  type="button"
                  onClick={closeDialog}
                  disabled={saving}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      {editingVideo ? "Update Video" : "Upload Video"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

