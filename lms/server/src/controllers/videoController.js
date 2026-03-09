const Video = require("../models/Video");
const VideoProgress = require("../models/VideoProgress");

exports.getCourseVideos = async (req, res) => {
  const videos = await Video.find({ course: req.params.courseId }).sort({ order: 1 });
  res.json(videos);
};

exports.createVideo = async (req, res) => {
  const video = await Video.create({ course: req.params.courseId, ...req.body });
  res.status(201).json(video);
};

exports.updateVideo = async (req, res) => {
  const updated = await Video.findByIdAndUpdate(req.params.videoId, req.body, { new: true });
  res.json(updated);
};

exports.deleteVideo = async (req, res) => {
  await Video.findByIdAndDelete(req.params.videoId);
  res.json({ message: "Video deleted" });
};

/* student saves progress */
exports.updateVideoProgress = async (req, res) => {
  const { progress } = req.body; // 0-100
  const completed = Number(progress) >= 80;

  const doc = await VideoProgress.findOneAndUpdate(
    { student: req.user._id, video: req.params.videoId },
    { progress: Number(progress), completed },
    { upsert: true, new: true }
  );

  res.json(doc);
};

/* get progress list for a course (merge videos+progress) */
exports.getCourseVideoProgress = async (req, res) => {
  const videos = await Video.find({ course: req.params.courseId }).sort({ order: 1 });
  const progresses = await VideoProgress.find({
    student: req.user._id,
    video: { $in: videos.map((v) => v._id) },
  });

  const map = new Map(progresses.map((p) => [String(p.video), p]));
  const result = videos.map((v) => {
    const p = map.get(String(v._id));
    return {
      id: v._id,
      title: v.title,
      duration: v.duration,
      url: v.url,
      order: v.order,
      progress: p?.progress || 0,
      completed: p?.completed || false,
    };
  });

  res.json(result);
};