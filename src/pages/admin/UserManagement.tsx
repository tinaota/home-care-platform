import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { logAuditEvent } from '@/services/auditLog';
import { Loader2, Users, Shield } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface UserWithRole {
    id: string;
    email: string;
    name: string;
    role: 'patient' | 'caregiver' | 'coordinator';
    created_at: string;
}

export default function UserManagement() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [users, setUsers] = useState<UserWithRole[]>([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState<string | null>(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            // Fetch all users with their roles
            const { data: profiles, error: profilesError } = await supabase
                .from('profiles')
                .select('id, email, name, created_at');

            if (profilesError) throw profilesError;

            // Fetch roles for all users
            const { data: roles, error: rolesError } = await supabase
                .from('user_roles')
                .select('user_id, role');

            if (rolesError) throw rolesError;

            // Combine profiles with roles
            const usersWithRoles = profiles?.map(profile => {
                const userRole = roles?.find(r => r.user_id === profile.id);
                return {
                    ...profile,
                    role: userRole?.role || 'patient',
                };
            }) || [];

            setUsers(usersWithRoles);
        } catch (error: any) {
            console.error('Error fetching users:', error);
            toast({
                title: 'Error',
                description: 'Failed to load users',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId: string, newRole: string) => {
        setUpdating(userId);

        try {
            // Update role in database
            const { error } = await supabase
                .from('user_roles')
                .update({ role: newRole })
                .eq('user_id', userId);

            if (error) throw error;

            // Log the role change for HIPAA compliance
            const updatedUser = users.find(u => u.id === userId);
            await logAuditEvent({
                userId: user!.id,
                userEmail: user!.email,
                userRole: user!.role,
                action: 'UPDATE',
                resourceType: 'USER',
                resourceId: userId,
                metadata: {
                    action: 'role_change',
                    old_role: updatedUser?.role,
                    new_role: newRole,
                    target_user_email: updatedUser?.email,
                },
                success: true,
            });

            toast({
                title: 'Role Updated',
                description: `User role changed to ${newRole}`,
            });

            // Refresh users list
            await fetchUsers();
        } catch (error: any) {
            console.error('Error updating role:', error);
            toast({
                title: 'Error',
                description: error.message || 'Failed to update role',
                variant: 'destructive',
            });

            // Log failed attempt
            await logAuditEvent({
                userId: user!.id,
                userEmail: user!.email,
                userRole: user!.role,
                action: 'UPDATE',
                resourceType: 'USER',
                resourceId: userId,
                metadata: { action: 'role_change', error: error.message },
                success: false,
                errorMessage: error.message,
            });
        } finally {
            setUpdating(null);
        }
    };

    const getRoleBadgeVariant = (role: string) => {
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

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <Shield className="h-8 w-8 text-primary" />
                <div>
                    <h2 className="text-3xl font-bold">User Management</h2>
                    <p className="text-muted-foreground">Manage user roles and permissions</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        All Users
                    </CardTitle>
                    <CardDescription>
                        View and update user roles. Changes are logged for HIPAA compliance.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Current Role</TableHead>
                                <TableHead>Change Role</TableHead>
                                <TableHead>Joined</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((userItem) => (
                                <TableRow key={userItem.id}>
                                    <TableCell className="font-medium">
                                        {userItem.name || 'No name'}
                                    </TableCell>
                                    <TableCell>{userItem.email}</TableCell>
                                    <TableCell>
                                        <Badge variant={getRoleBadgeVariant(userItem.role)}>
                                            {userItem.role}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Select
                                            value={userItem.role}
                                            onValueChange={(value) => handleRoleChange(userItem.id, value)}
                                            disabled={updating === userItem.id || userItem.id === user?.id}
                                        >
                                            <SelectTrigger className="w-[180px]">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="patient">Patient</SelectItem>
                                                <SelectItem value="caregiver">Caregiver</SelectItem>
                                                <SelectItem value="coordinator">Coordinator</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {updating === userItem.id && (
                                            <Loader2 className="h-4 w-4 animate-spin ml-2 inline" />
                                        )}
                                        {userItem.id === user?.id && (
                                            <p className="text-xs text-muted-foreground mt-1">
                                                Cannot change your own role
                                            </p>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {new Date(userItem.created_at).toLocaleDateString()}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {users.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                            No users found
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
