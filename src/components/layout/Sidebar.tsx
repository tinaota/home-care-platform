import { useState } from 'react';
import { NavLink } from '@/components/NavLink';
import { useAuth } from '@/contexts/AuthContext';
import {
  Home,
  Calendar,
  Users,
  UserCheck,
  Activity,
  FileText,
  BarChart,
  Mail,
  Settings,
  Clipboard,
  Book,
  User,
  Heart,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

const navigationByRole = {
  coordinator: [
    { title: 'Dashboard', path: '/dashboard', icon: Home },
    { title: 'Schedule', path: '/schedule', icon: Calendar },
    { title: 'Patients', path: '/patients', icon: Users },
    { title: 'Caregivers', path: '/caregivers', icon: UserCheck },
    { title: 'Vitals', path: '/vitals', icon: Activity },
    { title: 'Documentation', path: '/documentation', icon: FileText },
    { title: 'Reports', path: '/reports', icon: BarChart },
    { title: 'Users & Roles', path: '/admin/users', icon: Shield },
    { title: 'Messages', path: '/messages', icon: Mail },
    { title: 'Settings', path: '/settings', icon: Settings },
  ],
  caregiver: [
    { title: 'My Dashboard', path: '/dashboard', icon: Home },
    { title: 'My Schedule', path: '/my-schedule', icon: Calendar },
    { title: 'My Patients', path: '/patients', icon: Users },
    { title: 'Documentation', path: '/documentation', icon: Clipboard },
    { title: 'Messages', path: '/messages', icon: Mail },
    { title: 'Training', path: '/training', icon: Book },
    { title: 'Profile', path: '/profile', icon: User },
    { title: 'Settings', path: '/settings', icon: Settings },
  ],
  patient: [
    { title: 'My Dashboard', path: '/patient/dashboard', icon: Home },
    { title: 'My Care Schedule', path: '/patient/schedule', icon: Calendar },
    { title: 'My Health', path: '/patient/vitals', icon: Heart },
    { title: 'My Care Team', path: '/care-team', icon: Users },
    { title: 'Messages', path: '/messages', icon: Mail },
    { title: 'Resources', path: '/resources', icon: Book },
    { title: 'Settings', path: '/settings', icon: Settings },
  ],
};

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
}

export function Sidebar({ mobileOpen: externalMobileOpen, onMobileOpenChange }: SidebarProps = {}) {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [internalMobileOpen, setInternalMobileOpen] = useState(false);
  const isMobile = useIsMobile();

  // Use external control if provided, otherwise use internal state
  const mobileOpen = externalMobileOpen !== undefined ? externalMobileOpen : internalMobileOpen;
  const setMobileOpen = onMobileOpenChange || setInternalMobileOpen;

  if (!user) return null;

  const navigation = navigationByRole[user.role] || [];

  const NavigationContent = () => (
    <nav className="space-y-1 px-2">
      {navigation.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => isMobile && setMobileOpen(false)}
            className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
            activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
          >
            <Icon className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span>{item.title}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  // Mobile version
  if (isMobile) {
    return (
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-60 p-0">
          <div className="flex flex-col h-full py-4">
            <div className="flex-1 overflow-y-auto">
              <NavigationContent />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Desktop version
  return (
    <aside
      className={cn(
        'sticky top-16 h-[calc(100vh-4rem)] border-r bg-card transition-all duration-300 hidden md:block',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      <div className="flex flex-col h-full">
        <div className="flex-1 py-4 overflow-y-auto">
          <NavigationContent />
        </div>

        <div className="p-2 border-t">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-sidebar-accent transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
