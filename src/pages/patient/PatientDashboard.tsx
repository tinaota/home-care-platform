import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  mockPatientProfile, 
  mockPatientVisits, 
  mockPatientVitals, 
  mockRecentActivity,
  getVisitCaregiver 
} from '@/data/mockPatientData';
import { 
  Calendar, 
  Heart, 
  Bell, 
  MessageSquare, 
  Phone, 
  AlertCircle,
  Video,
  CheckCircle,
  FileText,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  ArrowRightLeft,
  Pill
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

export default function PatientDashboard() {
  const navigate = useNavigate();
  const [expandedActivity, setExpandedActivity] = useState<string | null>(null);

  const upcomingVisits = mockPatientVisits
    .filter(v => v.status === 'upcoming')
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const latestVitals = mockPatientVitals[0];
  const previousVitals = mockPatientVitals[1];

  const getTrend = (current: number, previous: number) => {
    if (current === previous) return { icon: ArrowRightLeft, text: 'Stable', color: 'text-muted-foreground' };
    if (current < previous) return { icon: TrendingDown, text: 'Lower than last time', color: 'text-success' };
    return { icon: TrendingUp, text: 'Higher than last time', color: 'text-warning' };
  };

  const nextVisit = upcomingVisits[0];
  const nextVisitCaregiver = nextVisit ? getVisitCaregiver(nextVisit.id) : null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, {mockPatientProfile.name.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with your care
          </p>
          <p className="text-sm text-muted-foreground">
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 width */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upcoming Visits */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-bold">My Upcoming Visits</h2>
                </div>
                <Button variant="link" onClick={() => navigate('/patient/schedule')}>
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>

              {nextVisit && nextVisitCaregiver ? (
                <div className="space-y-4">
                  {/* Next Visit - Highlighted */}
                  <Card className="p-6 bg-primary/5 border-2 border-primary">
                    <Badge className="mb-3">NEXT VISIT</Badge>
                    <div className="space-y-4">
                      <div>
                        <p className="text-2xl font-bold mb-1">
                          {nextVisit.date.toDateString() === new Date().toDateString() 
                            ? `Today at ${nextVisit.startTime}` 
                            : `${format(nextVisit.date, 'EEEE, MMM d')} at ${nextVisit.startTime}`}
                        </p>
                        <Badge variant="secondary">{nextVisit.visitType}</Badge>
                        <span className="text-sm text-muted-foreground ml-2">
                          {Math.floor(nextVisit.duration / 60)}h {nextVisit.duration % 60}m
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <Avatar className="h-20 w-20">
                          <AvatarFallback className="text-2xl">{nextVisitCaregiver.initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="text-lg font-bold">{nextVisitCaregiver.name}</h3>
                          <Badge variant="outline" className="mt-1">{nextVisitCaregiver.credentials}</Badge>
                          <p className="text-sm text-muted-foreground mt-1">
                            {nextVisitCaregiver.languages.join(', ')}
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Message
                        </Button>
                      </div>

                      <div className="flex gap-2">
                        <Button onClick={() => navigate(`/patient/visit/${nextVisit.id}`)}>
                          View Details
                        </Button>
                        <Button variant="outline">
                          Request Changes
                        </Button>
                      </div>
                    </div>
                  </Card>

                  {/* Following Visits */}
                  {upcomingVisits.slice(1, 4).map(visit => {
                    const caregiver = getVisitCaregiver(visit.id);
                    return (
                      <Card key={visit.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => navigate(`/patient/visit/${visit.id}`)}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback>{caregiver?.initials}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">
                                {format(visit.date, 'EEE, MMM d')} at {visit.startTime}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {caregiver?.name} • {visit.visitType}
                              </p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">View</Button>
                        </div>
                      </Card>
                    );
                  })}

                  <Button variant="outline" className="w-full" onClick={() => navigate('/patient/schedule')}>
                    See Full Schedule
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No upcoming visits scheduled</p>
                </div>
              )}
            </Card>

            {/* Recent Activity Feed */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-6">
                <Bell className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-bold">Recent Activity</h2>
              </div>

              <div className="space-y-4">
                {mockRecentActivity.map(activity => {
                  const icons = {
                    check: CheckCircle,
                    heart: Heart,
                    message: MessageSquare,
                    file: FileText
                  };
                  const Icon = icons[activity.icon as keyof typeof icons];

                  return (
                    <div key={activity.id} className="flex gap-3 pb-4 border-b last:border-0">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                        </p>
                        {activity.details && expandedActivity === activity.id && (
                          <p className="text-sm text-muted-foreground mt-2 p-2 bg-muted/50 rounded">
                            {activity.details}
                          </p>
                        )}
                        {activity.details && (
                          <Button
                            variant="link"
                            size="sm"
                            className="p-0 h-auto mt-1"
                            onClick={() => setExpandedActivity(
                              expandedActivity === activity.id ? null : activity.id
                            )}
                          >
                            {expandedActivity === activity.id ? 'Show less' : 'Show details'}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <Button variant="link" className="w-full mt-4">
                View All Activity
              </Button>
            </Card>
          </div>

          {/* Right Column - 1/3 width */}
          <div className="space-y-6">
            {/* Health Summary */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-bold">My Health Summary</h2>
                </div>
                <Button variant="link" size="sm" onClick={() => navigate('/patient/vitals')}>
                  View Full
                </Button>
              </div>

              {/* Latest Vitals */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="space-y-1">
                  <p className="text-2xl font-bold">
                    {latestVitals.bloodPressureSystolic}/{latestVitals.bloodPressureDiastolic}
                  </p>
                  <p className="text-xs text-muted-foreground">Blood Pressure</p>
                  <div className="flex items-center gap-1 text-xs text-success">
                    <CheckCircle className="h-3 w-3" />
                    Normal
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-2xl font-bold">{latestVitals.heartRate}</p>
                  <p className="text-xs text-muted-foreground">Heart Rate (bpm)</p>
                  <div className="flex items-center gap-1 text-xs text-success">
                    <CheckCircle className="h-3 w-3" />
                    Normal
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-2xl font-bold">{latestVitals.temperature}°F</p>
                  <p className="text-xs text-muted-foreground">Temperature</p>
                  <div className="flex items-center gap-1 text-xs text-success">
                    <CheckCircle className="h-3 w-3" />
                    Normal
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-2xl font-bold">{latestVitals.oxygenSaturation}%</p>
                  <p className="text-xs text-muted-foreground">SpO2</p>
                  <div className="flex items-center gap-1 text-xs text-success">
                    <CheckCircle className="h-3 w-3" />
                    Normal
                  </div>
                </div>
              </div>

              <p className="text-xs text-muted-foreground mb-4">
                Recorded {formatDistanceToNow(latestVitals.date, { addSuffix: true })} during visit
              </p>

              {/* Current Medications */}
              <div className="pt-4 border-t">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Pill className="h-4 w-4" />
                  Current Medications
                </h3>
                <div className="space-y-2">
                  {mockPatientProfile.medications.slice(0, 3).map((med, idx) => (
                    <div key={idx} className="text-sm">
                      <p className="font-medium">{med.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {med.dosage} • {med.frequency}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Quick Actions */}
            <Card className="p-6">
              <h2 className="font-bold mb-4">Quick Actions</h2>
              <div className="space-y-2">
                <Button className="w-full justify-start" variant="default">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Message My Coordinator
                </Button>
                <Button className="w-full justify-start" variant="secondary">
                  <Phone className="h-4 w-4 mr-2" />
                  Contact My Caregiver
                </Button>
                <Button className="w-full justify-start" variant="secondary">
                  <Calendar className="h-4 w-4 mr-2" />
                  Request Visit Change
                </Button>
                <Button className="w-full justify-start text-warning border-warning" variant="outline">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Report an Issue
                </Button>
                <Button className="w-full justify-start" variant="secondary">
                  <Video className="h-4 w-4 mr-2" />
                  Access Telehealth
                </Button>
              </div>
            </Card>

            {/* Reminders */}
            <Card className="p-4 bg-primary/5 border-primary">
              <div className="flex items-start gap-3">
                <Pill className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Medication Reminder</p>
                  <p className="text-sm text-muted-foreground">
                    Take Lisinopril at 8:00 PM
                  </p>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6">×</Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
