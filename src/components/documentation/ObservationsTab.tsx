import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { VisitDocumentation } from '@/types/documentation';
import { Mic } from 'lucide-react';
import { toast } from 'sonner';

interface ObservationsTabProps {
  documentation: VisitDocumentation;
  setDocumentation: (doc: VisitDocumentation | ((prev: VisitDocumentation) => VisitDocumentation)) => void;
}

export function ObservationsTab({ documentation, setDocumentation }: ObservationsTabProps) {
  const quickNoteTemplates = [
    "Patient in good spirits",
    "Patient refused meal",
    "Family member present",
    "Environment safe and clean",
    "Patient reported pain",
    "Medication taken without issues",
    "Patient became agitated/confused",
    "Assistance required for activity"
  ];

  const addQuickNote = (template: string) => {
    const currentNotes = documentation.notes;
    const newNotes = currentNotes 
      ? `${currentNotes}\n${template}`
      : template;
    setDocumentation(prev => ({ ...prev, notes: newNotes }));
  };

  const updateObservation = (field: keyof VisitDocumentation['behavioralObservations'], value: string) => {
    setDocumentation(prev => ({
      ...prev,
      behavioralObservations: {
        ...prev.behavioralObservations,
        [field]: value
      }
    }));
  };

  const handleVoiceInput = () => {
    toast.info('Voice-to-text', {
      description: 'This feature will be available soon'
    });
  };

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h2 className="text-2xl font-bold mb-2">Visit Observations & Notes</h2>
      </div>

      {/* Free Text Notes */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <Label className="text-base font-semibold">Visit Notes</Label>
          <Button variant="outline" size="sm" onClick={handleVoiceInput}>
            <Mic className="h-4 w-4 mr-2" />
            Dictate
          </Button>
        </div>
        <Textarea
          placeholder="Describe the patient's condition, mood, any concerns or observations..."
          value={documentation.notes}
          onChange={(e) => setDocumentation(prev => ({ ...prev, notes: e.target.value }))}
          rows={8}
          className="mb-2"
        />
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{documentation.notes.length} / 2000 characters</span>
        </div>
      </Card>

      {/* Quick Note Templates */}
      <Card className="p-6">
        <Label className="text-base font-semibold mb-4 block">Quick Note Templates</Label>
        <div className="flex flex-wrap gap-2">
          {quickNoteTemplates.map((template, index) => (
            <Button
              key={index}
              variant="outline"
              size="sm"
              onClick={() => addQuickNote(template)}
            >
              + {template}
            </Button>
          ))}
        </div>
      </Card>

      {/* Behavioral Observations */}
      <Card className="p-6">
        <Label className="text-base font-semibold mb-4 block">Behavioral Observations</Label>
        <div className="space-y-6">
          {/* Mood/Affect */}
          <div>
            <Label className="mb-3 block">Mood/Affect</Label>
            <RadioGroup 
              value={documentation.behavioralObservations.mood}
              onValueChange={(value) => updateObservation('mood', value)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="happy" id="mood-happy" />
                <Label htmlFor="mood-happy" className="font-normal cursor-pointer">
                  Happy/Content
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="neutral" id="mood-neutral" />
                <Label htmlFor="mood-neutral" className="font-normal cursor-pointer">
                  Neutral
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="sad" id="mood-sad" />
                <Label htmlFor="mood-sad" className="font-normal cursor-pointer">
                  Sad/Depressed
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="anxious" id="mood-anxious" />
                <Label htmlFor="mood-anxious" className="font-normal cursor-pointer">
                  Anxious/Agitated
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="confused" id="mood-confused" />
                <Label htmlFor="mood-confused" className="font-normal cursor-pointer">
                  Confused/Disoriented
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Mobility */}
          <div>
            <Label className="mb-3 block">Mobility</Label>
            <RadioGroup 
              value={documentation.behavioralObservations.mobility}
              onValueChange={(value) => updateObservation('mobility', value)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="independent" id="mobility-independent" />
                <Label htmlFor="mobility-independent" className="font-normal cursor-pointer">
                  Independent
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="minimal" id="mobility-minimal" />
                <Label htmlFor="mobility-minimal" className="font-normal cursor-pointer">
                  Requires minimal assistance
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="moderate" id="mobility-moderate" />
                <Label htmlFor="mobility-moderate" className="font-normal cursor-pointer">
                  Requires moderate assistance
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="maximum" id="mobility-maximum" />
                <Label htmlFor="mobility-maximum" className="font-normal cursor-pointer">
                  Requires maximum assistance
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="bedbound" id="mobility-bedbound" />
                <Label htmlFor="mobility-bedbound" className="font-normal cursor-pointer">
                  Bedbound
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Cognitive Status */}
          <div>
            <Label className="mb-3 block">Cognitive Status</Label>
            <RadioGroup 
              value={documentation.behavioralObservations.cognitive}
              onValueChange={(value) => updateObservation('cognitive', value)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="alert-x3" id="cognitive-x3" />
                <Label htmlFor="cognitive-x3" className="font-normal cursor-pointer">
                  Alert and oriented x3 (person, place, time)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="alert-x2" id="cognitive-x2" />
                <Label htmlFor="cognitive-x2" className="font-normal cursor-pointer">
                  Alert and oriented x2
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="confused" id="cognitive-confused" />
                <Label htmlFor="cognitive-confused" className="font-normal cursor-pointer">
                  Confused
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="lethargic" id="cognitive-lethargic" />
                <Label htmlFor="cognitive-lethargic" className="font-normal cursor-pointer">
                  Lethargic
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="unresponsive" id="cognitive-unresponsive" />
                <Label htmlFor="cognitive-unresponsive" className="font-normal cursor-pointer">
                  Unresponsive
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Appetite */}
          <div>
            <Label className="mb-3 block">Appetite</Label>
            <RadioGroup 
              value={documentation.behavioralObservations.appetite}
              onValueChange={(value) => updateObservation('appetite', value)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="good" id="appetite-good" />
                <Label htmlFor="appetite-good" className="font-normal cursor-pointer">
                  Good - ate entire meal
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="fair" id="appetite-fair" />
                <Label htmlFor="appetite-fair" className="font-normal cursor-pointer">
                  Fair - ate half of meal
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="poor" id="appetite-poor" />
                <Label htmlFor="appetite-poor" className="font-normal cursor-pointer">
                  Poor - ate very little
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="refused" id="appetite-refused" />
                <Label htmlFor="appetite-refused" className="font-normal cursor-pointer">
                  Refused food
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Sleep Quality */}
          <div>
            <Label className="mb-3 block">Sleep Quality (if observed)</Label>
            <RadioGroup 
              value={documentation.behavioralObservations.sleep}
              onValueChange={(value) => updateObservation('sleep', value)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="well" id="sleep-well" />
                <Label htmlFor="sleep-well" className="font-normal cursor-pointer">
                  Sleeping well
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="restless" id="sleep-restless" />
                <Label htmlFor="sleep-restless" className="font-normal cursor-pointer">
                  Restless sleep
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="difficulty" id="sleep-difficulty" />
                <Label htmlFor="sleep-difficulty" className="font-normal cursor-pointer">
                  Difficulty falling asleep
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="na" id="sleep-na" />
                <Label htmlFor="sleep-na" className="font-normal cursor-pointer">
                  Not applicable
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>
      </Card>
    </div>
  );
}
