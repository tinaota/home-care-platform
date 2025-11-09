import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { mockCaregivers } from "@/data/mockCaregiversData";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function CaregiverProfile() {
  const { caregiverId } = useParams();
  const navigate = useNavigate();
  const caregiver = mockCaregivers.find((c) => c.id === caregiverId);

  if (!caregiver) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Caregiver not found</p>
          <Button onClick={() => navigate("/caregivers")} className="mt-4">
            Back to Caregivers
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate("/caregivers")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Caregivers
        </Button>

        <div className="flex items-start gap-6">
          <Avatar className="h-32 w-32">
            <AvatarFallback className="text-3xl">{caregiver.initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold">{caregiver.fullName}</h1>
                <p className="text-muted-foreground">{caregiver.employeeId}</p>
                <div className="flex gap-2 mt-2">
                  <Badge className="bg-blue-100 text-blue-700">{caregiver.employment.jobTitle}</Badge>
                  <Badge className="bg-green-100 text-green-700">{caregiver.availability.status}</Badge>
                </div>
              </div>
              <div className="flex gap-2">
                <Button>Edit Profile</Button>
                <Button variant="outline">View Schedule</Button>
                <Button variant="outline">Send Message</Button>
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="schedule">Schedule & Availability</TabsTrigger>
            <TabsTrigger value="patients">Assigned Patients</TabsTrigger>
            <TabsTrigger value="performance">Performance & Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div><span className="font-medium">Email:</span> {caregiver.email}</div>
                  <div><span className="font-medium">Phone:</span> {caregiver.phone}</div>
                  <div><span className="font-medium">Address:</span> {caregiver.address}, {caregiver.city}, {caregiver.state}</div>
                  <div><span className="font-medium">Emergency Contact:</span> {caregiver.emergencyContact.name} ({caregiver.emergencyContact.relationship})</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Performance Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div><span className="font-medium">Rating:</span> {caregiver.performance.rating}/5.0 ⭐</div>
                  <div><span className="font-medium">Patient Satisfaction:</span> {caregiver.performance.patientSatisfaction}%</div>
                  <div><span className="font-medium">On-Time Rate:</span> {caregiver.performance.onTimeRate}%</div>
                  <div><span className="font-medium">Documentation Quality:</span> {caregiver.performance.documentationQuality}%</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="schedule">
            <Card>
              <CardHeader>
                <CardTitle>Regular Schedule</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {caregiver.schedule.regularHours.map((schedule, index) => (
                    <div key={index} className="flex justify-between p-2 border-b">
                      <span className="font-medium">{schedule.day}</span>
                      <span>{schedule.hours}</span>
                      {schedule.notes && <span className="text-muted-foreground text-sm">{schedule.notes}</span>}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="patients">
            <Card>
              <CardHeader>
                <CardTitle>Assigned Patients ({caregiver.assignedPatients})</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Patient assignments will be displayed here.</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded">
                    <p className="text-2xl font-bold">{caregiver.performance.rating}</p>
                    <p className="text-sm text-muted-foreground">Overall Rating</p>
                  </div>
                  <div className="text-center p-4 border rounded">
                    <p className="text-2xl font-bold">{caregiver.totalVisitsCompleted}</p>
                    <p className="text-sm text-muted-foreground">Total Visits</p>
                  </div>
                  <div className="text-center p-4 border rounded">
                    <p className="text-2xl font-bold">{caregiver.performance.visitCompletion}%</p>
                    <p className="text-sm text-muted-foreground">Completion Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
