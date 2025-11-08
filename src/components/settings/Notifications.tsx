import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Bell, Moon, Mail, Smartphone } from 'lucide-react';

export function Notifications() {
  const notificationTypes = [
    { id: 'visit-assigned', label: 'Visit Assigned', push: true, email: true, sms: false },
    { id: 'visit-reminder', label: 'Visit Reminder', push: true, email: false, sms: true },
    { id: 'visit-cancelled', label: 'Visit Cancelled', push: true, email: true, sms: true },
    { id: 'documentation-due', label: 'Documentation Due', push: true, email: true, sms: false },
    { id: 'new-message', label: 'New Message', push: true, email: false, sms: false },
    { id: 'patient-alert', label: 'Patient Alert', push: true, email: true, sms: true },
    { id: 'schedule-change', label: 'Schedule Change', push: true, email: true, sms: false },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Notifications</h2>
        <p className="text-muted-foreground">Manage how you receive notifications</p>
      </div>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
          <CardDescription>Choose how you want to be notified</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[300px]">Notification Type</TableHead>
                <TableHead className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Bell className="h-4 w-4" />
                    Push
                  </div>
                </TableHead>
                <TableHead className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </div>
                </TableHead>
                <TableHead className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Smartphone className="h-4 w-4" />
                    SMS
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {notificationTypes.map((type) => (
                <TableRow key={type.id}>
                  <TableCell className="font-medium">{type.label}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center">
                      <Checkbox defaultChecked={type.push} />
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center">
                      <Checkbox defaultChecked={type.email} />
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center">
                      <Checkbox defaultChecked={type.sms} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Do Not Disturb */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Moon className="h-5 w-5" />
            Do Not Disturb
          </CardTitle>
          <CardDescription>Set quiet hours when you don't want to be disturbed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="dnd">Enable Do Not Disturb</Label>
            <Switch id="dnd" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Input id="startTime" type="time" defaultValue="22:00" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <Input id="endTime" type="time" defaultValue="07:00" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Active Days</Label>
            <div className="flex gap-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <Button
                  key={day}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  {day}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox id="emergencyOverride" defaultChecked />
            <Label htmlFor="emergencyOverride" className="text-sm font-normal">
              Allow emergency notifications to override Do Not Disturb
            </Label>
          </div>
        </CardContent>
      </Card>

      {/* Email Digest */}
      <Card>
        <CardHeader>
          <CardTitle>Email Digest</CardTitle>
          <CardDescription>Receive a summary of your notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="digestFrequency">Frequency</Label>
            <Select defaultValue="daily">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="digestTime">Delivery Time</Label>
            <Input id="digestTime" type="time" defaultValue="08:00" />
          </div>
        </CardContent>
      </Card>

      {/* Notification Delivery */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Delivery</CardTitle>
          <CardDescription>Where should we send your notifications?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="notificationEmail">Email Address</Label>
            <div className="flex gap-2">
              <Input id="notificationEmail" type="email" defaultValue="john.doe@email.com" />
              <Button variant="outline">Verify</Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notificationPhone">SMS Number</Label>
            <div className="flex gap-2">
              <Input id="notificationPhone" type="tel" defaultValue="(555) 123-4567" />
              <Button variant="outline">Verify</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button>Save Preferences</Button>
      </div>
    </div>
  );
}
