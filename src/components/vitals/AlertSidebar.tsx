import { useState } from 'react';
import { AlertTriangle, Check, ChevronDown, ChevronRight, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { mockVitalsData } from '@/data/mockVitalsData';
import { cn } from '@/lib/utils';

interface AlertSidebarProps {
  onPatientSelect: (patientId: string) => void;
}

export function AlertSidebar({ onPatientSelect }: AlertSidebarProps) {
  const [criticalExpanded, setCriticalExpanded] = useState(true);
  const [concerningExpanded, setConcerningExpanded] = useState(false);
  const [normalExpanded, setNormalExpanded] = useState(false);

  const criticalPatients = mockVitalsData.filter(p => p.alertStatus === 'critical');
  const concerningPatients = mockVitalsData.filter(p => p.alertStatus === 'concerning');
  const normalPatients = mockVitalsData.filter(p => p.alertStatus === 'normal');

  const formatTimeAgo = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return `${Math.floor(hours / 24)} day${Math.floor(hours / 24) > 1 ? 's' : ''} ago`;
  };

  const getAlertValue = (patient: typeof criticalPatients[0]) => {
    if (patient.alertStatus === 'critical') {
      const alert = patient.alerts[0];
      if (alert.vital === 'Blood Pressure') {
        return `BP: ${patient.latestVitals.bloodPressureSystolic}/${patient.latestVitals.bloodPressureDiastolic}`;
      }
      if (alert.vital === 'Oxygen Saturation') {
        return `SpO2: ${patient.latestVitals.oxygenSaturation}%`;
      }
      if (alert.vital === 'Temperature') {
        return `Temp: ${patient.latestVitals.temperature}°F`;
      }
    }
    return '';
  };

  return (
    <div className="w-[280px] flex-shrink-0 space-y-4">
      <div className="bg-card border rounded-lg p-4">
        <h2 className="font-semibold text-foreground mb-4">Alerts Requiring Attention</h2>

        {/* CRITICAL SECTION */}
        <div className="mb-4">
          <button
            onClick={() => setCriticalExpanded(!criticalExpanded)}
            className="w-full flex items-center justify-between p-2 hover:bg-muted/50 rounded-md transition-colors"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
              <span className="font-medium text-destructive">Critical</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive font-medium">
                {criticalPatients.length}
              </span>
            </div>
            {criticalExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>

          {criticalExpanded && (
            <div className="mt-2 space-y-2">
              {criticalPatients.map((patient) => (
                <Card
                  key={patient.id}
                  className="p-3 border-l-4 border-l-destructive bg-destructive/5 hover:bg-destructive/10 transition-colors cursor-pointer"
                  onClick={() => onPatientSelect(patient.id)}
                >
                  <div className="flex gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-destructive/20 text-destructive">
                        {patient.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-foreground truncate">{patient.name}</p>
                      <p className="text-lg font-bold text-destructive">{getAlertValue(patient)}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatTimeAgo(patient.latestVitals.recordedAt)} by {patient.recordedBy.name}
                      </p>
                      <div className="flex gap-1 mt-2">
                        <Button size="sm" variant="outline" className="h-7 text-xs flex-1">
                          View Details
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 w-7 p-0">
                          <Phone className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* CONCERNING SECTION */}
        <div className="mb-4">
          <button
            onClick={() => setConcerningExpanded(!concerningExpanded)}
            className="w-full flex items-center justify-between p-2 hover:bg-muted/50 rounded-md transition-colors"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <span className="font-medium text-yellow-600">Concerning</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 font-medium">
                {concerningPatients.length}
              </span>
            </div>
            {concerningExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>

          {concerningExpanded && (
            <div className="mt-2 space-y-2">
              {concerningPatients.slice(0, 3).map((patient) => (
                <Card
                  key={patient.id}
                  className="p-3 border-l-4 border-l-yellow-600 bg-yellow-50 dark:bg-yellow-900/10 hover:bg-yellow-100 dark:hover:bg-yellow-900/20 transition-colors cursor-pointer"
                  onClick={() => onPatientSelect(patient.id)}
                >
                  <div className="flex gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700">
                        {patient.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-foreground truncate">{patient.name}</p>
                      <p className="text-xs text-muted-foreground">
                        BP: {patient.latestVitals.bloodPressureSystolic}/{patient.latestVitals.bloodPressureDiastolic}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatTimeAgo(patient.latestVitals.recordedAt)}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* NORMAL SECTION */}
        <div>
          <button
            onClick={() => setNormalExpanded(!normalExpanded)}
            className="w-full flex items-center justify-between p-2 hover:bg-muted/50 rounded-md transition-colors"
          >
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-green-600" />
              <span className="font-medium text-green-600">Normal</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 font-medium">
                {normalPatients.length}
              </span>
            </div>
            {normalExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>

          {normalExpanded && (
            <div className="mt-2 text-center py-4">
              <p className="text-sm text-muted-foreground mb-2">
                {normalPatients.length} patients with normal vitals
              </p>
              <Button variant="link" size="sm" className="text-xs">
                View All
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
