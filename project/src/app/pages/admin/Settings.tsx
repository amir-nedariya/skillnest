import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Switch } from '../../components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Settings as SettingsIcon, Bell, Shield, Database, Mail, Globe } from 'lucide-react';
import { toast } from 'sonner';

export const Settings: React.FC = () => {
  const [platformSettings, setPlatformSettings] = useState({
    platformName: 'E-Learning Portal',
    platformEmail: 'admin@elearning.com',
    platformUrl: 'https://elearning.com',
    supportEmail: 'support@elearning.com'
  });

  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    courseUpdates: true,
    studentEnrollments: true,
    newMessages: false,
    weeklyReports: true
  });

  const [security, setSecurity] = useState({
    twoFactorAuth: false,
    sessionTimeout: '30',
    passwordExpiry: '90',
    loginAttempts: '5'
  });

  const handleSavePlatformSettings = () => {
    toast.success('Platform settings saved successfully');
  };

  const handleSaveNotifications = () => {
    toast.success('Notification preferences saved');
  };

  const handleSaveSecurity = () => {
    toast.success('Security settings updated');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-1">Settings</h2>
        <p className="text-gray-600">Manage platform configuration and preferences</p>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="general">
            <SettingsIcon className="w-4 h-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="w-4 h-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="w-4 h-4 mr-2" />
            Security
          </TabsTrigger>
          <TabsTrigger value="backup">
            <Database className="w-4 h-4 mr-2" />
            Backup
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Platform Information</CardTitle>
              <CardDescription>
                Configure basic platform details and contact information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="platformName">Platform Name</Label>
                <Input
                  id="platformName"
                  value={platformSettings.platformName}
                  onChange={(e) => setPlatformSettings({ ...platformSettings, platformName: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="platformEmail">Platform Email</Label>
                <Input
                  id="platformEmail"
                  type="email"
                  value={platformSettings.platformEmail}
                  onChange={(e) => setPlatformSettings({ ...platformSettings, platformEmail: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="platformUrl">Platform URL</Label>
                <Input
                  id="platformUrl"
                  value={platformSettings.platformUrl}
                  onChange={(e) => setPlatformSettings({ ...platformSettings, platformUrl: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="supportEmail">Support Email</Label>
                <Input
                  id="supportEmail"
                  type="email"
                  value={platformSettings.supportEmail}
                  onChange={(e) => setPlatformSettings({ ...platformSettings, supportEmail: e.target.value })}
                />
              </div>

              <Button onClick={handleSavePlatformSettings}>
                Save Changes
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Email Templates</CardTitle>
              <CardDescription>
                Customize email notifications sent to users
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="welcomeEmail">Welcome Email Template</Label>
                <Textarea
                  id="welcomeEmail"
                  rows={4}
                  placeholder="Enter welcome email template..."
                  defaultValue="Welcome to E-Learning Portal! We're excited to have you on board."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="courseEnrollment">Course Enrollment Email</Label>
                <Textarea
                  id="courseEnrollment"
                  rows={4}
                  placeholder="Enter course enrollment email template..."
                  defaultValue="You have successfully enrolled in the course!"
                />
              </div>

              <Button>Save Templates</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Control which notifications you receive
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="emailNotifications">Email Notifications</Label>
                  <p className="text-sm text-gray-500">Receive email notifications for important events</p>
                </div>
                <Switch
                  id="emailNotifications"
                  checked={notifications.emailNotifications}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, emailNotifications: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="courseUpdates">Course Updates</Label>
                  <p className="text-sm text-gray-500">Get notified when courses are updated</p>
                </div>
                <Switch
                  id="courseUpdates"
                  checked={notifications.courseUpdates}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, courseUpdates: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="studentEnrollments">Student Enrollments</Label>
                  <p className="text-sm text-gray-500">Notify when students enroll in courses</p>
                </div>
                <Switch
                  id="studentEnrollments"
                  checked={notifications.studentEnrollments}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, studentEnrollments: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="newMessages">New Messages</Label>
                  <p className="text-sm text-gray-500">Get notified of new messages</p>
                </div>
                <Switch
                  id="newMessages"
                  checked={notifications.newMessages}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, newMessages: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="weeklyReports">Weekly Reports</Label>
                  <p className="text-sm text-gray-500">Receive weekly performance reports</p>
                </div>
                <Switch
                  id="weeklyReports"
                  checked={notifications.weeklyReports}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, weeklyReports: checked })}
                />
              </div>

              <Button onClick={handleSaveNotifications}>
                Save Preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Security Configuration</CardTitle>
              <CardDescription>
                Manage security and authentication settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="twoFactorAuth">Two-Factor Authentication</Label>
                  <p className="text-sm text-gray-500">Require 2FA for admin accounts</p>
                </div>
                <Switch
                  id="twoFactorAuth"
                  checked={security.twoFactorAuth}
                  onCheckedChange={(checked) => setSecurity({ ...security, twoFactorAuth: checked })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                <Input
                  id="sessionTimeout"
                  type="number"
                  value={security.sessionTimeout}
                  onChange={(e) => setSecurity({ ...security, sessionTimeout: e.target.value })}
                />
                <p className="text-xs text-gray-500">Automatically log out users after this period of inactivity</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="passwordExpiry">Password Expiry (days)</Label>
                <Input
                  id="passwordExpiry"
                  type="number"
                  value={security.passwordExpiry}
                  onChange={(e) => setSecurity({ ...security, passwordExpiry: e.target.value })}
                />
                <p className="text-xs text-gray-500">Force password change after this many days</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="loginAttempts">Max Login Attempts</Label>
                <Input
                  id="loginAttempts"
                  type="number"
                  value={security.loginAttempts}
                  onChange={(e) => setSecurity({ ...security, loginAttempts: e.target.value })}
                />
                <p className="text-xs text-gray-500">Lock account after this many failed login attempts</p>
              </div>

              <Button onClick={handleSaveSecurity}>
                Save Security Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Backup Settings */}
        <TabsContent value="backup" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Database Backup</CardTitle>
              <CardDescription>
                Manage database backups and restoration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="font-medium">Automatic Backups</p>
                  <p className="text-sm text-gray-600">Last backup: February 18, 2026 at 3:00 AM</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="space-y-2">
                <Label>Backup Frequency</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline">Daily</Button>
                  <Button>Weekly</Button>
                  <Button variant="outline">Monthly</Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Recent Backups</Label>
                <div className="space-y-2">
                  {['February 18, 2026', 'February 11, 2026', 'February 4, 2026'].map((date, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="text-sm font-medium">{date}</p>
                        <p className="text-xs text-gray-500">Size: {Math.floor(Math.random() * 100) + 50} MB</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">Download</Button>
                        <Button size="sm" variant="outline">Restore</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button className="w-full">
                <Database className="w-4 h-4 mr-2" />
                Create Backup Now
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
