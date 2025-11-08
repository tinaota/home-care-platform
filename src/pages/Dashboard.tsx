import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Users, Calendar, Activity, FileText, Clock, CheckCircle } from 'lucide-react';

const statsByRole = {
  coordinator: [
    { label: 'Total Patients', value: '48', icon: Users, color: 'text-primary' },
    { label: 'Active Caregivers', value: '24', icon: Users, color: 'text-secondary' },
    { label: "Today's Visits", value: '12', icon: Calendar, color: 'text-success' },
    { label: 'Pending Documents', value: '7', icon: FileText, color: 'text-warning' },
  ],
  caregiver: [
    { label: 'My Patients', value: '8', icon: Users, color: 'text-primary' },
    { label: "Today's Visits", value: '4', icon: Calendar, color: 'text-secondary' },
    { label: 'Completed Tasks', value: '12', icon: CheckCircle, color: 'text-success' },
    { label: 'Hours This Week', value: '32', icon: Clock, color: 'text-warning' },
  ],
  patient: [
    { label: 'Care Team Members', value: '3', icon: Users, color: 'text-primary' },
    { label: 'Upcoming Visits', value: '5', icon: Calendar, color: 'text-secondary' },
    { label: 'Health Records', value: '24', icon: Activity, color: 'text-success' },
    { label: 'Unread Messages', value: '2', icon: FileText, color: 'text-warning' },
  ],
};

const titlesByRole = {
  coordinator: 'Care Coordinator Dashboard',
  caregiver: 'Caregiver Dashboard',
  patient: 'Patient Dashboard',
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect patients to their specific dashboard
  useEffect(() => {
    if (user?.role === 'patient') {
      navigate('/patient/dashboard', { replace: true });
    }
  }, [user, navigate]);

  if (!user) return null;

  const stats = statsByRole[user.role] || [];
  const dashboardTitle = titlesByRole[user.role] || 'Dashboard';

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-foreground">
            Welcome, {user.name}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">{dashboardTitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">{stat.label}</p>
                    <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-lg bg-muted ${stat.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              Activity feed coming soon...
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              Quick action buttons coming soon...
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
