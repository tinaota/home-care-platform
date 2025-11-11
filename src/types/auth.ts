export type UserRole = 'coordinator' | 'caregiver' | 'patient';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  allRoles: UserRole[];
  activeRole: UserRole | null;
  switchRole: (role: UserRole) => void;
}
