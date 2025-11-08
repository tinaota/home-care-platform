import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { VisitDocumentation } from '@/types/documentation-review';
import { MapPin, Check, AlertCircle, AlertTriangle, Camera } from 'lucide-react';

interface VerificationPanelProps {
  documentation: VisitDocumentation;
  onApprove: (docId: string, notes?: string) => void;
  onRequestRevision: () => void;
  onFlag: () => void;
}

export function VerificationPanel({
  documentation,
  onApprove,
  onRequestRevision,
  onFlag,
}: VerificationPanelProps) {
  const [coordinatorNotes, setCoordinatorNotes] = useState('');
  const [checklist, setChecklist] = useState({
    tasks: false,
    vitals: false,
    evv: false,
    discrepancies: false,
    photos: false,
    observations: false,
  });

  const allChecked = Object.values(checklist).every((v) => v);

  const handleCheckAll = () => {
    const newValue = !allChecked;
    setChecklist({
      tasks: newValue,
      vitals: newValue,
      evv: newValue,
      discrepancies: newValue,
      photos: newValue,
      observations: newValue,
    });
  };

  const getDiscrepancyIcon = (severity: string) => {
    if (severity === 'critical') return <AlertCircle className="w-5 h-5 text-destructive" />;
    if (severity === 'warning') return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    return <AlertCircle className="w-5 h-5 text-blue-500" />;
  };

  return (
    <div className="p-6 space-y-6">
      {/* EVV Verification */}
      <div>
        <h3 className="font-semibold text-lg mb-3">EVV Verification</h3>
        <div className="space-y-3">
          <div className="p-3 border rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Check-in</span>
              <Check className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-xs space-y-1">
              <p className="text-muted-foreground">
                ✓ Time: {documentation.check_in_time}
              </p>
              <p className="text-muted-foreground">
                ✓ Method: {documentation.check_in_method?.toUpperCase()}
              </p>
              <p className="text-muted-foreground">✓ Location verified</p>
              {documentation.location_distance !== undefined && (
                <p className="flex items-center gap-1 text-muted-foreground">
                  <MapPin className="w-3 h-3" />
                  Distance: {documentation.location_distance} feet
                  {documentation.location_distance < 50 && (
                    <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800 text-xs">
                      Verified
                    </Badge>
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="p-3 border rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Check-out</span>
              <Check className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-xs space-y-1">
              <p className="text-muted-foreground">
                ✓ Time: {documentation.check_out_time}
              </p>
              <p className="text-muted-foreground">
                ✓ Duration: {documentation.actual_duration} min
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Auto-Detected Issues */}
      <div>
        <h3 className="font-semibold text-lg mb-3">Auto-Detected Issues</h3>

        {documentation.discrepancies.length > 0 ? (
          <div className="space-y-3">
            {documentation.discrepancies.map((disc) => (
              <div
                key={disc.id}
                className={`p-3 border rounded-lg ${
                  disc.severity === 'critical'
                    ? 'border-red-200 bg-red-50'
                    : disc.severity === 'warning'
                    ? 'border-yellow-200 bg-yellow-50'
                    : 'border-blue-200 bg-blue-50'
                }`}
              >
                <div className="flex items-start gap-2 mb-2">
                  {getDiscrepancyIcon(disc.severity)}
                  <div className="flex-1">
                    <p className="font-medium text-sm">{disc.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{disc.description}</p>
                    {disc.caregiver_note && (
                      <div className="mt-2 p-2 bg-background rounded text-xs">
                        <p className="font-medium mb-1">Caregiver's note:</p>
                        <p className="text-muted-foreground">{disc.caregiver_note}</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 mt-2">
                  <Button size="sm" variant="outline" className="text-xs">
                    Add Comment
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs">
                    Override
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 border border-green-200 bg-green-50 rounded-lg text-center">
            <Check className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-green-800">No discrepancies detected ✓</p>
            <p className="text-xs text-green-700 mt-1">All required documentation present</p>
            <p className="text-xs text-green-700">EVV verified</p>
          </div>
        )}
      </div>

      {/* Approval Checklist */}
      <div>
        <h3 className="font-semibold text-lg mb-3">Approval Checklist</h3>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              checked={checklist.tasks}
              onCheckedChange={(checked) =>
                setChecklist((prev) => ({ ...prev, tasks: checked as boolean }))
              }
            />
            <label className="text-sm cursor-pointer">
              All required tasks completed or explained
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              checked={checklist.vitals}
              onCheckedChange={(checked) =>
                setChecklist((prev) => ({ ...prev, vitals: checked as boolean }))
              }
            />
            <label className="text-sm cursor-pointer">
              Vitals within acceptable parameters
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              checked={checklist.evv}
              onCheckedChange={(checked) =>
                setChecklist((prev) => ({ ...prev, evv: checked as boolean }))
              }
            />
            <label className="text-sm cursor-pointer">EVV check-in/check-out verified</label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              checked={checklist.discrepancies}
              onCheckedChange={(checked) =>
                setChecklist((prev) => ({ ...prev, discrepancies: checked as boolean }))
              }
            />
            <label className="text-sm cursor-pointer">No unresolved discrepancies</label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              checked={checklist.photos}
              onCheckedChange={(checked) =>
                setChecklist((prev) => ({ ...prev, photos: checked as boolean }))
              }
            />
            <label className="text-sm cursor-pointer">Photos appropriate (if applicable)</label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              checked={checklist.observations}
              onCheckedChange={(checked) =>
                setChecklist((prev) => ({ ...prev, observations: checked as boolean }))
              }
            />
            <label className="text-sm cursor-pointer">Observations documented</label>
          </div>

          <Button variant="outline" size="sm" onClick={handleCheckAll} className="w-full mt-2">
            {allChecked ? 'Uncheck All' : 'Check All'}
          </Button>
        </div>
      </div>

      {/* Coordinator Notes */}
      <div>
        <h3 className="font-semibold text-lg mb-3">Coordinator Notes</h3>
        <Textarea
          placeholder="Add internal notes (not visible to caregiver)..."
          value={coordinatorNotes}
          onChange={(e) => setCoordinatorNotes(e.target.value)}
          className="min-h-[80px]"
        />
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        <Button
          className="w-full"
          size="lg"
          disabled={!allChecked}
          onClick={() => onApprove(documentation.id, coordinatorNotes)}
        >
          Approve
        </Button>

        <Button
          variant="outline"
          className="w-full border-orange-200 text-orange-700 hover:bg-orange-50"
          onClick={onRequestRevision}
        >
          Request Revision
        </Button>

        <Button
          variant="outline"
          className="w-full border-destructive text-destructive hover:bg-red-50"
          onClick={onFlag}
        >
          Flag for Supervisor
        </Button>

        <div className="pt-4 space-y-2 text-sm">
          <Button variant="link" className="w-full p-0 h-auto">
            View Patient Profile
          </Button>
          <Button variant="link" className="w-full p-0 h-auto">
            Contact Caregiver
          </Button>
        </div>
      </div>
    </div>
  );
}
