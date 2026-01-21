import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { SettingsSidebar } from '@/components/settings/SettingsSidebar';
import { MyProfile } from '@/components/settings/MyProfile';
import { AccountSecurity } from '@/components/settings/AccountSecurity';
import { Notifications } from '@/components/settings/Notifications';
import { Appearance } from '@/components/settings/Appearance';
import { UsersRoles } from '@/components/settings/UsersRoles';
import { PrivacyNotice } from '@/components/settings/PrivacyNotice';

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
        return <PrivacyNotice />;
      case 'users-roles':
        return <UsersRoles />;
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
