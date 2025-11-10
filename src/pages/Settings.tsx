import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { SettingsSidebar } from '@/components/settings/SettingsSidebar';
import { MyProfile } from '@/components/settings/MyProfile';
import { AccountSecurity } from '@/components/settings/AccountSecurity';
import { Notifications } from '@/components/settings/Notifications';
import { Appearance } from '@/components/settings/Appearance';
import { UsersRoles } from '@/components/settings/UsersRoles';

export default function Settings() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState('profile');

  const renderSection = () => {
    switch (activeSection) {
      case 'profile':
        return <MyProfile />;
      case 'security':
        return <AccountSecurity />;
      case 'notifications':
        return <Notifications />;
      case 'appearance':
        return <Appearance />;
      case 'privacy':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold">Privacy</h2>
              <p className="text-muted-foreground">Manage your privacy and data settings</p>
            </div>
            <p className="text-muted-foreground">Privacy settings coming soon...</p>
          </div>
        );
      case 'general':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold">General Settings</h2>
              <p className="text-muted-foreground">Organization-wide configuration</p>
            </div>
            <p className="text-muted-foreground">General settings coming soon...</p>
          </div>
        );
      case 'care-config':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold">Care Configuration</h2>
              <p className="text-muted-foreground">Configure care delivery settings</p>
            </div>
            <p className="text-muted-foreground">Care configuration coming soon...</p>
          </div>
        );
      case 'users-roles':
        return <UsersRoles />;
      case 'integrations':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold">Integrations</h2>
              <p className="text-muted-foreground">Connect external services</p>
            </div>
            <p className="text-muted-foreground">Integrations coming soon...</p>
          </div>
        );
      case 'security-compliance':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold">Security & Compliance</h2>
              <p className="text-muted-foreground">Ensure data security and regulatory compliance</p>
            </div>
            <p className="text-muted-foreground">Security & compliance settings coming soon...</p>
          </div>
        );
      case 'help-center':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold">Help Center</h2>
              <p className="text-muted-foreground">Find answers and learn more</p>
            </div>
            <p className="text-muted-foreground">Help center coming soon...</p>
          </div>
        );
      case 'contact-support':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold">Contact Support</h2>
              <p className="text-muted-foreground">Get help from our support team</p>
            </div>
            <p className="text-muted-foreground">Contact support coming soon...</p>
          </div>
        );
      case 'about':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold">About CareSync</h2>
              <p className="text-muted-foreground">Version and system information</p>
            </div>
            <p className="text-muted-foreground">About page coming soon...</p>
          </div>
        );
      default:
        return <MyProfile />;
    }
  };

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row">
        <SettingsSidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          userRole={user.role}
        />
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-6 max-w-5xl">{renderSection()}</div>
        </div>
      </div>
    </DashboardLayout>
  );
}
