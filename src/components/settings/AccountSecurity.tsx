import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Shield, Smartphone, Check, X, Monitor, Chrome, Key } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export function AccountSecurity() {
  const { toast } = useToast();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);

  const calculatePasswordStrength = (pwd: string) => {
    let strength = 0;
    if (pwd.length >= 8) strength += 25;
    if (pwd.length >= 12) strength += 25;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength += 25;
    if (/[0-9]/.test(pwd) && /[^a-zA-Z0-9]/.test(pwd)) strength += 25;
    return strength;
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pwd = e.target.value;
    setPassword(pwd);
    setPasswordStrength(calculatePasswordStrength(pwd));
  };

  const activeSessions = [
    { id: 1, device: 'Chrome on Windows', location: 'Springfield, IL', lastActive: '2 minutes ago', current: true },
    { id: 2, device: 'Safari on iPhone', location: 'Springfield, IL', lastActive: '1 hour ago', current: false },
    { id: 3, device: 'Chrome on MacBook', location: 'Chicago, IL', lastActive: '2 days ago', current: false },
  ];

  const loginHistory = [
    { date: '2024-01-10 09:23 AM', device: 'Chrome on Windows', location: 'Springfield, IL', status: 'success' },
    { date: '2024-01-09 08:45 AM', device: 'Safari on iPhone', location: 'Springfield, IL', status: 'success' },
    { date: '2024-01-08 02:15 PM', device: 'Chrome on Windows', location: 'Springfield, IL', status: 'success' },
    { date: '2024-01-08 01:30 AM', device: 'Unknown Device', location: 'Unknown', status: 'failed' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Account Security</h2>
        <p className="text-muted-foreground">Manage your account security settings</p>
      </div>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>Update your password to keep your account secure</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current Password</Label>
            <Input id="currentPassword" type="password" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <Input 
              id="newPassword" 
              type="password" 
              value={password}
              onChange={handlePasswordChange}
            />
            {password && (
              <div className="space-y-2">
                <Progress value={passwordStrength} className="h-2" />
                <p className="text-sm text-muted-foreground">
                  Password strength: {passwordStrength < 50 ? 'Weak' : passwordStrength < 75 ? 'Medium' : 'Strong'}
                </p>
              </div>
            )}
            <div className="text-sm text-muted-foreground space-y-1">
              <p className="font-medium">Password requirements:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>At least 8 characters long</li>
                <li>Contains uppercase and lowercase letters</li>
                <li>Contains numbers and special characters</li>
              </ul>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <Input id="confirmPassword" type="password" />
          </div>

          <Button>Update Password</Button>
        </CardContent>
      </Card>

      {/* Two-Factor Authentication */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Two-Factor Authentication
          </CardTitle>
          <CardDescription>Add an extra layer of security to your account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="font-medium">Enable 2FA</p>
              <p className="text-sm text-muted-foreground">
                Require a verification code in addition to your password
              </p>
            </div>
            <Switch checked={twoFactorEnabled} onCheckedChange={setTwoFactorEnabled} />
          </div>

          {twoFactorEnabled && (
            <div className="border-t pt-4 space-y-4">
              <Button variant="outline" className="gap-2">
                <Smartphone className="h-4 w-4" />
                Set Up Authenticator App
              </Button>
              <div>
                <p className="text-sm font-medium mb-2">Backup Codes</p>
                <Button variant="outline" size="sm">Generate Backup Codes</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>Active Sessions</CardTitle>
          <CardDescription>Manage devices where you're currently logged in</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Device</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeSessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Monitor className="h-4 w-4 text-muted-foreground" />
                      <span>{session.device}</span>
                      {session.current && <Badge variant="secondary">Current</Badge>}
                    </div>
                  </TableCell>
                  <TableCell>{session.location}</TableCell>
                  <TableCell>{session.lastActive}</TableCell>
                  <TableCell className="text-right">
                    {!session.current && (
                      <Button variant="ghost" size="sm">Revoke</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Login History */}
      <Card>
        <CardHeader>
          <CardTitle>Login History</CardTitle>
          <CardDescription>Recent login attempts to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date & Time</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loginHistory.map((login, idx) => (
                <TableRow key={idx}>
                  <TableCell>{login.date}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Chrome className="h-4 w-4 text-muted-foreground" />
                      {login.device}
                    </div>
                  </TableCell>
                  <TableCell>{login.location}</TableCell>
                  <TableCell>
                    {login.status === 'success' ? (
                      <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-200">
                        <Check className="h-3 w-3" />
                        Success
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="gap-1 bg-red-50 text-red-700 border-red-200">
                        <X className="h-3 w-3" />
                        Failed
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
