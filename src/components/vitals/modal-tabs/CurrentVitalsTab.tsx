import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ArrowDown, ArrowUp, Minus, MessageSquare, FileText, User } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import type { PatientVitals } from '@/data/mockVitalsData';
import { cn } from '@/lib/utils';

interface CurrentVitalsTabProps {
  patient: PatientVitals;
}

export function CurrentVitalsTab({ patient }: CurrentVitalsTabProps) {
  const vitals = patient.latestVitals;

  const getVitalStatus = (vital: string, value: number): { status: string; color: string; comparison: string } => {
    if (vital === 'bp') {
      const systolic = patient.latestVitals.bloodPressureSystolic;
      if (systolic >= 180) return { status: 'HIGH ⚠️', color: 'destructive', comparison: '10 points from last reading' };
      if (systolic >= 140) return { status: 'ELEVATED', color: 'default', comparison: '5 points from last reading' };
      return { status: 'Normal ✓', color: 'default', comparison: '2 points from last reading' };
    }
    if (vital === 'hr') {
      if (value >= 100) return { status: 'ELEVATED', color: 'default', comparison: '8 bpm from last reading' };
      return { status: 'Normal ✓', color: 'default', comparison: '3 bpm from last reading' };
    }
    if (vital === 'temp') {
      if (value >= 100.4) return { status: 'HIGH ⚠️', color: 'destructive', comparison: '2.5°F from last reading' };
      return { status: 'Normal ✓', color: 'default', comparison: '0.2°F from last reading' };
    }
    if (vital === 'spo2') {
      if (value <= 90) return { status: 'LOW ⚠️', color: 'destructive', comparison: '5% from last reading' };
      return { status: 'Normal ✓', color: 'default', comparison: '1% from last reading' };
    }
    return { status: 'Normal ✓', color: 'default', comparison: 'Stable' };
  };

  const getSparklineData = () => {
    return patient.vitalHistory.slice(-7).map((reading, i) => ({
      value: reading.bloodPressureSystolic,
      index: i
    }));
  };

  const formatTimeAgo = (date: Date) => {
    const hours = Math.floor((Date.now() - date.getTime()) / 3600000);
    if (hours < 1) return `${Math.floor((Date.now() - date.getTime()) / 60000)} minutes ago`;
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  const vitalCards = [
    {
      name: 'Blood Pressure',
      value: `${vitals.bloodPressureSystolic}/${vitals.bloodPressureDiastolic}`,
      unit: 'mmHg',
      status: getVitalStatus('bp', vitals.bloodPressureSystolic),
      trend: patient.trend,
    },
    {
      name: 'Heart Rate',
      value: vitals.heartRate.toString(),
      unit: 'bpm',
      status: getVitalStatus('hr', vitals.heartRate),
      trend: patient.trend,
    },
    {
      name: 'Temperature',
      value: vitals.temperature.toFixed(1),
      unit: '°F',
      status: getVitalStatus('temp', vitals.temperature),
      trend: patient.trend,
    },
    {
      name: 'Oxygen Saturation',
      value: vitals.oxygenSaturation.toString(),
      unit: '%',
      status: getVitalStatus('spo2', vitals.oxygenSaturation),
      trend: patient.trend,
    },
    {
      name: 'Respiratory Rate',
      value: vitals.respiratoryRate?.toString() || 'N/A',
      unit: 'breaths/min',
      status: { status: 'Normal ✓', color: 'default', comparison: 'Stable' },
      trend: 'stable' as const,
    },
    {
      name: 'Weight',
      value: vitals.weight?.toString() || 'N/A',
      unit: 'lbs',
      status: { status: 'Normal ✓', color: 'default', comparison: 'Stable' },
      trend: 'stable' as const,
    },
    {
      name: 'Blood Glucose',
      value: vitals.bloodGlucose?.toString() || 'N/A',
      unit: 'mg/dL',
      status: { status: 'Normal ✓', color: 'default', comparison: 'Stable' },
      trend: 'stable' as const,
    },
    {
      name: 'Pain Level',
      value: vitals.painLevel?.toString() || 'N/A',
      unit: '/10',
      status: { status: 'Mild', color: 'default', comparison: 'Down from last visit' },
      trend: 'down' as const,
    },
  ];

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return <ArrowUp className="h-4 w-4 text-red-600" />;
    if (trend === 'down') return <ArrowDown className="h-4 w-4 text-green-600" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {vitalCards.map((vital) => (
          <Card key={vital.name} className="p-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-lg">{vital.name}</h3>
                <Badge variant={vital.status.color as any} className="text-xs">
                  {vital.status.status}
                </Badge>
              </div>
              
              <div className="flex items-baseline gap-2">
                <span className={cn(
                  "text-4xl font-bold",
                  vital.status.color === 'destructive' ? 'text-destructive' : 'text-foreground'
                )}>
                  {vital.value}
                </span>
                <span className="text-lg text-muted-foreground">{vital.unit}</span>
              </div>

              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                {getTrendIcon(vital.trend)}
                <span>{vital.status.comparison}</span>
              </div>

              <div className="text-xs text-muted-foreground">
                Recorded {formatTimeAgo(vitals.recordedAt)}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {vitals.recordedBy.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs text-muted-foreground">{vitals.recordedBy.name}</span>
              </div>

              {/* Sparkline chart */}
              {vital.name === 'Blood Pressure' && (
                <div className="h-12 -mx-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={getSparklineData()}>
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Caregiver Notes */}
      {vitals.notes && (
        <Card className="p-4">
          <h3 className="font-semibold mb-2">Caregiver Notes</h3>
          <p className="text-sm text-muted-foreground">{vitals.notes}</p>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1">
          <MessageSquare className="h-4 w-4 mr-2" />
          Message Care Team
        </Button>
        <Button variant="outline" className="flex-1">
          <FileText className="h-4 w-4 mr-2" />
          Add Coordinator Note
        </Button>
        <Button variant="outline" className="flex-1">
          <User className="h-4 w-4 mr-2" />
          View Full Patient Profile
        </Button>
      </div>
    </div>
  );
}
