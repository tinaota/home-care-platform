import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { CheckOutModal } from '@/components/caregiver/CheckOutModal';
import { mockCaregiverVisits, mockCaregiverPatients, mockVisitHistory } from '@/data/mockCaregiverData';
import { ArrowLeft, MapPin, Clock, Phone, AlertCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function VisitDetail() {
  const { visitId } = useParams();
  const navigate = useNavigate();
  const [checkOutModalOpen, setCheckOutModalOpen] = useState(false);

  const visit = mockCaregiverVisits.find(v => v.id === visitId);
  const patient = visit ? mockCaregiverPatients.find(p => p.id === visit.patientId) : null;
  const history = patient ? mockVisitHistory[patient.id] || [] : [];

  if (!visit || !patient) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">Visit not found</h2>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </DashboardLayout>
    );
  }

  const statusBadge = {
    'upcoming': <Badge variant="secondary">Upcoming</Badge>,
    'checked-in': <Badge className="bg-primary">In Progress</Badge>,
    'completed': <Badge className="bg-success">Completed</Badge>,
    'late': <Badge variant="destructive">Late</Badge>
  };

  const handleGetDirections = () => {
    const address = encodeURIComponent(patient.address);
    window.open(`https://www.google.com/maps/search/?api=1&query=${address}`, '_blank');
  };

  const handleContactCoordinator = () => {
    toast.info('Contacting coordinator...', {
      description: 'This feature will be available soon.'
    });
  };

  const handleReportIssue = () => {
    toast.info('Report Issue', {
      description: 'Issue reporting form will be available soon.'
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{patient.name}</h1>
              {visit.status === 'checked-in' && (
                <p className="text-sm text-muted-foreground">
                  Visit in progress: 00:23:15
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {statusBadge[visit.status]}
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="care-plan">Care Plan</TabsTrigger>
            <TabsTrigger value="medical">Medical Info</TabsTrigger>
            <TabsTrigger value="history">Visit History</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 mt-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Visit Summary</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Date & Time</p>
                    <p className="font-medium">
                      {visit.date.toLocaleDateString()} at {visit.startTime} - {visit.endTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Visit Type</p>
                    <Badge variant="secondary">{visit.visitType}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-medium">{Math.floor(visit.duration / 60)}h {visit.duration % 60}m</p>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-start gap-2 mb-3">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div className="flex-1">
                      <p className="font-medium">{patient.address}</p>
                      <Button
                        variant="link"
                        className="p-0 h-auto text-primary"
                        onClick={handleGetDirections}
                      >
                        Get Directions →
                      </Button>
                    </div>
                  </div>
                </div>

                {visit.specialInstructions && (
                  <Alert>
                    <FileText className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Special Instructions:</strong>
                      <p className="mt-1">{visit.specialInstructions}</p>
                    </AlertDescription>
                  </Alert>
                )}

                {visit.accessNotes && (
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <p className="text-sm font-medium mb-1">Access Notes:</p>
                    <p className="text-sm text-muted-foreground">{visit.accessNotes}</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Action Buttons */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Caregiver Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {visit.status === 'checked-in' && (
                  <>
                    <Button size="lg" onClick={() => navigate(`/visit/${visitId}/documentation`)}>
                      Begin Documentation
                    </Button>
                    <Button
                      size="lg"
                      variant="default"
                      onClick={() => setCheckOutModalOpen(true)}
                      className="bg-success hover:bg-success/90"
                    >
                      Complete Visit
                    </Button>
                  </>
                )}
                <Button variant="outline" onClick={handleContactCoordinator}>
                  <Phone className="h-4 w-4 mr-2" />
                  Contact Coordinator
                </Button>
                <Button variant="outline" className="text-warning" onClick={handleReportIssue}>
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Report Issue
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Care Plan Tab */}
          <TabsContent value="care-plan" className="space-y-6 mt-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Task Checklist</h3>
              <div className="space-y-6">
                {Object.entries(patient.carePlan).map(([category, tasks]) => {
                  if (tasks.length === 0 || category === 'equipmentNeeded') return null;
                  
                  const categoryLabels: Record<string, string> = {
                    personalCare: 'Personal Care Tasks',
                    medication: 'Medication',
                    mealPrep: 'Meal Preparation',
                    housekeeping: 'Housekeeping',
                    other: 'Other Tasks'
                  };

                  return (
                    <div key={category}>
                      <h4 className="font-medium mb-3">{categoryLabels[category]}</h4>
                      <div className="space-y-2">
                        {tasks.map((task, index) => (
                          <div key={index} className="flex items-center space-x-3">
                            <Checkbox id={`${category}-${index}`} disabled />
                            <label
                              htmlFor={`${category}-${index}`}
                              className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              {task}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {patient.carePlan.equipmentNeeded.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Equipment Needed</h3>
                <ul className="space-y-2">
                  {patient.carePlan.equipmentNeeded.map((equipment, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      <span>{equipment}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </TabsContent>

          {/* Medical Info Tab */}
          <TabsContent value="medical" className="space-y-6 mt-6">
            {patient.allergies.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong className="text-base">Allergies</strong>
                  <div className="mt-2 space-y-1">
                    {patient.allergies.map((allergy, index) => (
                      <div key={index} className="flex justify-between">
                        <span>{allergy.name}</span>
                        <Badge variant="destructive">{allergy.severity}</Badge>
                      </div>
                    ))}
                  </div>
                </AlertDescription>
              </Alert>
            )}

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Current Medications</h3>
              <div className="space-y-4">
                {patient.medications.map((med, index) => (
                  <div key={index} className="border-b last:border-0 pb-4 last:pb-0">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold">{med.name}</p>
                        <p className="text-sm text-muted-foreground">{med.purpose}</p>
                      </div>
                      <Badge variant="secondary">{med.dosage}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Frequency:</span> {med.frequency}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Time:</span> {med.time}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Diagnoses</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Primary Diagnosis</p>
                  <p className="font-medium">{patient.diagnoses.primary}</p>
                </div>
                {patient.diagnoses.secondary.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground">Secondary Diagnoses</p>
                    <ul className="list-disc list-inside">
                      {patient.diagnoses.secondary.map((diagnosis, index) => (
                        <li key={index}>{diagnosis}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {patient.diagnoses.specialNotes.length > 0 && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Special Notes:</strong>
                      <ul className="mt-2 space-y-1">
                        {patient.diagnoses.specialNotes.map((note, index) => (
                          <li key={index} className="text-sm">• {note}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Emergency Contacts</h3>
              <div className="space-y-4">
                {patient.emergencyContacts.map((contact, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{contact.name}</p>
                      <p className="text-sm text-muted-foreground">{contact.relationship}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`tel:${contact.phone}`)}
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      {contact.phone}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Visit History Tab */}
          <TabsContent value="history" className="space-y-6 mt-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Visits</h3>
              {history.length > 0 ? (
                <div className="space-y-4">
                  {history.map((h, index) => (
                    <div key={index} className="border-b last:border-0 pb-4 last:pb-0">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium">{h.date.toLocaleDateString()}</p>
                          <p className="text-sm text-muted-foreground">{h.caregiverName}</p>
                        </div>
                        <Badge variant="secondary">
                          {Math.floor(h.duration / 60)}h {h.duration % 60}m
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{h.notes}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No previous visits found
                </p>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <CheckOutModal
        open={checkOutModalOpen}
        onOpenChange={setCheckOutModalOpen}
        visit={visit}
        patient={patient}
        onConfirmCheckOut={() => {
          setCheckOutModalOpen(false);
          setTimeout(() => navigate('/my-schedule'), 3000);
        }}
      />
    </DashboardLayout>
  );
}
