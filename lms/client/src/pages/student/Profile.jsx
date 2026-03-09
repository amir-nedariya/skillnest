import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { userApi } from "../../api/userApi";
import {
  User,
  Lock,
  Award,
  BookOpen,
  Calendar,
  TrendingUp,
  Camera,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const TabButton = ({ active, onClick, icon: Icon, label }) => (
  <button
    onClick={onClick}
    className={cls(
      "flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition",
      active
        ? "bg-blue-600 text-white shadow-sm"
        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
    )}
  >
    <Icon className="h-4 w-4" />
    {label}
  </button>
);

const StatCard = ({ label, value, icon: Icon, tone = "blue" }) => {
  const tones = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    green: "bg-emerald-50 text-emerald-700 border-emerald-100",
    purple: "bg-violet-50 text-violet-700 border-violet-100",
    orange: "bg-orange-50 text-orange-700 border-orange-100",
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <h3 className="mt-2 text-2xl font-semibold text-slate-900">{value}</h3>
        </div>

        <div
          className={cls(
            "flex h-12 w-12 items-center justify-center rounded-2xl border",
            tones[tone]
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
};

export const Profile = () => {
  const { user, setUser } = useAuth();

  const [activeTab, setActiveTab] = useState("personal");
  const [loading, setLoading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
    location: "",
    dateJoined: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const achievements = useMemo(
    () => [
      {
        id: 1,
        title: "First Course Started",
        description: "You enrolled in your first course",
        date: "2026-02-01",
        icon: "🎓",
      },
      {
        id: 2,
        title: "Quick Learner",
        description: "Maintained consistent video progress",
        date: "2026-02-10",
        icon: "⚡",
      },
      {
        id: 3,
        title: "Consistency Champion",
        description: "Stayed active in your learning journey",
        date: "2026-02-15",
        icon: "🔥",
      },
      {
        id: 4,
        title: "Assessment Ready",
        description: "Attempted course quizzes successfully",
        date: "2026-02-18",
        icon: "💯",
      },
    ],
    []
  );

  const learningStats = useMemo(
    () => [
      {
        label: "Courses Enrolled",
        value: "3",
        icon: BookOpen,
        tone: "blue",
      },
      {
        label: "Courses Completed",
        value: "1",
        icon: Award,
        tone: "green",
      },
      {
        label: "Total Study Hours",
        value: "42",
        icon: TrendingUp,
        tone: "purple",
      },
      {
        label: "Current Streak",
        value: "7 days",
        icon: Calendar,
        tone: "orange",
      },
    ],
    []
  );

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const fallbackDate = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString()
        : "Recently Joined";

      setProfileData({
        name: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        bio: user?.bio || "",
        location: user?.location || "",
        dateJoined: fallbackDate,
      });
    } catch (error) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const handleUpdateProfile = async () => {
    try {
      if (!profileData.name.trim()) {
        toast.error("Full name is required");
        return;
      }

      setSavingProfile(true);

      const payload = {
        name: profileData.name.trim(),
        phone: profileData.phone.trim(),
        bio: profileData.bio.trim(),
        location: profileData.location.trim(),
      };

      const res = await userApi.updateMyProfile(payload);

      const updatedUser = res.data;
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setProfileData((prev) => ({
        ...prev,
        name: updatedUser.name || "",
        email: updatedUser.email || prev.email,
        phone: updatedUser.phone || "",
        bio: updatedUser.bio || "",
        location: updatedUser.location || "",
        dateJoined: prev.dateJoined,
      }));

      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    try {
      if (
        !passwordData.currentPassword ||
        !passwordData.newPassword ||
        !passwordData.confirmPassword
      ) {
        toast.error("Please fill all password fields");
        return;
      }

      if (passwordData.newPassword !== passwordData.confirmPassword) {
        toast.error("New passwords do not match");
        return;
      }

      if (passwordData.newPassword.length < 6) {
        toast.error("Password must be at least 6 characters");
        return;
      }

      setSavingPassword(true);

      await userApi.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      toast.success("Password changed successfully");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update password");
    } finally {
      setSavingPassword(false);
    }
  };

  const getInitials = (name = "") => {
    return name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-6 w-36 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-3 h-4 w-72 animate-pulse rounded-lg bg-slate-100" />
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="h-28 w-28 animate-pulse rounded-full bg-slate-100" />
            <div className="space-y-3">
              <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-56 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account information, security settings and achievements.
        </p>
      </div>

      {/* Profile Header Card */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
          <div className="relative">
            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-blue-50 text-3xl font-semibold text-blue-700">
              {getInitials(profileData.name)}
            </div>

            <button
              onClick={() => toast.info("Profile photo upload coming soon")}
              className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white shadow-md transition hover:bg-blue-700"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 text-center md:text-left">
            <h2 className="text-2xl font-semibold text-slate-900">
              {profileData.name || "Student"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{profileData.email}</p>

            <div className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                <User className="h-3.5 w-3.5" />
                {user?.role || "student"}
              </span>

              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <Calendar className="h-3.5 w-3.5" />
                Joined {profileData.dateJoined}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Learning Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {learningStats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            tone={stat.tone}
          />
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-3">
        <TabButton
          active={activeTab === "personal"}
          onClick={() => setActiveTab("personal")}
          icon={User}
          label="Personal Info"
        />
        <TabButton
          active={activeTab === "security"}
          onClick={() => setActiveTab("security")}
          icon={Lock}
          label="Security"
        />
        <TabButton
          active={activeTab === "achievements"}
          onClick={() => setActiveTab("achievements")}
          icon={Award}
          label="Achievements"
        />
      </div>

      {/* Personal */}
      {activeTab === "personal" && (
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Personal Information
            </h2>
            <p className="text-sm text-slate-500">
              Update your profile information and public details.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                value={profileData.name}
                onChange={(e) =>
                  setProfileData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input
                value={profileData.email}
                disabled
                className="h-12 w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-100 px-4 text-sm text-slate-500 outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                value={profileData.phone}
                onChange={(e) =>
                  setProfileData((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="Enter phone number"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Location
              </label>
              <input
                value={profileData.location}
                onChange={(e) =>
                  setProfileData((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder="Enter location"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <label className="text-sm font-medium text-slate-700">Bio</label>
            <textarea
              rows={4}
              value={profileData.bio}
              onChange={(e) =>
                setProfileData((prev) => ({ ...prev, bio: e.target.value }))
              }
              placeholder="Write something about yourself..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div className="mt-6 text-right">
            <button
              onClick={handleUpdateProfile}
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {savingProfile ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <User className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Security */}
      {activeTab === "security" && (
        <div className="space-y-6">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Change Password
              </h2>
              <p className="text-sm text-slate-500">
                Keep your account secure by updating your password regularly.
              </p>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Current Password
                </label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) =>
                    setPasswordData((prev) => ({
                      ...prev,
                      currentPassword: e.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  New Password
                </label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                />
                <p className="text-xs text-slate-500">
                  Password must be at least 6 characters
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData((prev) => ({
                      ...prev,
                      confirmPassword: e.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="mt-6 text-right">
              <button
                onClick={handleChangePassword}
                disabled={savingPassword}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {savingPassword ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Update Password
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Account Security
              </h2>
              <p className="text-sm text-slate-500">
                Extra protection and account activity features.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Two-Factor Authentication
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Add an extra layer of account security
                  </p>
                </div>

                <button
                  onClick={() => toast.info("Coming soon")}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Enable
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Login History
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Review your recent sign-in activity
                  </p>
                </div>

                <button
                  onClick={() => toast.info("Coming soon")}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  View
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Achievements */}
      {activeTab === "achievements" && (
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Your Achievements
            </h2>
            <p className="text-sm text-slate-500">
              Milestones and badges earned during your learning journey.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className="flex items-start gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-white"
              >
                <div className="text-4xl">{achievement.icon}</div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-slate-900">
                    {achievement.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {achievement.description}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    Earned on {achievement.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

