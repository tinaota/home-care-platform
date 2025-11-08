import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { VisitDocumentation, VitalAlert } from '@/types/documentation';
import { AlertTriangle, CheckCircle, Info, Smile, Meh, Frown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VitalsTabProps {
  documentation: VisitDocumentation;
  setDocumentation: (doc: VisitDocumentation | ((prev: VisitDocumentation) => VisitDocumentation)) => void;
}

export function VitalsTab({ documentation, setDocumentation }: VitalsTabProps) {
  const [alertDialog, setAlertDialog] = useState<VitalAlert | null>(null);

  const updateVital = (field: keyof VisitDocumentation['vitals'], value: any) => {
    setDocumentation(prev => ({
      ...prev,
      vitals: { ...prev.vitals, [field]: value }
    }));
  };

  const validateBloodPressure = (systolic?: number, diastolic?: number) => {
    if (!systolic || !diastolic) return null;

    if (systolic >= 140 || diastolic >= 90) {
      return {
        field: 'Blood Pressure',
        value: `${systolic}/${diastolic} mmHg`,
        severity: 'critical' as const,
        message: 'This is significantly higher than normal range (<120/<80)'
      };
    } else if (systolic < 90 || diastolic < 60) {
      return {
        field: 'Blood Pressure',
        value: `${systolic}/${diastolic} mmHg`,
        severity: 'critical' as const,
        message: 'This is significantly lower than normal range'
      };
    } else if (systolic >= 120 || diastolic >= 80) {
      return {
        field: 'Blood Pressure',
        value: `${systolic}/${diastolic} mmHg`,
        severity: 'borderline' as const,
        message: 'Pre-hypertension detected'
      };
    }
    return null;
  };

  const validateHeartRate = (hr?: number) => {
    if (!hr) return null;
    if (hr < 50) {
      return {
        field: 'Heart Rate',
        value: `${hr} bpm`,
        severity: 'critical' as const,
        message: 'Heart rate is critically low'
      };
    } else if (hr > 110) {
      return {
        field: 'Heart Rate',
        value: `${hr} bpm`,
        severity: 'critical' as const,
        message: 'Heart rate is critically high'
      };
    } else if (hr < 60 || hr > 100) {
      return {
        field: 'Heart Rate',
        value: `${hr} bpm`,
        severity: 'concerning' as const,
        message: 'Heart rate is outside normal range (60-100 bpm)'
      };
    }
    return null;
  };

  const validateTemperature = (temp?: number, unit: 'F' | 'C' = 'F') => {
    if (!temp) return null;
    const tempF = unit === 'C' ? (temp * 9/5) + 32 : temp;
    
    if (tempF > 100.4 || tempF < 97.0) {
      return {
        field: 'Temperature',
        value: `${temp}°${unit}`,
        severity: 'critical' as const,
        message: tempF > 100.4 ? 'Fever detected' : 'Temperature is too low'
      };
    } else if (tempF > 99.0 && tempF <= 100.4) {
      return {
        field: 'Temperature',
        value: `${temp}°${unit}`,
        severity: 'borderline' as const,
        message: 'Slight elevation in temperature'
      };
    }
    return null;
  };

  const validateOxygen = (spo2?: number) => {
    if (!spo2) return null;
    if (spo2 < 90) {
      return {
        field: 'Oxygen Saturation',
        value: `${spo2}%`,
        severity: 'critical' as const,
        message: 'CRITICAL - Notify coordinator immediately'
      };
    } else if (spo2 < 95) {
      return {
        field: 'Oxygen Saturation',
        value: `${spo2}%`,
        severity: 'concerning' as const,
        message: 'Oxygen saturation is below normal range (>95%)'
      };
    }
    return null;
  };

  const handleBlur = (field: string) => {
    let alert: VitalAlert | null = null;

    switch (field) {
      case 'bloodPressure':
        alert = validateBloodPressure(
          documentation.vitals.bloodPressureSystolic,
          documentation.vitals.bloodPressureDiastolic
        );
        break;
      case 'heartRate':
        alert = validateHeartRate(documentation.vitals.heartRate);
        break;
      case 'temperature':
        alert = validateTemperature(
          documentation.vitals.temperature,
          documentation.vitals.temperatureUnit
        );
        break;
      case 'oxygenSaturation':
        alert = validateOxygen(documentation.vitals.oxygenSaturation);
        break;
    }

    if (alert) {
      setAlertDialog(alert);
    }
  };

  const getStatusIcon = (field: string) => {
    let alert: VitalAlert | null = null;

    switch (field) {
      case 'bloodPressure':
        alert = validateBloodPressure(
          documentation.vitals.bloodPressureSystolic,
          documentation.vitals.bloodPressureDiastolic
        );
        break;
      case 'heartRate':
        alert = validateHeartRate(documentation.vitals.heartRate);
        break;
      case 'temperature':
        alert = validateTemperature(
          documentation.vitals.temperature,
          documentation.vitals.temperatureUnit
        );
        break;
      case 'oxygenSaturation':
        alert = validateOxygen(documentation.vitals.oxygenSaturation);
        break;
    }

    if (!alert) return <CheckCircle className="h-5 w-5 text-success" />;
    if (alert.severity === 'critical') return <AlertTriangle className="h-5 w-5 text-destructive" />;
    if (alert.severity === 'concerning') return <AlertTriangle className="h-5 w-5 text-warning" />;
    return <Info className="h-5 w-5 text-muted-foreground" />;
  };

  const getPainIcon = (level: number) => {
    if (level <= 3) return <Smile className="h-6 w-6 text-success" />;
    if (level <= 6) return <Meh className="h-6 w-6 text-warning" />;
    return <Frown className="h-6 w-6 text-destructive" />;
  };

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h2 className="text-2xl font-bold mb-2">Record Patient Vitals</h2>
        <p className="text-muted-foreground">
          Enter all vital signs. Alert will be sent for abnormal values.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Blood Pressure */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <Label className="text-base font-semibold">Blood Pressure (mmHg)</Label>
                <p className="text-xs text-muted-foreground mt-1">Normal: &lt;120/&lt;80</p>
              </div>
              {(documentation.vitals.bloodPressureSystolic || documentation.vitals.bloodPressureDiastolic) && 
                getStatusIcon('bloodPressure')}
            </div>
            <div className="flex gap-3 items-center">
              <Input
                type="number"
                placeholder="120"
                value={documentation.vitals.bloodPressureSystolic || ''}
                onChange={(e) => updateVital('bloodPressureSystolic', e.target.value ? Number(e.target.value) : undefined)}
                onBlur={() => handleBlur('bloodPressure')}
              />
              <span className="text-lg font-bold">/</span>
              <Input
                type="number"
                placeholder="80"
                value={documentation.vitals.bloodPressureDiastolic || ''}
                onChange={(e) => updateVital('bloodPressureDiastolic', e.target.value ? Number(e.target.value) : undefined)}
                onBlur={() => handleBlur('bloodPressure')}
              />
            </div>
          </Card>

          {/* Heart Rate */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <Label className="text-base font-semibold">Heart Rate (bpm)</Label>
                <p className="text-xs text-muted-foreground mt-1">Normal: 60-100 bpm</p>
              </div>
              {documentation.vitals.heartRate && getStatusIcon('heartRate')}
            </div>
            <Input
              type="number"
              placeholder="72"
              value={documentation.vitals.heartRate || ''}
              onChange={(e) => updateVital('heartRate', e.target.value ? Number(e.target.value) : undefined)}
              onBlur={() => handleBlur('heartRate')}
            />
          </Card>

          {/* Temperature */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <Label className="text-base font-semibold">Temperature</Label>
                <p className="text-xs text-muted-foreground mt-1">Normal: 97.8°F - 99.0°F</p>
              </div>
              {documentation.vitals.temperature && getStatusIcon('temperature')}
            </div>
            <div className="flex gap-3">
              <Input
                type="number"
                step="0.1"
                placeholder="98.6"
                value={documentation.vitals.temperature || ''}
                onChange={(e) => updateVital('temperature', e.target.value ? Number(e.target.value) : undefined)}
                onBlur={() => handleBlur('temperature')}
                className="flex-1"
              />
              <div className="flex border rounded-md">
                <button
                  className={cn(
                    "px-3 py-2 text-sm",
                    documentation.vitals.temperatureUnit === 'F' && "bg-primary text-primary-foreground"
                  )}
                  onClick={() => updateVital('temperatureUnit', 'F')}
                >
                  °F
                </button>
                <button
                  className={cn(
                    "px-3 py-2 text-sm",
                    documentation.vitals.temperatureUnit === 'C' && "bg-primary text-primary-foreground"
                  )}
                  onClick={() => updateVital('temperatureUnit', 'C')}
                >
                  °C
                </button>
              </div>
            </div>
          </Card>

          {/* Oxygen Saturation */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <Label className="text-base font-semibold">Oxygen Saturation (%)</Label>
                <p className="text-xs text-muted-foreground mt-1">Normal: &gt;95%</p>
              </div>
              {documentation.vitals.oxygenSaturation && getStatusIcon('oxygenSaturation')}
            </div>
            <Input
              type="number"
              placeholder="98"
              min="0"
              max="100"
              value={documentation.vitals.oxygenSaturation || ''}
              onChange={(e) => updateVital('oxygenSaturation', e.target.value ? Number(e.target.value) : undefined)}
              onBlur={() => handleBlur('oxygenSaturation')}
            />
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Respiratory Rate */}
          <Card className="p-6">
            <Label className="text-base font-semibold">Respiratory Rate (breaths/min)</Label>
            <p className="text-xs text-muted-foreground mt-1 mb-4">Normal: 12-20 breaths/min</p>
            <Input
              type="number"
              placeholder="16"
              value={documentation.vitals.respiratoryRate || ''}
              onChange={(e) => updateVital('respiratoryRate', e.target.value ? Number(e.target.value) : undefined)}
            />
          </Card>

          {/* Blood Glucose */}
          <Card className="p-6">
            <Label className="text-base font-semibold">Blood Glucose (mg/dL)</Label>
            <div className="flex gap-2 mt-1 mb-4">
              <Badge 
                variant={documentation.vitals.bloodGlucoseFasting ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => updateVital('bloodGlucoseFasting', true)}
              >
                Fasting
              </Badge>
              <Badge 
                variant={!documentation.vitals.bloodGlucoseFasting ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => updateVital('bloodGlucoseFasting', false)}
              >
                Non-fasting
              </Badge>
            </div>
            <Input
              type="number"
              placeholder="100"
              value={documentation.vitals.bloodGlucose || ''}
              onChange={(e) => updateVital('bloodGlucose', e.target.value ? Number(e.target.value) : undefined)}
            />
            <p className="text-xs text-muted-foreground mt-2">
              Normal: {documentation.vitals.bloodGlucoseFasting ? '70-100 mg/dL' : '<140 mg/dL'}
            </p>
          </Card>

          {/* Weight */}
          <Card className="p-6">
            <Label className="text-base font-semibold">Weight</Label>
            <p className="text-xs text-muted-foreground mt-1 mb-4">Last recorded: 148 lbs (3 days ago)</p>
            <div className="flex gap-3">
              <Input
                type="number"
                placeholder="150"
                value={documentation.vitals.weight || ''}
                onChange={(e) => updateVital('weight', e.target.value ? Number(e.target.value) : undefined)}
                className="flex-1"
              />
              <div className="flex border rounded-md">
                <button
                  className={cn(
                    "px-3 py-2 text-sm",
                    documentation.vitals.weightUnit === 'lbs' && "bg-primary text-primary-foreground"
                  )}
                  onClick={() => updateVital('weightUnit', 'lbs')}
                >
                  lbs
                </button>
                <button
                  className={cn(
                    "px-3 py-2 text-sm",
                    documentation.vitals.weightUnit === 'kg' && "bg-primary text-primary-foreground"
                  )}
                  onClick={() => updateVital('weightUnit', 'kg')}
                >
                  kg
                </button>
              </div>
            </div>
          </Card>

          {/* Pain Level */}
          <Card className="p-6">
            <Label className="text-base font-semibold">Pain Level</Label>
            <div className="flex items-center gap-4 my-4">
              <span className="text-4xl font-bold text-primary">
                {documentation.vitals.painLevel || 0}
              </span>
              <span className="text-muted-foreground">/10</span>
              {typeof documentation.vitals.painLevel === 'number' && getPainIcon(documentation.vitals.painLevel)}
            </div>
            <Slider
              value={[documentation.vitals.painLevel || 0]}
              onValueChange={(value) => updateVital('painLevel', value[0])}
              max={10}
              step={1}
              className="mb-4"
            />
            <Textarea
              placeholder="Location and description of pain"
              value={documentation.vitals.painDescription || ''}
              onChange={(e) => updateVital('painDescription', e.target.value)}
              rows={2}
            />
          </Card>
        </div>
      </div>

      {/* Alert Dialog */}
      <Dialog open={!!alertDialog} onOpenChange={(open) => !open && setAlertDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className={cn(
                "h-6 w-6",
                alertDialog?.severity === 'critical' && "text-destructive",
                alertDialog?.severity === 'concerning' && "text-warning",
                alertDialog?.severity === 'borderline' && "text-muted-foreground"
              )} />
              Abnormal Vital Sign Detected
            </DialogTitle>
            <DialogDescription className="space-y-3 pt-4">
              <div>
                <p className="font-semibold text-foreground">
                  {alertDialog?.field}: {alertDialog?.value}
                </p>
                <Badge className={cn(
                  alertDialog?.severity === 'critical' && "bg-destructive",
                  alertDialog?.severity === 'concerning' && "bg-warning",
                  alertDialog?.severity === 'borderline' && "bg-muted"
                )}>
                  {alertDialog?.severity.toUpperCase()}
                </Badge>
              </div>
              <p>{alertDialog?.message}</p>
              {alertDialog?.severity === 'critical' && (
                <p className="text-destructive font-medium">
                  The care coordinator will be notified automatically.
                </p>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Button onClick={() => setAlertDialog(null)}>
              Confirm Value
            </Button>
            <Button variant="outline" onClick={() => {
              setAlertDialog(null);
              // Clear the field logic here if needed
            }}>
              Retake Measurement
            </Button>
            {alertDialog?.severity === 'critical' && (
              <Button variant="destructive" onClick={() => {
                setAlertDialog(null);
                // Notify coordinator immediately
              }}>
                Notify Coordinator Now
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
