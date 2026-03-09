import React, { useMemo, useState } from "react";
import {
  Settings as SettingsIcon,
  Bell,
  Shield,
  Database,
  Mail,
  Globe,
  Save,
  RefreshCw,
  Download,
  RotateCcw,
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

const Switch = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={cls(
      "relative inline-flex h-7 w-12 items-center rounded-full transition",
      checked ? "bg-blue-600" : "bg-slate-300"
    )}
  >
    <span
      className={cls(
        "inline-block h-5 w-5 transform rounded-full bg-white transition",
        checked ? "translate-x-6" : "translate-x-1"
      )}
    />
  </button>
);

export const Settings = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [saving, setSaving] = useState(false);

  const [platformSettings, setPlatformSettings] = useState({
    platformName: "E-Learning Portal",
    platformEmail: "admin@elearning.com",
    platformUrl: "https://elearning.com",
    supportEmail: "support@elearning.com",
  });

  const [emailTemplates, setEmailTemplates] = useState({
    welcomeEmail:
      "Welcome to E-Learning Portal! We're excited to have you on board.",
    courseEnrollment: "You have successfully enrolled in the course!",
  });

  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    courseUpdates: true,
    studentEnrollments: true,
    newMessages: false,
    weeklyReports: true,
  });

  const [security, setSecurity] = useState({
    twoFactorAuth: false,
    sessionTimeout: "30",
    passwordExpiry: "90",
    loginAttempts: "5",
  });

  const [backup, setBackup] = useState({
    autoBackup: true,
    frequency: "Weekly",
  });

  const backupList = useMemo(
    () => [
      { id: 1, date: "February 18, 2026", size: "84 MB" },
      { id: 2, date: "February 11, 2026", size: "79 MB" },
      { id: 3, date: "February 4, 2026", size: "75 MB" },
    ],
    []
  );

  const fakeSave = async (message = "Settings saved successfully") => {
    try {
      setSaving(true);
      await new Promise((resolve) => setTimeout(resolve, 700));
      toast.success(message);
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const saveGeneral = () => fakeSave("Platform settings saved successfully");
  const saveTemplates = () => fakeSave("Email templates saved successfully");
  const saveNotifications = () => fakeSave("Notification preferences saved");
  const saveSecurity = () => fakeSave("Security settings updated");
  const createBackup = () => fakeSave("New backup created successfully");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Settings
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage platform configuration, security, notifications and backups.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-600">
            <SettingsIcon className="h-4 w-4" />
            Admin Configuration Panel
          </div>
        </div>
      </div>

      {/* Tab Buttons */}
      <div className="flex flex-wrap gap-3">
        <TabButton
          active={activeTab === "general"}
          onClick={() => setActiveTab("general")}
          icon={SettingsIcon}
          label="General"
        />
        <TabButton
          active={activeTab === "notifications"}
          onClick={() => setActiveTab("notifications")}
          icon={Bell}
          label="Notifications"
        />
        <TabButton
          active={activeTab === "security"}
          onClick={() => setActiveTab("security")}
          icon={Shield}
          label="Security"
        />
        <TabButton
          active={activeTab === "backup"}
          onClick={() => setActiveTab("backup")}
          icon={Database}
          label="Backup"
        />
      </div>

      {/* GENERAL */}
      {activeTab === "general" && (
        <div className="space-y-6">
          {/* Platform info */}
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Platform Information
              </h2>
              <p className="text-sm text-slate-500">
                Configure basic portal details and contact information.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Platform Name
                </label>
                <input
                  value={platformSettings.platformName}
                  onChange={(e) =>
                    setPlatformSettings((prev) => ({
                      ...prev,
                      platformName: e.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Platform Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={platformSettings.platformEmail}
                    onChange={(e) =>
                      setPlatformSettings((prev) => ({
                        ...prev,
                        platformEmail: e.target.value,
                      }))
                    }
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Platform URL
                </label>
                <div className="relative">
                  <Globe className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={platformSettings.platformUrl}
                    onChange={(e) =>
                      setPlatformSettings((prev) => ({
                        ...prev,
                        platformUrl: e.target.value,
                      }))
                    }
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Support Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={platformSettings.supportEmail}
                    onChange={(e) =>
                      setPlatformSettings((prev) => ({
                        ...prev,
                        supportEmail: e.target.value,
                      }))
                    }
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 text-right">
              <button
                onClick={saveGeneral}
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
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Email templates */}
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Email Templates
              </h2>
              <p className="text-sm text-slate-500">
                Customize system-generated user emails.
              </p>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Welcome Email Template
                </label>
                <textarea
                  rows={4}
                  value={emailTemplates.welcomeEmail}
                  onChange={(e) =>
                    setEmailTemplates((prev) => ({
                      ...prev,
                      welcomeEmail: e.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Course Enrollment Email
                </label>
                <textarea
                  rows={4}
                  value={emailTemplates.courseEnrollment}
                  onChange={(e) =>
                    setEmailTemplates((prev) => ({
                      ...prev,
                      courseEnrollment: e.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="mt-6 text-right">
              <button
                onClick={saveTemplates}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Templates
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATIONS */}
      {activeTab === "notifications" && (
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Notification Preferences
            </h2>
            <p className="text-sm text-slate-500">
              Configure which updates and reports are enabled.
            </p>
          </div>

          <div className="space-y-5">
            {[
              {
                key: "emailNotifications",
                title: "Email Notifications",
                desc: "Receive important events via email",
              },
              {
                key: "courseUpdates",
                title: "Course Updates",
                desc: "Get notified when course content changes",
              },
              {
                key: "studentEnrollments",
                title: "Student Enrollments",
                desc: "Receive notifications when learners enroll",
              },
              {
                key: "newMessages",
                title: "New Messages",
                desc: "Get alerts for new communication messages",
              },
              {
                key: "weeklyReports",
                title: "Weekly Reports",
                desc: "Receive weekly performance summary reports",
              },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4"
              >
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
                </div>

                <Switch
                  checked={notifications[item.key]}
                  onChange={(value) =>
                    setNotifications((prev) => ({
                      ...prev,
                      [item.key]: value,
                    }))
                  }
                />
              </div>
            ))}
          </div>

          <div className="mt-6 text-right">
            <button
              onClick={saveNotifications}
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
                  <Save className="h-4 w-4" />
                  Save Preferences
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* SECURITY */}
      {activeTab === "security" && (
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Security Configuration
            </h2>
            <p className="text-sm text-slate-500">
              Manage authentication and account protection rules.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Two-Factor Authentication
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Require 2FA for admin access
                </p>
              </div>

              <Switch
                checked={security.twoFactorAuth}
                onChange={(value) =>
                  setSecurity((prev) => ({
                    ...prev,
                    twoFactorAuth: value,
                  }))
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Session Timeout (minutes)
                </label>
                <input
                  type="number"
                  value={security.sessionTimeout}
                  onChange={(e) =>
                    setSecurity((prev) => ({
                      ...prev,
                      sessionTimeout: e.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                />
                <p className="text-xs text-slate-500">
                  Auto logout after inactivity
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Password Expiry (days)
                </label>
                <input
                  type="number"
                  value={security.passwordExpiry}
                  onChange={(e) =>
                    setSecurity((prev) => ({
                      ...prev,
                      passwordExpiry: e.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                />
                <p className="text-xs text-slate-500">
                  Force reset after selected days
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Max Login Attempts
                </label>
                <input
                  type="number"
                  value={security.loginAttempts}
                  onChange={(e) =>
                    setSecurity((prev) => ({
                      ...prev,
                      loginAttempts: e.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                />
                <p className="text-xs text-slate-500">
                  Lock account after repeated failures
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 text-right">
            <button
              onClick={saveSecurity}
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
                  <Shield className="h-4 w-4" />
                  Save Security Settings
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* BACKUP */}
      {activeTab === "backup" && (
        <div className="space-y-6">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Database Backup
              </h2>
              <p className="text-sm text-slate-500">
                Manage automatic backups, restore points and backup generation.
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 rounded-3xl border border-blue-100 bg-blue-50 p-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Automatic Backups
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Last backup: February 18, 2026 at 3:00 AM
                  </p>
                </div>

                <Switch
                  checked={backup.autoBackup}
                  onChange={(value) =>
                    setBackup((prev) => ({
                      ...prev,
                      autoBackup: value,
                    }))
                  }
                />
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-700">
                  Backup Frequency
                </label>
                <div className="flex flex-wrap gap-3">
                  {["Daily", "Weekly", "Monthly"].map((item) => {
                    const active = backup.frequency === item;
                    return (
                      <button
                        key={item}
                        onClick={() =>
                          setBackup((prev) => ({
                            ...prev,
                            frequency: item,
                          }))
                        }
                        className={cls(
                          "rounded-2xl px-4 py-2.5 text-sm font-semibold transition",
                          active
                            ? "bg-blue-600 text-white"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Recent Backups
              </h2>
              <p className="text-sm text-slate-500">
                View available restore points and backup files.
              </p>
            </div>

            <div className="space-y-4">
              {backupList.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {item.date}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Backup Size: {item.size}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => toast.success(`Downloading backup: ${item.date}`)}
                      className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </button>

                    <button
                      onClick={() => toast.success(`Restore started for ${item.date}`)}
                      className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Restore
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 text-right">
              <button
                onClick={createBackup}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Database className="h-4 w-4" />
                    Create Backup Now
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

