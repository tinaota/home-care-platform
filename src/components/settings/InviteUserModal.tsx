import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Mail, Loader2, Shield, Heart, Users as UsersIcon, AlertCircle } from 'lucide-react';

interface InviteUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type UserRole = 'coordinator' | 'caregiver' | 'patient';

const inviteSchema = z.object({
  email: z.string().email('Please enter a valid email address').max(255, 'Email must be less than 255 characters'),
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be less than 100 characters'),
});

export function InviteUserModal({ isOpen, onClose, onSuccess }: InviteUserModalProps) {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<Set<UserRole>>(new Set(['patient']));
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [nameError, setNameError] = useState('');

  const handleRoleToggle = (role: UserRole) => {
    const newRoles = new Set(selectedRoles);
    if (newRoles.has(role)) {
      newRoles.delete(role);
    } else {
      newRoles.add(role);
    }
    setSelectedRoles(newRoles);
  };

  const handleInvite = async () => {
    // Clear previous errors
    setEmailError('');
    setNameError('');

    // Validate input
    const validation = inviteSchema.safeParse({
      email: email.trim(),
      fullName: fullName.trim(),
    });

    if (!validation.success) {
      const errors = validation.error.flatten().fieldErrors;
      if (errors.email) setEmailError(errors.email[0]);
      if (errors.fullName) setNameError(errors.fullName[0]);
      return;
    }

    if (selectedRoles.size === 0) {
      toast({
        title: 'No Role Selected',
        description: 'Please select at least one role for the user',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);

      // Check for duplicate email
      const { data: existingProfile, error: checkError } = await supabase
        .from('profiles')
        .select('email')
        .eq('email', email.trim().toLowerCase())
        .maybeSingle();

      if (checkError) throw checkError;

      if (existingProfile) {
        setEmailError('This email is already registered in the system');
        setLoading(false);
        return;
      }

      // Create user with Supabase Auth
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password: Math.random().toString(36).slice(-12) + 'A1!', // Temporary password
        options: {
          data: {
            full_name: fullName.trim(),
          },
          emailRedirectTo: `${window.location.origin}/`,
        },
      });

      if (signUpError) throw signUpError;

      if (!authData.user) {
        throw new Error('Failed to create user');
      }

      // Assign roles to the user
      const roleInserts = Array.from(selectedRoles).map((role) => ({
        user_id: authData.user.id,
        role,
      }));

      const { error: rolesError } = await supabase.from('user_roles').insert(roleInserts);

      if (rolesError) throw rolesError;

      toast({
        title: 'User Invited',
        description: `Invitation sent to ${email}. They will receive an email to set their password.`,
      });

      // Reset form
      setEmail('');
      setFullName('');
      setEmailError('');
      setNameError('');
      setSelectedRoles(new Set(['patient']));
      onSuccess();
      onClose();
    } catch (error: any) {
      // Check for specific Supabase auth errors
      if (error.message?.includes('User already registered')) {
        setEmailError('This email is already registered');
      } else if (error.message?.includes('Invalid email')) {
        setEmailError('Please enter a valid email address');
      } else {
        toast({
          title: 'Invitation Failed',
          description: error.message || 'Failed to invite user',
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Invite New User
          </DialogTitle>
          <DialogDescription>
            Send an invitation to join the CareSync platform
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError('');
              }}
              disabled={loading}
              className={emailError ? 'border-destructive' : ''}
            />
            {emailError && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span>{emailError}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              type="text"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                setNameError('');
              }}
              disabled={loading}
              className={nameError ? 'border-destructive' : ''}
            />
            {nameError && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span>{nameError}</span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <Label>Assign Roles</Label>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                <Checkbox
                  id="role-coordinator"
                  checked={selectedRoles.has('coordinator')}
                  onCheckedChange={() => handleRoleToggle('coordinator')}
                  disabled={loading}
                />
                <label htmlFor="role-coordinator" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" />
                    <span className="font-medium">Coordinator</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Full system access and management
                  </p>
                </label>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                <Checkbox
                  id="role-caregiver"
                  checked={selectedRoles.has('caregiver')}
                  onCheckedChange={() => handleRoleToggle('caregiver')}
                  disabled={loading}
                />
                <label htmlFor="role-caregiver" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-secondary" />
                    <span className="font-medium">Caregiver</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Manage visits and patient care
                  </p>
                </label>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                <Checkbox
                  id="role-patient"
                  checked={selectedRoles.has('patient')}
                  onCheckedChange={() => handleRoleToggle('patient')}
                  disabled={loading}
                />
                <label htmlFor="role-patient" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <UsersIcon className="h-4 w-4" />
                    <span className="font-medium">Patient</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    View own care information
                  </p>
                </label>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} disabled={loading} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button onClick={handleInvite} disabled={loading} className="w-full sm:w-auto">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Send Invitation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
