import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { VisitDocumentation } from '@/types/documentation';
import { PatientInfo } from '@/types/caregiver';
import { CaregiverVisit } from '@/types/caregiver';
import { CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';

interface SummaryTabProps {
  documentation: VisitDocumentation;
  patient: PatientInfo;
  visit: CaregiverVisit;
  onComplete: () => void;
}

export function SummaryTab({ documentation, patient, visit, onComplete }: SummaryTabProps) {
  const completedTasks = documentation.tasks.filter(t => t.status === 'completed');
  const refusedTasks = documentation.tasks.filter(t => t.status === 'refused');
  const unableTasks = documentation.tasks.filter(t => t.status === 'unable');
  const pendingTasks = documentation.tasks.filter(t => t.status === 'pending');

  const vitalsEntered = Object.entries(documentation.vitals).filter(([key, value]) => 
    value !== undefined && !['temperatureUnit', 'bloodGlucoseFasting', 'weightUnit'].includes(key)
  );

  const hasRequiredData = completedTasks.length > 0 && vitalsEntered.length > 0;

  return (
    <div className="space-y-6 pb-32">
      <div>
        <h2 className="text-2xl font-bold mb-2">Visit Summary</h2>
        <p className="text-muted-foreground">
          Review all documentation before completing the visit
        </p>
      </div>

      {/* Overall Progress */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Overall Completion</h3>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <span>Tasks Completed</span>
              <span className="font-medium">{completedTasks.length} / {documentation.tasks.length}</span>
            </div>
            <Progress 
              value={documentation.tasks.length > 0 ? (completedTasks.length / documentation.tasks.length) * 100 : 0} 
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
            <div className="text-center">
              <p className="text-2xl font-bold text-success">{completedTasks.length}</p>
              <p className="text-sm text-muted-foreground">Completed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-warning">{refusedTasks.length}</p>
              <p className="text-sm text-muted-foreground">Refused</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-destructive">{unableTasks.length}</p>
              <p className="text-sm text-muted-foreground">Unable</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-muted-foreground">{pendingTasks.length}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Tasks Summary */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Tasks Completed</h3>
        {documentation.tasks.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No tasks recorded</p>
        ) : (
          <div className="space-y-3">
            {completedTasks.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-success mb-2 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Completed Tasks ({completedTasks.length})
                </h4>
                <ul className="space-y-1 ml-6">
                  {completedTasks.map(task => (
                    <li key={task.id} className="text-sm">• {task.name}</li>
                  ))}
                </ul>
              </div>
            )}
            {refusedTasks.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-warning mb-2 flex items-center gap-2">
                  <XCircle className="h-4 w-4" />
                  Refused Tasks ({refusedTasks.length})
                </h4>
                <ul className="space-y-2 ml-6">
                  {refusedTasks.map(task => (
                    <li key={task.id} className="text-sm">
                      • {task.name}
                      {task.note && (
                        <p className="text-xs text-muted-foreground ml-2">Reason: {task.note}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {unableTasks.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-destructive mb-2 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Unable to Complete ({unableTasks.length})
                </h4>
                <ul className="space-y-2 ml-6">
                  {unableTasks.map(task => (
                    <li key={task.id} className="text-sm">
                      • {task.name}
                      {task.note && (
                        <p className="text-xs text-muted-foreground ml-2">Reason: {task.note}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {pendingTasks.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Pending Tasks ({pendingTasks.length})
                </h4>
                <ul className="space-y-1 ml-6">
                  {pendingTasks.map(task => (
                    <li key={task.id} className="text-sm text-muted-foreground">• {task.name}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Vitals Summary */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Vitals Recorded</h3>
        {vitalsEntered.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No vitals recorded</p>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {documentation.vitals.bloodPressureSystolic && documentation.vitals.bloodPressureDiastolic && (
              <div>
                <p className="text-sm text-muted-foreground">Blood Pressure</p>
                <p className="font-medium">
                  {documentation.vitals.bloodPressureSystolic}/{documentation.vitals.bloodPressureDiastolic} mmHg
                  <Badge variant="secondary" className="ml-2 bg-success">✓</Badge>
                </p>
              </div>
            )}
            {documentation.vitals.heartRate && (
              <div>
                <p className="text-sm text-muted-foreground">Heart Rate</p>
                <p className="font-medium">
                  {documentation.vitals.heartRate} bpm
                  <Badge variant="secondary" className="ml-2 bg-success">✓</Badge>
                </p>
              </div>
            )}
            {documentation.vitals.temperature && (
              <div>
                <p className="text-sm text-muted-foreground">Temperature</p>
                <p className="font-medium">
                  {documentation.vitals.temperature}°{documentation.vitals.temperatureUnit}
                  <Badge variant="secondary" className="ml-2 bg-success">✓</Badge>
                </p>
              </div>
            )}
            {documentation.vitals.oxygenSaturation && (
              <div>
                <p className="text-sm text-muted-foreground">SpO2</p>
                <p className="font-medium">
                  {documentation.vitals.oxygenSaturation}%
                  <Badge variant="secondary" className="ml-2 bg-success">✓</Badge>
                </p>
              </div>
            )}
            {typeof documentation.vitals.painLevel === 'number' && (
              <div>
                <p className="text-sm text-muted-foreground">Pain Level</p>
                <p className="font-medium">
                  {documentation.vitals.painLevel}/10
                  <Badge variant="secondary" className="ml-2 bg-success">✓</Badge>
                </p>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Notes Summary */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Notes Summary</h3>
        {documentation.notes.trim() ? (
          <div>
            <p className="text-sm text-muted-foreground mb-2">
              {documentation.notes.split(' ').length} words
            </p>
            <p className="text-sm whitespace-pre-wrap">{documentation.notes}</p>
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">No notes added</p>
        )}
      </Card>

      {/* Photos Summary */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Photos</h3>
        {documentation.photos.length > 0 ? (
          <div>
            <p className="text-sm text-muted-foreground mb-4">
              {documentation.photos.length} photo(s) uploaded
            </p>
            <div className="grid grid-cols-4 gap-2">
              {documentation.photos.map(photo => (
                <div key={photo.id} className="relative aspect-square">
                  <img
                    src={photo.url}
                    alt={photo.caption}
                    className="w-full h-full object-cover rounded"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">No photos uploaded</p>
        )}
      </Card>

      {/* Time Tracking */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Time Tracking</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Check-in Time</p>
            <p className="font-medium">
              {visit.checkInTime?.toLocaleTimeString() || visit.startTime}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Current Time</p>
            <p className="font-medium">{new Date().toLocaleTimeString()}</p>
          </div>
        </div>
      </Card>

      {/* Completion Warning */}
      {!hasRequiredData && (
        <Card className="p-4 bg-warning/10 border-warning">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-warning mt-0.5" />
            <div>
              <p className="font-medium">Incomplete Documentation</p>
              <p className="text-sm text-muted-foreground mt-1">
                You must complete at least one task and record vitals before completing this visit.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button
          size="lg"
          className="flex-1 bg-success hover:bg-success/90"
          onClick={onComplete}
          disabled={!hasRequiredData}
        >
          Complete Visit
        </Button>
      </div>
    </div>
  );
}
