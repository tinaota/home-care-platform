import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Calendar, Activity, FileText, Clock, CheckCircle, Plus, Send, Eye, ClipboardList } from 'lucide-react';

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

const recentActivityByRole = {
  coordinator: [
    { id: 1, action: 'New patient registered', detail: 'John Smith added to system', time: '5 min ago', icon: Users, link: '/patients' },
    { id: 2, action: 'Visit completed', detail: 'Sarah Johnson - Daily Check', time: '15 min ago', icon: CheckCircle, link: '/schedule' },
    { id: 3, action: 'Documentation pending', detail: '3 visits awaiting review', time: '1 hour ago', icon: FileText, link: '/documentation-review' },
    { id: 4, action: 'Caregiver availability updated', detail: 'Mike Chen updated schedule', time: '2 hours ago', icon: Calendar, link: '/schedule' },
  ],
  caregiver: [
    { id: 1, action: 'Visit completed', detail: 'Sarah Johnson - Daily Check', time: '15 min ago', icon: CheckCircle, link: '/schedule' },
    { id: 2, action: 'New message', detail: 'From Care Coordinator', time: '30 min ago', icon: Send, link: '/messages' },
    { id: 3, action: 'Visit reminder', detail: 'Upcoming visit in 1 hour', time: '45 min ago', icon: Clock, link: '/schedule' },
    { id: 4, action: 'Task completed', detail: 'Medication administration recorded', time: '2 hours ago', icon: ClipboardList, link: '/documentation' },
  ],
  patient: [
    { id: 1, action: 'Vitals recorded', detail: 'Blood pressure and heart rate', time: '2 hours ago', icon: Activity, link: '/patient/vitals' },
    { id: 2, action: 'Visit completed', detail: 'Daily check by Sarah', time: '2 hours ago', icon: CheckCircle, link: '/patient/schedule' },
    { id: 3, action: 'New message', detail: 'From your care team', time: '3 hours ago', icon: Send, link: '/messages' },
    { id: 4, action: 'Upcoming visit', detail: 'Tomorrow at 10:00 AM', time: '1 day ago', icon: Calendar, link: '/patient/schedule' },
  ],
};

const quickActionsByRole = {
  coordinator: [
    { label: 'Schedule Visit', icon: Calendar, action: '/schedule', variant: 'default' as const },
    { label: 'Add Patient', icon: Plus, action: '/patients', variant: 'default' as const },
    { label: 'Review Docs', icon: FileText, action: '/documentation-review', variant: 'secondary' as const },
    { label: 'Send Message', icon: Send, action: '/messages', variant: 'secondary' as const },
  ],
  caregiver: [
    { label: 'View Schedule', icon: Calendar, action: '/schedule', variant: 'default' as const },
    { label: 'My Patients', icon: Users, action: '/patients', variant: 'default' as const },
    { label: 'Record Vitals', icon: Activity, action: '/vitals', variant: 'secondary' as const },
    { label: 'Messages', icon: Send, action: '/messages', variant: 'secondary' as const },
  ],
  patient: [
    { label: 'My Schedule', icon: Calendar, action: '/patient/schedule', variant: 'default' as const },
    { label: 'Health Records', icon: Activity, action: '/patient/vitals', variant: 'default' as const },
    { label: 'Care Team', icon: Users, action: '/patient/care-team', variant: 'secondary' as const },
    { label: 'Messages', icon: Send, action: '/messages', variant: 'secondary' as const },
  ],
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
  const recentActivity = recentActivityByRole[user.role] || [];
  const quickActions = quickActionsByRole[user.role] || [];

  return (
    <DashboardLayout>
      <div className="space-y-6 md:space-y-8">
        <div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
            Welcome, {user.name}
          </h1>
          <p className="text-muted-foreground mt-2 text-base md:text-lg">{dashboardTitle}</p>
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
            <div className="space-y-4">
              {recentActivity.map((activity) => {
                const Icon = activity.icon;
                return (
                  <button
                    key={activity.id}
                    onClick={() => navigate(activity.link)}
                    className="w-full flex items-start gap-3 pb-4 border-b border-border last:border-0 last:pb-0 hover:bg-accent/50 -mx-2 px-2 py-2 rounded-lg transition-colors text-left"
                  >
                    <div className="p-2 rounded-lg bg-muted">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{activity.action}</p>
                      <p className="text-sm text-muted-foreground truncate">{activity.detail}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={action.label}
                    variant={action.variant}
                    className="h-auto py-4 flex-col gap-2"
                    onClick={() => navigate(action.action)}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-sm">{action.label}</span>
                  </Button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
