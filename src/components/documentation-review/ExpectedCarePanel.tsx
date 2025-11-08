import { AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { VisitDocumentation } from '@/types/documentation-review';

interface ExpectedCarePanelProps {
  documentation: VisitDocumentation;
}

export function ExpectedCarePanel({ documentation }: ExpectedCarePanelProps) {
  const expectedTasks = [
    'Bathing assistance',
    'Dressing assistance',
    'Medication administration',
    'Meal preparation',
    'Light housekeeping',
    'Companionship',
  ];

  const requiredDocs = [
    'All care tasks addressed (completed/refused/unable)',
    'Vitals recorded (if required for visit type)',
    'Observations documented',
    'Photos attached (if wound care visit)',
    'EVV check-in/out verified',
  ];

  const alerts = [
    { text: 'Allergies: Penicillin (severe)', severity: 'critical' },
    { text: 'Fall Risk: HIGH', severity: 'warning' },
    { text: 'DNR: Yes', severity: 'info' },
  ];

  return (
    <div className="space-y-6">
      {/* Scheduled Care Tasks */}
      <div>
        <h3 className="font-semibold text-lg mb-3">Scheduled Care Tasks</h3>
        <div className="space-y-2">
          {expectedTasks.map((task, index) => (
            <div key={index} className="flex items-start gap-2 text-sm">
              <span className="text-muted-foreground">☐</span>
              <span>{task}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Required Documentation */}
      <div>
        <h3 className="font-semibold text-lg mb-3">Required Documentation</h3>
        <div className="space-y-2">
          {requiredDocs.map((doc, index) => (
            <div key={index} className="flex items-start gap-2 text-sm">
              <span className="text-muted-foreground">☐</span>
              <span>{doc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Patient Alerts */}
      <div>
        <h3 className="font-semibold text-lg mb-3">Patient Alerts</h3>
        <div className="space-y-2">
          {alerts.map((alert, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg border flex items-start gap-2 ${
                alert.severity === 'critical'
                  ? 'bg-red-50 border-red-200'
                  : alert.severity === 'warning'
                  ? 'bg-yellow-50 border-yellow-200'
                  : 'bg-blue-50 border-blue-200'
              }`}
            >
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span className="text-sm">{alert.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Previous Visit Notes */}
      <div>
        <h3 className="font-semibold text-lg mb-3">Previous Visit Notes</h3>
        <div className="space-y-3">
          <div className="p-3 bg-muted rounded-lg text-sm">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary">Nov 7, 2024</Badge>
              <span className="text-muted-foreground">Mario Silver</span>
            </div>
            <p className="text-muted-foreground">
              Patient was cooperative, vitals stable. Completed all care tasks without issues.
            </p>
          </div>
          <div className="p-3 bg-muted rounded-lg text-sm">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary">Nov 5, 2024</Badge>
              <span className="text-muted-foreground">Sarah Chen</span>
            </div>
            <p className="text-muted-foreground">
              Patient reported better sleep. Mood improved compared to previous visit.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
