import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import type { PatientVitals } from '@/data/mockVitalsData';

interface AlertsTabProps {
  patient: PatientVitals;
}

export function AlertsTab({ patient }: AlertsTabProps) {
  const formatTimeAgo = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 60) return `${minutes} minutes ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  const formatDateTime = (date: Date) => {
    return `${date.toLocaleDateString()} at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  // Calculate statistics
  const last30Days = new Date();
  last30Days.setDate(last30Days.getDate() - 30);
  const recentAlerts = patient.alerts.filter(a => a.triggeredAt >= last30Days);
  const criticalCount = recentAlerts.filter(a => a.severity === 'critical').length;
  const concerningCount = recentAlerts.filter(a => a.severity === 'concerning').length;
  const resolvedCount = recentAlerts.filter(a => a.response?.status === 'resolved').length;
  const avgResponseTime = '12 minutes'; // Mock data

  return (
    <div className="space-y-6">
      {/* Alert Statistics */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-4">
          <h4 className="text-sm font-medium text-muted-foreground mb-1">Total Alerts</h4>
          <p className="text-2xl font-bold">{recentAlerts.length}</p>
          <p className="text-xs text-muted-foreground mt-1">Last 30 days</p>
        </Card>

        <Card className="p-4">
          <h4 className="text-sm font-medium text-muted-foreground mb-1">Critical</h4>
          <p className="text-2xl font-bold text-destructive">{criticalCount}</p>
          <p className="text-xs text-muted-foreground mt-1">Requiring immediate attention</p>
        </Card>

        <Card className="p-4">
          <h4 className="text-sm font-medium text-muted-foreground mb-1">Concerning</h4>
          <p className="text-2xl font-bold text-yellow-600">{concerningCount}</p>
          <p className="text-xs text-muted-foreground mt-1">Needs monitoring</p>
        </Card>

        <Card className="p-4">
          <h4 className="text-sm font-medium text-muted-foreground mb-1">Avg Response Time</h4>
          <p className="text-2xl font-bold">{avgResponseTime}</p>
          <p className="text-xs text-muted-foreground mt-1">Resolution rate: {Math.round((resolvedCount / recentAlerts.length) * 100)}%</p>
        </Card>
      </div>

      {/* Alert Timeline */}
      <div>
        <h3 className="font-semibold text-lg mb-4">Alert History</h3>
        
        {patient.alerts.length === 0 ? (
          <Card className="p-8 text-center">
            <CheckCircle className="h-12 w-12 mx-auto text-green-600 mb-3" />
            <h4 className="font-medium mb-1">No Alerts</h4>
            <p className="text-sm text-muted-foreground">
              This patient has no recorded alerts in their history.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {patient.alerts.map((alert) => (
              <Card
                key={alert.id}
                className={`p-4 border-l-4 ${
                  alert.severity === 'critical'
                    ? 'border-l-destructive bg-destructive/5'
                    : 'border-l-yellow-600 bg-yellow-50 dark:bg-yellow-900/10'
                }`}
              >
                <div className="space-y-3">
                  {/* Alert Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      {alert.severity === 'critical' ? (
                        <div className="rounded-full bg-destructive/10 p-2">
                          <AlertTriangle className="h-5 w-5 text-destructive" />
                        </div>
                      ) : (
                        <div className="rounded-full bg-yellow-100 dark:bg-yellow-900/30 p-2">
                          <AlertTriangle className="h-5 w-5 text-yellow-600" />
                        </div>
                      )}
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={alert.severity === 'critical' ? 'destructive' : 'outline'}>
                            {alert.severity.toUpperCase()}
                          </Badge>
                          <h4 className="font-semibold">{alert.vital}</h4>
                        </div>
                        <p className="text-2xl font-bold mb-1">{alert.value}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDateTime(alert.triggeredAt)} ({formatTimeAgo(alert.triggeredAt)})
                        </p>
                      </div>
                    </div>

                    {alert.response && (
                      <Badge
                        variant={alert.response.status === 'resolved' ? 'outline' : 'secondary'}
                        className={
                          alert.response.status === 'resolved'
                            ? 'border-green-600 text-green-600'
                            : 'border-yellow-600 text-yellow-600'
                        }
                      >
                        {alert.response.status === 'resolved' ? (
                          <>
                            <CheckCircle className="h-3 w-3 mr-1" />
                            RESOLVED
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3 mr-1" />
                            MONITORING
                          </>
                        )}
                      </Badge>
                    )}
                  </div>

                  {/* Recorded By */}
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {alert.recordedBy.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-muted-foreground">
                      Recorded by {alert.recordedBy.name}
                    </span>
                  </div>

                  {/* Alert Details */}
                  <div className="bg-background/50 p-3 rounded-md">
                    <h5 className="text-sm font-medium mb-1">Details</h5>
                    <p className="text-sm text-muted-foreground">{alert.details}</p>
                  </div>

                  {/* Coordinator Response */}
                  {alert.response && (
                    <div className="bg-background/50 p-3 rounded-md space-y-2">
                      <h5 className="text-sm font-medium">Coordinator Response</h5>
                      
                      <div>
                        <p className="text-xs text-muted-foreground">Who was notified:</p>
                        <p className="text-sm">{alert.response.notified}</p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">Actions taken:</p>
                        <p className="text-sm">{alert.response.actionsTaken}</p>
                      </div>

                      {alert.response.resolution && (
                        <div>
                          <p className="text-xs text-muted-foreground">Resolution:</p>
                          <p className="text-sm text-green-600">{alert.response.resolution}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Add Response Button (if no response yet) */}
                  {!alert.response && (
                    <div className="pt-2">
                      <Button variant="outline" size="sm">
                        Add Coordinator Note
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add Note Section */}
      {patient.alerts.length > 0 && (
        <Card className="p-4">
          <h4 className="font-semibold mb-3">Add Follow-up Note</h4>
          <Textarea
            placeholder="Add a follow-up note about this patient's alerts..."
            className="mb-3"
            rows={3}
          />
          <Button>Submit Note</Button>
        </Card>
      )}
    </div>
  );
}
