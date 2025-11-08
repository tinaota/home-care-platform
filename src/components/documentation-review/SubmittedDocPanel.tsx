import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { VisitDocumentation } from '@/types/documentation-review';
import { Check, X, Ban, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubmittedDocPanelProps {
  documentation: VisitDocumentation;
}

export function SubmittedDocPanel({ documentation }: SubmittedDocPanelProps) {
  const [activeTab, setActiveTab] = useState('overview');

  const getTaskIcon = (status: string) => {
    if (status === 'completed') return <Check className="w-5 h-5 text-green-600" />;
    if (status === 'refused') return <X className="w-5 h-5 text-yellow-600" />;
    return <Ban className="w-5 h-5 text-orange-600" />;
  };

  const getVitalStatus = (value: number, field: string) => {
    // Simple logic for demo - in real app would use patient-specific ranges
    if (field === 'blood_pressure_systolic') {
      if (value >= 180) return { status: 'Abnormal', color: 'text-destructive' };
      if (value >= 140) return { status: 'Borderline', color: 'text-yellow-600' };
      return { status: 'Normal', color: 'text-green-600' };
    }
    return { status: 'Normal', color: 'text-green-600' };
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
      <TabsList className="w-full justify-start border-b rounded-none h-auto p-0">
        <TabsTrigger value="overview" className="rounded-none">
          Overview
        </TabsTrigger>
        <TabsTrigger value="vitals" className="rounded-none">
          Vitals
        </TabsTrigger>
        <TabsTrigger value="observations" className="rounded-none">
          Observations & Notes
        </TabsTrigger>
        <TabsTrigger value="photos" className="rounded-none">
          Photos
        </TabsTrigger>
      </TabsList>

      <div className="p-6">
        <TabsContent value="overview" className="mt-0 space-y-6">
          {/* Visit Timeline */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Visit Timeline</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Check-in</span>
                    <Check className="w-4 h-4 text-green-600" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {documentation.check_in_time} • {documentation.check_in_method?.toUpperCase()}
                  </p>
                  <p className="text-xs text-muted-foreground">{documentation.check_in_location}</p>
                </div>
                <Badge variant="secondary">On time</Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <span className="font-medium">Visit Duration</span>
                  <p className="text-sm text-muted-foreground">
                    {documentation.actual_duration} minutes (Scheduled: {documentation.scheduled_duration} min)
                  </p>
                </div>
                <Check className="w-5 h-5 text-green-600" />
              </div>

              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Check-out</span>
                    <Check className="w-4 h-4 text-green-600" />
                  </div>
                  <p className="text-sm text-muted-foreground">{documentation.check_out_time}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Care Tasks Completed */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Care Tasks Completed</h3>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="p-3 text-left text-sm">Task</th>
                    <th className="p-3 text-left text-sm">Status</th>
                    <th className="p-3 text-left text-sm">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {documentation.care_tasks.map((task) => (
                    <tr key={task.id} className="border-t">
                      <td className="p-3">{task.task_name}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {getTaskIcon(task.status)}
                          <span className="capitalize">{task.status}</span>
                        </div>
                      </td>
                      <td className="p-3 text-sm text-muted-foreground">{task.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="vitals" className="mt-0 space-y-4">
          <h3 className="font-semibold text-lg">Vitals Recorded</h3>

          {documentation.vitals ? (
            <div className="grid grid-cols-2 gap-4">
              {documentation.vitals.blood_pressure_systolic && (
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Blood Pressure</p>
                  <p className="text-2xl font-bold">
                    {documentation.vitals.blood_pressure_systolic}/
                    {documentation.vitals.blood_pressure_diastolic}
                  </p>
                  <p
                    className={cn(
                      'text-sm font-medium',
                      getVitalStatus(documentation.vitals.blood_pressure_systolic, 'blood_pressure_systolic')
                        .color
                    )}
                  >
                    {getVitalStatus(documentation.vitals.blood_pressure_systolic, 'blood_pressure_systolic').status}
                  </p>
                  {documentation.vitals.trends?.map((trend, idx) =>
                    trend.field === 'Blood Pressure' ? (
                      <p key={idx} className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        {trend.direction === 'up' ? (
                          <TrendingUp className="w-3 h-3 text-red-500" />
                        ) : (
                          <TrendingDown className="w-3 h-3 text-green-500" />
                        )}
                        {trend.change} points from last visit
                      </p>
                    ) : null
                  )}
                </div>
              )}

              {documentation.vitals.heart_rate && (
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Heart Rate</p>
                  <p className="text-2xl font-bold">{documentation.vitals.heart_rate} bpm</p>
                  <p className="text-sm font-medium text-green-600">Normal</p>
                </div>
              )}

              {documentation.vitals.temperature && (
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Temperature</p>
                  <p className="text-2xl font-bold">{documentation.vitals.temperature}°F</p>
                  <p className="text-sm font-medium text-green-600">Normal</p>
                </div>
              )}

              {documentation.vitals.oxygen_saturation && (
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">SpO2</p>
                  <p className="text-2xl font-bold">{documentation.vitals.oxygen_saturation}%</p>
                  <p className="text-sm font-medium text-green-600">Normal</p>
                </div>
              )}

              {documentation.vitals.pain_level !== undefined && (
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Pain Level</p>
                  <p className="text-2xl font-bold">{documentation.vitals.pain_level}/10</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-muted-foreground">No vitals recorded for this visit</p>
          )}

          <Button variant="outline" className="w-full">
            View Vitals History
          </Button>
        </TabsContent>

        <TabsContent value="observations" className="mt-0 space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-3">Caregiver Notes</h3>
            <div className="p-4 bg-muted rounded-lg">
              <p className="whitespace-pre-wrap text-sm">{documentation.observations}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {documentation.observations.split(' ').length} words
              </p>
            </div>
          </div>

          {documentation.behavioral_observations && (
            <div>
              <h3 className="font-semibold text-lg mb-3">Behavioral Observations</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Mood</p>
                  <p className="font-medium">{documentation.behavioral_observations.mood}</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Mobility</p>
                  <p className="font-medium">{documentation.behavioral_observations.mobility}</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Cognitive</p>
                  <p className="font-medium">{documentation.behavioral_observations.cognitive}</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Appetite</p>
                  <p className="font-medium">{documentation.behavioral_observations.appetite}</p>
                </div>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="photos" className="mt-0">
          <h3 className="font-semibold text-lg mb-4">Photos</h3>

          {documentation.photos.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {documentation.photos.map((photo) => (
                <div key={photo.id} className="border rounded-lg overflow-hidden">
                  <img src={photo.url} alt={photo.caption} className="w-full h-48 object-cover" />
                  <div className="p-3">
                    <p className="font-medium text-sm">{photo.caption}</p>
                    <div className="flex items-center justify-between mt-2">
                      <Badge variant="secondary">{photo.category}</Badge>
                      <p className="text-xs text-muted-foreground">{photo.timestamp}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">No photos uploaded for this visit</p>
          )}
        </TabsContent>
      </div>
    </Tabs>
  );
}
