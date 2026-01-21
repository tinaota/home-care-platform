import React, { createContext, useContext, useState, useEffect } from 'react';
import { User as SupabaseUser, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { User, UserRole, AuthContextType } from '@/types/auth';
import { useSessionTimeout } from '@/hooks/useSessionTimeout';
import { toast } from 'sonner';
import { logAuthEvent } from '@/services/auditLog';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [allRoles, setAllRoles] = useState<UserRole[]>([]);
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);

  useEffect(() => {
    let mounted = true;

    // Set a timeout to prevent infinite loading
    const loadingTimeout = setTimeout(() => {
      if (mounted) {
        console.error('Loading timeout - forcing loading to false');
        setLoading(false);
        setUser(null);
      }
    }, 10000); // 10 second timeout

    const fetchUserProfile = async (userId: string) => {
      try {
        // Fetch profile
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (!mounted) return;

        if (profileError) {
          console.error('Profile fetch error:', profileError);
          setUser(null);
          setLoading(false);
          return;
        }

        if (!profile) {
          console.error('No profile found for user:', userId);
          setUser(null);
          setLoading(false);
          return;
        }

        // Fetch user roles (all of them)
        const { data: rolesData, error: roleError } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', userId);

        if (!mounted) return;

        if (roleError) {
          console.error('Role fetch error:', roleError);
          console.error('Failed to fetch role, forcing logout');
          await supabase.auth.signOut();
          setUser(null);
          setLoading(false);
          return;
        }

        const userRoles = (rolesData?.map(r => r.role) as UserRole[]) || [];
        const primaryRole = userRoles[0] || 'patient';
        console.log('Setting user with roles:', userRoles, 'for user:', userId);

        setAllRoles(userRoles);
        setActiveRole(primaryRole);
        setUser({
          id: userId,
          email: profile.email,
          name: profile.full_name,
          role: primaryRole,
        });
      } catch (error) {
        console.error('Profile fetch error:', error);
        setUser(null);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    // Check existing session first
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    }).catch((error) => {
      console.error('Session check error:', error);
      if (mounted) {
        setLoading(false);
      }
    });

    // Set up auth listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);

        // Defer Supabase calls to prevent deadlock
        if (session?.user) {
          setTimeout(() => {
            fetchUserProfile(session.user.id);
          }, 0);
        } else {
          setUser(null);
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      clearTimeout(loadingTimeout);
      subscription.unsubscribe();
    };
  }, []);

  // HIPAA Compliance: Automatic session timeout after 15 minutes of inactivity
  useSessionTimeout({
    timeout: 15 * 60 * 1000, // 15 minutes
    warningTime: 2 * 60 * 1000, // 2 minute warning
    onTimeout: async () => {
      if (user) {
        await logout();
        toast.error('Session expired', {
          description: 'You have been logged out due to inactivity for security reasons.',
        });
      }
    },
    onWarning: () => {
      // Warning toast is shown by the hook itself
    },
  });

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        // HIPAA Audit: Log failed login attempt
        await logAuthEvent({
          userEmail: email,
          action: 'LOGIN_FAILED',
          success: false,
          errorMessage: error.message,
        });
        return false;
      }

      // HIPAA Audit: Log successful login
      if (data.user) {
        await logAuthEvent({
          userId: data.user.id,
          userEmail: email,
          action: 'LOGIN',
          success: true,
        });
      }

      return !!data.session;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = async () => {
    // HIPAA Audit: Log logout event
    if (user) {
      await logAuthEvent({
        userId: user.id,
        userEmail: user.email,
        action: 'LOGOUT',
        success: true,
      });
    }

    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  const forceSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.clear();
    setUser(null);
    setSession(null);
    setLoading(false);
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="h-16 w-16 rounded-lg bg-primary flex items-center justify-center mb-4 mx-auto animate-pulse">
            <span className="text-primary-foreground font-bold text-2xl">CS</span>
          </div>
          <p className="text-muted-foreground mb-4">Loading...</p>
          <button
            onClick={forceSignOut}
            className="text-sm text-muted-foreground hover:text-foreground underline"
          >
            Having trouble? Sign out and try again
          </button>
        </div>
      </div>
    );
  }

  const switchRole = (role: UserRole) => {
    if (allRoles.includes(role)) {
      setActiveRole(role);
      if (user) {
        setUser({ ...user, role });
      }
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated: !!user,
      allRoles,
      activeRole,
      switchRole
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
