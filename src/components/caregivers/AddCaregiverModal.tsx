import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { ChevronRight, ChevronLeft, Check } from "lucide-react";
import { toast } from "sonner";

interface AddCaregiverModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AddCaregiverModal = ({ open, onOpenChange }: AddCaregiverModalProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 6;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCreate = () => {
    toast.success("Caregiver created successfully!");
    onOpenChange(false);
    setCurrentStep(1);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="font-semibold">Basic Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>First Name</Label>
                <Input placeholder="Enter first name" />
              </div>
              <div>
                <Label>Last Name</Label>
                <Input placeholder="Enter last name" />
              </div>
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" placeholder="email@example.com" />
            </div>
            <div>
              <Label>Phone</Label>
              <Input placeholder="(555) 123-4567" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Date of Birth</Label>
                <Input type="date" />
              </div>
              <div>
                <Label>Gender</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h3 className="font-semibold">Contact Information</h3>
            <div>
              <Label>Street Address</Label>
              <Input placeholder="123 Main Street" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>City</Label>
                <Input placeholder="San Francisco" />
              </div>
              <div>
                <Label>State</Label>
                <Input placeholder="CA" />
              </div>
              <div>
                <Label>ZIP Code</Label>
                <Input placeholder="94102" />
              </div>
            </div>
            <div className="border-t pt-4 mt-4">
              <h4 className="font-medium mb-3">Emergency Contact</h4>
              <div>
                <Label>Name</Label>
                <Input placeholder="Contact name" />
              </div>
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div>
                  <Label>Relationship</Label>
                  <Input placeholder="Spouse, Parent, etc." />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input placeholder="(555) 123-4567" />
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <h3 className="font-semibold">Employment Details</h3>
            <div>
              <Label>Job Title</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select job title" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CNA">CNA</SelectItem>
                  <SelectItem value="RN">RN</SelectItem>
                  <SelectItem value="LVN">LVN</SelectItem>
                  <SelectItem value="HHA">HHA</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Hire Date</Label>
                <Input type="date" />
              </div>
              <div>
                <Label>Employee ID</Label>
                <Input placeholder="CG-2024-XXX" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Employment Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-time">Full-Time</SelectItem>
                    <SelectItem value="part-time">Part-Time</SelectItem>
                    <SelectItem value="per-diem">Per Diem</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Supervisor</Label>
                <Input placeholder="Supervisor name" />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <h3 className="font-semibold">Certifications & Licenses</h3>
            <div>
              <Label>Primary Certification Type</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select certification" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CNA">CNA License</SelectItem>
                  <SelectItem value="RN">RN License</SelectItem>
                  <SelectItem value="LVN">LVN License</SelectItem>
                  <SelectItem value="HHA">HHA Certificate</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>License Number</Label>
                <Input placeholder="License number" />
              </div>
              <div>
                <Label>State</Label>
                <Input placeholder="CA" />
              </div>
            </div>
            <div>
              <Label>Expiration Date</Label>
              <Input type="date" />
            </div>
            <div className="border-t pt-4 mt-4">
              <h4 className="font-medium mb-3">Additional Certifications</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>CPR Certification</Label>
                  <Input type="date" placeholder="Expiration date" />
                </div>
                <div>
                  <Label>First Aid</Label>
                  <Input type="date" placeholder="Expiration date" />
                </div>
              </div>
              <div className="mt-3">
                <Label>Background Check Date</Label>
                <Input type="date" />
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            <h3 className="font-semibold">Skills & Preferences</h3>
            <div>
              <Label>Skills (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {[
                  "Wound Care",
                  "Dementia Care",
                  "Diabetes Management",
                  "IV Therapy",
                  "Fall Prevention",
                  "Medication Administration",
                  "Personal Care",
                  "Mobility Assistance",
                ].map((skill) => (
                  <label key={skill} className="flex items-center gap-2 p-2 border rounded hover:bg-muted cursor-pointer">
                    <input type="checkbox" />
                    <span className="text-sm">{skill}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <Label>Languages (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {["English", "Spanish", "Mandarin", "Korean", "Vietnamese", "Hindi"].map((lang) => (
                  <label key={lang} className="flex items-center gap-2 p-2 border rounded hover:bg-muted cursor-pointer">
                    <input type="checkbox" />
                    <span className="text-sm">{lang}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-4">
            <h3 className="font-semibold">Review & Create</h3>
            <div className="space-y-3 p-4 bg-muted rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">John Doe</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">john.doe@example.com</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Job Title</p>
                <p className="font-medium">CNA</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Employment Type</p>
                <p className="font-medium">Full-Time</p>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                Review all information above before creating the caregiver profile.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Caregiver</DialogTitle>
          <div className="flex items-center gap-2 mt-4">
            {Array.from({ length: totalSteps }).map((_, index) => (
              <div
                key={index}
                className={`flex-1 h-2 rounded-full ${
                  index + 1 <= currentStep ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Step {currentStep} of {totalSteps}
          </p>
        </DialogHeader>

        <div className="py-6">{renderStepContent()}</div>

        <div className="flex justify-between pt-4 border-t">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>
          {currentStep < totalSteps ? (
            <Button onClick={handleNext}>
              Next
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleCreate}>
              <Check className="h-4 w-4 mr-2" />
              Create Caregiver
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
