import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, Calendar, Clock, MapPin } from "lucide-react";
import { mockCaregiverPatients } from "@/data/mockCaregiverData";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

interface AssignPatientModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caregiverId: string;
  caregiverName: string;
}

export const AssignPatientModal = ({
  open,
  onOpenChange,
  caregiverId,
  caregiverName,
}: AssignPatientModalProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const [visitFrequency, setVisitFrequency] = useState("3");
  const [visitDuration, setVisitDuration] = useState("60");
  const [visitType, setVisitType] = useState("personal-care");
  const [startDate, setStartDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("10:00");
  const [selectedDays, setSelectedDays] = useState<string[]>([]);

  const daysOfWeek = [
    { value: "monday", label: "Monday" },
    { value: "tuesday", label: "Tuesday" },
    { value: "wednesday", label: "Wednesday" },
    { value: "thursday", label: "Thursday" },
    { value: "friday", label: "Friday" },
    { value: "saturday", label: "Saturday" },
    { value: "sunday", label: "Sunday" },
  ];

  const filteredPatients = mockCaregiverPatients.filter((patient) =>
    patient.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedPatientData = mockCaregiverPatients.find(
    (p) => p.id === selectedPatient
  );

  const handleDayToggle = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleAssign = () => {
    if (!selectedPatient || selectedDays.length === 0) {
      toast.error("Please select a patient and at least one day for visits");
      return;
    }

    toast.success(
      `Successfully assigned ${selectedPatientData?.name} to ${caregiverName}`,
      {
        description: `${visitFrequency}x per week starting ${startDate || "today"}`,
      }
    );
    
    onOpenChange(false);
    // Reset form
    setSelectedPatient(null);
    setSearchQuery("");
    setSelectedDays([]);
    setStartDate("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign Patient to {caregiverName}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Patient Selection */}
          <div>
            <Label className="text-base font-semibold mb-3 block">
              1. Select Patient
            </Label>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search patients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <ScrollArea className="h-[200px] border rounded-lg p-2">
              <div className="space-y-2">
                {filteredPatients.map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => setSelectedPatient(patient.id)}
                    className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedPatient === patient.id
                        ? "bg-primary/10 border-2 border-primary"
                        : "hover:bg-muted border border-transparent"
                    }`}
                  >
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>{patient.initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{patient.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {patient.age} years • {patient.gender}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="mb-1">
                        {patient.diagnoses.primary}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        <span>{patient.address.split(",")[0]}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {selectedPatient && (
            <>
              {/* Visit Configuration */}
              <div className="border-t pt-6">
                <Label className="text-base font-semibold mb-3 block">
                  2. Configure Visit Schedule
                </Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Visit Type</Label>
                    <Select value={visitType} onValueChange={setVisitType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="personal-care">Personal Care</SelectItem>
                        <SelectItem value="skilled-nursing">Skilled Nursing</SelectItem>
                        <SelectItem value="therapy">Therapy</SelectItem>
                        <SelectItem value="companion">Companion Care</SelectItem>
                        <SelectItem value="assessment">Assessment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Visit Duration</Label>
                    <Select value={visitDuration} onValueChange={setVisitDuration}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="45">45 minutes</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                        <SelectItem value="90">1.5 hours</SelectItem>
                        <SelectItem value="120">2 hours</SelectItem>
                        <SelectItem value="180">3 hours</SelectItem>
                        <SelectItem value="240">4 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Visits Per Week</Label>
                    <Select value={visitFrequency} onValueChange={setVisitFrequency}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1x per week</SelectItem>
                        <SelectItem value="2">2x per week</SelectItem>
                        <SelectItem value="3">3x per week</SelectItem>
                        <SelectItem value="4">4x per week</SelectItem>
                        <SelectItem value="5">5x per week</SelectItem>
                        <SelectItem value="6">6x per week</SelectItem>
                        <SelectItem value="7">Daily</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Preferred Time</Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="time"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="col-span-2">
                    <Label>Start Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Day Selection */}
              <div className="border-t pt-6">
                <Label className="text-base font-semibold mb-3 block">
                  3. Select Visit Days
                </Label>
                <p className="text-sm text-muted-foreground mb-3">
                  Select {visitFrequency} day(s) for visits
                </p>
                <div className="grid grid-cols-7 gap-2">
                  {daysOfWeek.map((day) => (
                    <div
                      key={day.value}
                      onClick={() => handleDayToggle(day.value)}
                      className={`p-4 border-2 rounded-lg cursor-pointer text-center transition-all ${
                        selectedDays.includes(day.value)
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-muted-foreground"
                      }`}
                    >
                      <Checkbox
                        checked={selectedDays.includes(day.value)}
                        className="mb-2 pointer-events-none"
                      />
                      <p className="text-xs font-medium">{day.label.slice(0, 3)}</p>
                    </div>
                  ))}
                </div>
                {selectedDays.length > 0 && (
                  <p className="text-sm text-muted-foreground mt-3">
                    Selected: {selectedDays.map((d) => d.charAt(0).toUpperCase() + d.slice(1)).join(", ")}
                  </p>
                )}
              </div>

              {/* Summary */}
              {selectedDays.length > 0 && (
                <div className="border-t pt-6">
                  <Label className="text-base font-semibold mb-3 block">
                    Assignment Summary
                  </Label>
                  <div className="p-4 bg-muted rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Patient:</span>
                      <span className="font-medium">{selectedPatientData?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Caregiver:</span>
                      <span className="font-medium">{caregiverName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Visit Type:</span>
                      <span className="font-medium capitalize">{visitType.replace("-", " ")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Frequency:</span>
                      <span className="font-medium">{visitFrequency}x per week</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Duration:</span>
                      <span className="font-medium">{visitDuration} minutes</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Time:</span>
                      <span className="font-medium">{preferredTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Days:</span>
                      <span className="font-medium">
                        {selectedDays.map((d) => d.charAt(0).toUpperCase() + d.slice(1, 3)).join(", ")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Start Date:</span>
                      <span className="font-medium">{startDate || "Today"}</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleAssign} disabled={!selectedPatient || selectedDays.length === 0}>
            Assign Patient
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
