import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Shield, Heart, User, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { UserRole } from '@/types/auth';

export function RoleSwitcher() {
  const { allRoles, activeRole, switchRole } = useAuth();
  const navigate = useNavigate();

  // Don't show if user has only one role
  if (allRoles.length <= 1) {
    return null;
  }

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'coordinator':
        return <Shield className="h-4 w-4" />;
      case 'caregiver':
        return <Heart className="h-4 w-4" />;
      case 'patient':
        return <User className="h-4 w-4" />;
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'coordinator':
        return 'Care Coordinator';
      case 'caregiver':
        return 'Caregiver';
      case 'patient':
        return 'Patient';
    }
  };

  const getRolePath = (role: UserRole) => {
    switch (role) {
      case 'coordinator':
        return '/dashboard';
      case 'caregiver':
        return '/my-schedule';
      case 'patient':
        return '/patient/dashboard';
    }
  };

  const handleRoleSwitch = (role: UserRole) => {
    switchRole(role);
    navigate(getRolePath(role));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          {getRoleIcon(activeRole!)}
          <span className="hidden md:inline">{getRoleLabel(activeRole!)}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Switch Role</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {allRoles.map((role) => (
          <DropdownMenuItem
            key={role}
            onClick={() => handleRoleSwitch(role)}
            className="flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2">
              {getRoleIcon(role)}
              <span>{getRoleLabel(role)}</span>
            </div>
            {activeRole === role && <Check className="h-4 w-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
