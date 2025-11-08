import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Shield, User, Users as UsersIcon, Mail, Calendar, UserCheck } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { AssignPatientsModal } from '@/components/user-management/AssignPatientsModal';

type UserRole = 'coordinator' | 'caregiver' | 'patient';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
  roles: UserRole[];
}

export default function UserManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedCaregiver, setSelectedCaregiver] = useState<{ id: string; name: string } | null>(null);

  // Redirect if not coordinator
  if (user?.role !== 'coordinator') {
    return <Navigate to="/dashboard" replace />;
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select(`
          id,
          email,
          full_name,
          created_at,
          user_roles (role)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedUsers: UserProfile[] = profiles.map((profile: any) => ({
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        created_at: profile.created_at,
        roles: profile.user_roles?.map((r: any) => r.role) || [],
      }));

      setUsers(formattedUsers);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch users',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const assignRole = async (userId: string, role: UserRole) => {
    try {
      setUpdating(userId);

      // Check if user already has this role
      const user = users.find(u => u.id === userId);
      if (user?.roles.includes(role)) {
        toast({
          title: 'Info',
          description: 'User already has this role',
        });
        return;
      }

      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: role,
        });

      if (error) throw error;

      toast({
        title: 'Success',
        description: `Role ${role} assigned successfully`,
      });

      // Refresh users list
      fetchUsers();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to assign role',
        variant: 'destructive',
      });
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

      toast({
        title: 'Success',
        description: `Role ${role} removed successfully`,
      });

      // Refresh users list
      fetchUsers();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to remove role',
        variant: 'destructive',
      });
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
        return <User className="h-3 w-3" />;
      case 'patient':
        return <UsersIcon className="h-3 w-3" />;
      default:
        return null;
    }
  };

  const openAssignModal = (caregiverId: string, caregiverName: string) => {
    setSelectedCaregiver({ id: caregiverId, name: caregiverName });
    setAssignModalOpen(true);
  };

  const caregivers = users.filter(u => u.roles.includes('caregiver'));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground mt-2">
            Assign roles to users and manage permissions
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Users</CardTitle>
            <CardDescription>
              Assign coordinator, caregiver, or patient roles to users
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading users...</div>
            ) : users.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No users found</div>
            ) : (
              <div className="space-y-4">
                {users.map((userProfile) => (
                  <div
                    key={userProfile.id}
                    className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-accent/5 transition-colors"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">{userProfile.full_name}</h3>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            {userProfile.email}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 ml-13">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          Joined {new Date(userProfile.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 ml-13">
                        {userProfile.roles.length > 0 ? (
                          userProfile.roles.map((role) => (
                            <Badge
                              key={role}
                              variant={getRoleBadgeVariant(role)}
                              className="flex items-center gap-1"
                            >
                              {getRoleIcon(role)}
                              <span className="capitalize">{role}</span>
                              <button
                                onClick={() => removeRole(userProfile.id, role)}
                                disabled={updating === userProfile.id}
                                className="ml-1 hover:text-destructive transition-colors"
                                title="Remove role"
                              >
                                ×
                              </button>
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-muted-foreground">No roles assigned</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Select
                        disabled={updating === userProfile.id}
                        onValueChange={(value) => assignRole(userProfile.id, value as UserRole)}
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue placeholder="Assign role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="coordinator">Coordinator</SelectItem>
                          <SelectItem value="caregiver">Caregiver</SelectItem>
                          <SelectItem value="patient">Patient</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5" />
              Caregiver-Patient Assignments
            </CardTitle>
            <CardDescription>
              Assign patients to caregivers for ongoing care
            </CardDescription>
          </CardHeader>
          <CardContent>
            {caregivers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No caregivers available. Assign the caregiver role to users first.
              </div>
            ) : (
              <div className="space-y-3">
                {caregivers.map((caregiver) => (
                  <div
                    key={caregiver.id}
                    className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-accent/5 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{caregiver.full_name}</h3>
                        <p className="text-sm text-muted-foreground">{caregiver.email}</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openAssignModal(caregiver.id, caregiver.full_name)}
                    >
                      <UsersIcon className="h-4 w-4 mr-2" />
                      Assign Patients
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Role Descriptions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground">Coordinator</h4>
                <p className="text-sm text-muted-foreground">
                  Full access to manage schedules, patients, caregivers, and all system settings
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground">Caregiver</h4>
                <p className="text-sm text-muted-foreground">
                  Can view assigned visits, document care, and access patient information
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <UsersIcon className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground">Patient</h4>
                <p className="text-sm text-muted-foreground">
                  Can view their own care schedule, health data, and communicate with care team
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {selectedCaregiver && (
        <AssignPatientsModal
          isOpen={assignModalOpen}
          onClose={() => {
            setAssignModalOpen(false);
            setSelectedCaregiver(null);
          }}
          caregiverId={selectedCaregiver.id}
          caregiverName={selectedCaregiver.name}
        />
      )}
    </DashboardLayout>
  );
}
