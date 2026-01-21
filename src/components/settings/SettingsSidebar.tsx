import React from 'react';
import { cn } from '@/lib/utils';
import { User, Shield, Bell, Palette, Lock, Settings as SettingsIcon, Users, Plug, FileText, HelpCircle, MessageSquare, Info } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useIsMobile } from '@/hooks/use-mobile';

interface SettingsSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  userRole: 'patient' | 'caregiver' | 'coordinator' | 'admin';
}

export function SettingsSidebar({ activeSection, onSectionChange, userRole }: SettingsSidebarProps) {
  const isAdminOrCoordinator = userRole === 'admin' || userRole === 'coordinator';
  const isMobile = useIsMobile();

  const personalSettings = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'security', label: 'Account Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'privacy', label: 'Privacy', icon: Lock },
  ];

  const organizationSettings = [
    { id: 'users-roles', label: 'Users & Roles', icon: Users },
    // Commented out until implemented:
    // { id: 'general', label: 'General', icon: SettingsIcon },
    // { id: 'care-config', label: 'Care Configuration', icon: FileText },
    // { id: 'integrations', label: 'Integrations', icon: Plug },
    // { id: 'security-compliance', label: 'Security & Compliance', icon: Shield },
  ];

  const helpSupport = [
    // Commented out until implemented:
    // { id: 'help-center', label: 'Help Center', icon: HelpCircle },
    // { id: 'contact-support', label: 'Contact Support', icon: MessageSquare },
    // { id: 'about', label: 'About CareSync', icon: Info },
  ];

  const allSettings = [
    ...personalSettings,
    ...(isAdminOrCoordinator ? organizationSettings : []),
    ...helpSupport,
  ];

  // Mobile version - dropdown select
  if (isMobile) {
    return (
      <div className="mb-4">
        <Select value={activeSection} onValueChange={onSectionChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select setting" />
          </SelectTrigger>
          <SelectContent>
            {allSettings.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  // Desktop version - sidebar
  return (
    <aside className="w-[280px] border-r bg-card h-full overflow-y-auto">
      <div className="p-4 space-y-6">
        {/* Personal Settings */}
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Personal Settings</h3>
          <nav className="space-y-1">
            {personalSettings.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onSectionChange(item.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors',
                    activeSection === item.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted text-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Organization Settings - Admin/Coordinator Only */}
        {isAdminOrCoordinator && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Organization Settings</h3>
            <nav className="space-y-1">
              {organizationSettings.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSectionChange(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors',
                      activeSection === item.id
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted text-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* Help & Support - Only show if there are items */}
        {helpSupport.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Help & Support</h3>
            <nav className="space-y-1">
              {helpSupport.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSectionChange(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors',
                      activeSection === item.id
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted text-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </div>
    </aside>
  );
}
