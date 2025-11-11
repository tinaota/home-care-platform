import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { AssignPatientsModal } from '@/components/user-management/AssignPatientsModal';
import { InviteUserModal } from './InviteUserModal';
import { UserPlus, Shield, Users as UsersIcon, Heart, UserCog, Mail } from 'lucide-react';
import { toast } from 'sonner';

type UserRole = 'coordinator' | 'caregiver' | 'patient';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  roles: UserRole[];
}

export function UsersRoles() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedCaregiver, setSelectedCaregiver] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, email, full_name, avatar_url');

      if (profilesError) throw profilesError;

      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role');

      if (rolesError) throw rolesError;

      const usersWithRoles = profiles.map((profile) => ({
        ...profile,
        roles: rolesData
          .filter((r) => r.user_id === profile.id)
          .map((r) => r.role as UserRole),
      }));

      setUsers(usersWithRoles);
    } catch (error: any) {
      toast.error('Failed to load users');
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const assignRole = async (userId: string, role: UserRole) => {
    try {
      setUpdating(userId);
      const { error } = await supabase
        .from('user_roles')
        .insert({ user_id: userId, role });

      if (error) throw error;

      toast.success(`Role assigned successfully`);
      fetchUsers();
    } catch (error: any) {
      toast.error('Failed to assign role');
      console.error('Error assigning role:', error);
    } finally {
      setUpdating(null);
    }
  };

  const removeRole = async (userId: string, role: UserRole) => {
    try {
      setUpdating(userId);
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role', role);

      if (error) throw error;

      toast.success(`Role removed successfully`);
      fetchUsers();
    } catch (error: any) {
      toast.error('Failed to remove role');
      console.error('Error removing role:', error);
    } finally {
      setUpdating(null);
    }
  };

  const sendPasswordReset = async (email: string, name: string) => {
    try {
      setUpdating(email);
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth`,
      });

      if (error) throw error;

      toast.success(`Password reset email sent to ${name}`);
    } catch (error: any) {
      toast.error('Failed to send password reset email');
      console.error('Error sending password reset:', error);
    } finally {
      setUpdating(null);
    }
  };

  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
      case 'coordinator':
        return 'default';
      case 'caregiver':
        return 'secondary';
      case 'patient':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'coordinator':
        return <Shield className="h-3 w-3" />;
      case 'caregiver':
        return <Heart className="h-3 w-3" />;
      case 'patient':
        return <UsersIcon className="h-3 w-3" />;
    }
  };

  const openAssignModal = (userId: string, userName: string) => {
    setSelectedCaregiver({ id: userId, name: userName });
    setAssignModalOpen(true);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Users & Roles</h2>
          <p className="text-muted-foreground">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Users & Roles</h2>
        <p className="text-muted-foreground">Manage user permissions and roles</p>
      </div>

      {/* All Users */}
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">All Users</h3>
            <Button size="sm" onClick={() => setInviteModalOpen(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Invite User
            </Button>
          </div>

          <div className="space-y-3">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-lg border bg-card"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <Avatar className="flex-shrink-0">
                    <AvatarImage src={user.avatar_url || ''} />
                    <AvatarFallback>
                      {user.full_name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{user.full_name}</p>
                    <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 flex-shrink-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {user.roles.map((role) => (
                      <Badge key={role} variant={getRoleBadgeVariant(role)} className="gap-1">
                        {getRoleIcon(role)}
                        <span className="hidden sm:inline">{role}</span>
                        <span className="sm:hidden">{role.charAt(0).toUpperCase()}</span>
                        <button
                          onClick={() => removeRole(user.id, role)}
                          disabled={updating === user.id}
                          className="ml-1 hover:text-destructive"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => sendPasswordReset(user.email, user.full_name)}
                    disabled={updating === user.email}
                    className="text-xs"
                    title="Send password reset email"
                  >
                    <Mail className="h-3 w-3 sm:mr-1" />
                    <span className="hidden sm:inline">Reset Password</span>
                  </Button>

                  <div className="flex flex-wrap items-center gap-2">
                    {!user.roles.includes('coordinator') && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => assignRole(user.id, 'coordinator')}
                        disabled={updating === user.id}
                        className="text-xs"
                      >
                        <Shield className="h-3 w-3 sm:mr-1" />
                        <span className="hidden sm:inline">Coordinator</span>
                      </Button>
                    )}

                    {!user.roles.includes('caregiver') && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => assignRole(user.id, 'caregiver')}
                        disabled={updating === user.id}
                        className="text-xs"
                      >
                        <Heart className="h-3 w-3 sm:mr-1" />
                        <span className="hidden sm:inline">Caregiver</span>
                      </Button>
                    )}

                    {!user.roles.includes('patient') && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => assignRole(user.id, 'patient')}
                        disabled={updating === user.id}
                        className="text-xs"
                      >
                        <UsersIcon className="h-3 w-3 sm:mr-1" />
                        <span className="hidden sm:inline">Patient</span>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Caregiver-Patient Assignments */}
      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold mb-1">Caregiver-Patient Assignments</h3>
            <p className="text-sm text-muted-foreground">
              Manage which caregivers are assigned to which patients
            </p>
          </div>

          <div className="space-y-3">
            {users
              .filter((user) => user.roles.includes('caregiver'))
              .map((caregiver) => (
                <div
                  key={caregiver.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border bg-card"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <Avatar className="flex-shrink-0">
                      <AvatarImage src={caregiver.avatar_url || ''} />
                      <AvatarFallback>
                        {caregiver.full_name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{caregiver.full_name}</p>
                      <p className="text-sm text-muted-foreground">Caregiver</p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openAssignModal(caregiver.id, caregiver.full_name)}
                    className="w-full sm:w-auto"
                  >
                    <UserCog className="h-4 w-4 mr-2" />
                    Assign Patients
                  </Button>
                </div>
              ))}
          </div>
        </div>
      </Card>

      {/* Role Descriptions */}
      <Card className="p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Role Descriptions</h3>

          <div className="grid gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span className="font-medium">Coordinator</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Full system access. Can manage users, schedules, patients, and view all data.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-secondary" />
                <span className="font-medium">Caregiver</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Can view assigned patients, manage visits, document care, and record vitals.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <UsersIcon className="h-4 w-4" />
                <span className="font-medium">Patient</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Can view their own schedule, care team, vitals, and documentation.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {selectedCaregiver && (
        <AssignPatientsModal
          isOpen={assignModalOpen}
          onClose={() => {
            setAssignModalOpen(false);
            fetchUsers();
          }}
          caregiverId={selectedCaregiver.id}
          caregiverName={selectedCaregiver.name}
        />
      )}

      <InviteUserModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        onSuccess={fetchUsers}
      />
    </div>
  );
}
