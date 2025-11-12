import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Users, Star, Award, CheckCircle, AlertCircle, TrendingUp, Mail, Phone, MapPin, User, Clock, BarChart } from "lucide-react";
import { mockCaregivers, mockCaregiverReviews, mockCaregiverAwards } from "@/data/mockCaregiversData";
import { mockCaregiverPatients } from "@/data/mockCaregiverData";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AssignPatientModal } from "@/components/caregivers/AssignPatientModal";
import { supabase } from "@/integrations/supabase/client";

export default function CaregiverProfile() {
  const { caregiverId } = useParams();
  const navigate = useNavigate();
  const [assignPatientOpen, setAssignPatientOpen] = useState(false);
  const [assignedPatientsCount, setAssignedPatientsCount] = useState(0);
  const [assignedPatientsData, setAssignedPatientsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const caregiver = mockCaregivers.find((c) => c.id === caregiverId);
  const reviews = mockCaregiverReviews.filter((r) => r.caregiverId === caregiverId);
  const awards = mockCaregiverAwards.filter((a) => a.caregiverId === caregiverId);

  useEffect(() => {
    if (caregiverId) {
      fetchAssignedPatients();
    }
  }, [caregiverId]);

  const fetchAssignedPatients = async () => {
    try {
      setLoading(true);
      
      // Get active patient assignments for this caregiver
      const { data: assignments, error: assignmentsError } = await supabase
        .from('caregiver_patients')
        .select(`
          patient_id,
          patients (
            id,
            profiles:user_id (
              full_name,
              email
            )
          )
        `)
        .eq('caregiver_id', caregiverId)
        .eq('is_active', true);

      if (assignmentsError) throw assignmentsError;

      setAssignedPatientsCount(assignments?.length || 0);

      // Transform the data for display
      const patientsData = (assignments || []).map((assignment: any) => {
        const patient = assignment.patients;
        const fullName = patient?.profiles?.full_name || 'Unknown Patient';
        const initials = fullName
          .split(' ')
          .map((n: string) => n[0])
          .join('')
          .toUpperCase();

        return {
          id: patient?.id,
          name: fullName,
          initials: initials,
          email: patient?.profiles?.email || '',
        };
      });

      setAssignedPatientsData(patientsData);
    } catch (error) {
      console.error('Error fetching assigned patients:', error);
      setAssignedPatientsCount(0);
      setAssignedPatientsData([]);
    } finally {
      setLoading(false);
    }
  };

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
            <div className="grid grid-cols-3 gap-6">
              {/* Left Column */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Personal Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium">{caregiver.email}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="font-medium">{caregiver.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Address</p>
                        <p className="font-medium">{caregiver.address}</p>
                        <p className="font-medium">{caregiver.city}, {caregiver.state} {caregiver.zipCode}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Users className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Emergency Contact</p>
                        <p className="font-medium">{caregiver.emergencyContact.name}</p>
                        <p className="text-sm text-muted-foreground">{caregiver.emergencyContact.relationship} • {caregiver.emergencyContact.phone}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Employment</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Job Title</p>
                      <p className="font-medium">{caregiver.employment.jobTitle}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Employee ID</p>
                      <p className="font-medium">{caregiver.employeeId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Hire Date</p>
                      <p className="font-medium">{caregiver.employment.hireDate.toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Type</p>
                      <p className="font-medium">{caregiver.employment.employmentType}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Supervisor</p>
                      <p className="font-medium">{caregiver.employment.supervisor}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Certifications</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {caregiver.certifications.map((cert, index) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <p className="font-medium">{cert.type}</p>
                            <p className="text-sm text-muted-foreground">{cert.number}</p>
                          </div>
                          {cert.status === 'Active' ? (
                            <Badge className="bg-green-100 text-green-700">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Active
                            </Badge>
                          ) : (
                            <Badge className="bg-yellow-100 text-yellow-700">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              Expiring Soon
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm">
                          <span className="text-muted-foreground">Expires:</span>{' '}
                          {cert.expirationDate.toLocaleDateString()}
                        </p>
                        {cert.status === 'Expiring Soon' && (
                          <p className="text-sm text-yellow-600 mt-1">
                            {Math.ceil((cert.expirationDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days remaining
                          </p>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Skills</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {caregiver.skills.map((skill, index) => (
                        <Badge key={index} variant="outline">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Languages</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {caregiver.languages.map((lang, index) => (
                        <Badge key={index} variant="secondary">
                          {lang}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column */}
              <div className="col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Current Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 mb-4">
                      <div className={`w-3 h-3 rounded-full ${caregiver.isOnline ? 'bg-green-500' : 'bg-gray-300'}`} />
                      <Badge className={
                        caregiver.availability.status === 'Available' 
                          ? 'bg-green-100 text-green-700'
                          : caregiver.availability.status === 'On Visit'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-muted'
                      }>
                        {caregiver.availability.status}
                      </Badge>
                    </div>
                    {caregiver.availability.nextVisit && (
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground">Next Visit</p>
                        <p className="font-medium">{caregiver.availability.nextVisit.patientName}</p>
                        <p className="text-sm">{caregiver.availability.nextVisit.time}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Current Assignments ({loading ? '...' : assignedPatientsCount})</span>
                      <Button size="sm" variant="outline" onClick={() => setAssignPatientOpen(true)}>
                        Manage Assignments
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[300px]">
                      {loading ? (
                        <div className="text-center py-8 text-muted-foreground">
                          Loading assigned patients...
                        </div>
                      ) : assignedPatientsData.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No patients currently assigned
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {assignedPatientsData.map((patient) => (
                            <div key={patient.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                              <Avatar className="h-12 w-12">
                                <AvatarFallback>{patient.initials}</AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <p className="font-medium">{patient.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  {patient.email}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Performance Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 border rounded-lg text-center">
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                          <p className="text-2xl font-bold">{caregiver.performance.rating}</p>
                        </div>
                        <p className="text-sm text-muted-foreground">Overall Rating</p>
                        <p className="text-xs text-green-600 mt-1">↑ +0.2 from last month</p>
                      </div>
                      <div className="p-4 border rounded-lg text-center">
                        <p className="text-2xl font-bold">{caregiver.performance.patientSatisfaction}%</p>
                        <p className="text-sm text-muted-foreground">Patient Satisfaction</p>
                      </div>
                      <div className="p-4 border rounded-lg text-center">
                        <p className="text-2xl font-bold">{caregiver.performance.onTimeRate}%</p>
                        <p className="text-sm text-muted-foreground">On-Time Rate</p>
                        <p className="text-xs text-muted-foreground mt-1">1 late this month</p>
                      </div>
                      <div className="p-4 border rounded-lg text-center">
                        <p className="text-2xl font-bold">{caregiver.performance.documentationQuality}%</p>
                        <p className="text-sm text-muted-foreground">Documentation Quality</p>
                        <p className="text-xs text-muted-foreground mt-1">46/47 on-time</p>
                      </div>
                      <div className="p-4 border rounded-lg text-center">
                        <p className="text-2xl font-bold">{caregiver.performance.visitCompletion}%</p>
                        <p className="text-sm text-muted-foreground">Visit Completion</p>
                      </div>
                      <div className="p-4 border rounded-lg text-center">
                        <p className="text-2xl font-bold">{caregiver.totalVisitsCompleted}</p>
                        <p className="text-sm text-muted-foreground">Total Visits</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 pb-3 border-b">
                        <Clock className="h-4 w-4 text-muted-foreground mt-1" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Completed visit with Alice Johnson</p>
                          <p className="text-xs text-muted-foreground">2 hours ago</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 pb-3 border-b">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-1" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Documentation submitted</p>
                          <p className="text-xs text-muted-foreground">3 hours ago</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 pb-3 border-b">
                        <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Checked in at Robert Smith's home</p>
                          <p className="text-xs text-muted-foreground">5 hours ago</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 pb-3 border-b">
                        <Star className="h-4 w-4 text-yellow-500 mt-1" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Received 5-star review from patient</p>
                          <p className="text-xs text-muted-foreground">Yesterday</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Award className="h-4 w-4 text-primary mt-1" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Completed CPR certification renewal</p>
                          <p className="text-xs text-muted-foreground">2 days ago</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden">
                  <div className="grid grid-cols-8 border-b bg-muted/50">
                    <div className="p-3 font-medium text-sm">Time</div>
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                      <div key={day} className="p-3 font-medium text-sm text-center border-l">
                        {day}
                      </div>
                    ))}
                  </div>
                  {['8:00 AM', '10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM'].map((time) => (
                    <div key={time} className="grid grid-cols-8 border-b">
                      <div className="p-3 text-sm text-muted-foreground border-r">{time}</div>
                      {Array.from({ length: 7 }).map((_, index) => (
                        <div key={index} className="p-2 border-l min-h-[60px]">
                          {index < 5 && time === '10:00 AM' && (
                            <div className="bg-blue-100 text-blue-700 rounded p-2 text-xs">
                              <p className="font-medium">Patient Visit</p>
                              <p className="text-[10px]">Personal Care</p>
                            </div>
                          )}
                          {index === 1 && time === '2:00 PM' && (
                            <div className="bg-green-100 text-green-700 rounded p-2 text-xs">
                              <p className="font-medium">Available</p>
                            </div>
                          )}
                          {index === 2 && time === '8:00 AM' && (
                            <div className="bg-gray-200 text-gray-700 rounded p-2 text-xs">
                              <p className="font-medium">Off Duty</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Regular Schedule</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    {caregiver.schedule.regularHours.map((schedule, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border-b last:border-b-0 hover:bg-muted/50 transition-colors">
                        <span className="font-medium">{schedule.day}</span>
                        <span className={schedule.hours === 'Off' ? 'text-muted-foreground' : 'text-foreground'}>
                          {schedule.hours}
                        </span>
                        {schedule.notes && (
                          <Badge variant="outline" className="ml-2 text-xs">
                            {schedule.notes}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Time-Off Requests</span>
                    <Button size="sm" variant="outline">Request Time Off</Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium">Vacation</p>
                        <Badge className="bg-green-100 text-green-700">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Approved
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Dec 20-27, 2024</p>
                      <p className="text-xs text-muted-foreground mt-1">Requested on Nov 1, 2024</p>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium">Personal Day</p>
                        <Badge className="bg-yellow-100 text-yellow-700">
                          <Clock className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Nov 15, 2024</p>
                      <p className="text-xs text-muted-foreground mt-1">Requested on Nov 8, 2024</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="patients" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">Assigned Patients</h3>
                <p className="text-sm text-muted-foreground">{loading ? 'Loading...' : `${assignedPatientsCount} active assignments`}</p>
              </div>
              <Button onClick={() => setAssignPatientOpen(true)}>
                <Users className="h-4 w-4 mr-2" />
                Assign New Patient
              </Button>
            </div>

            <div className="grid gap-4">
              {loading ? (
                <Card>
                  <CardContent className="p-6 text-center text-muted-foreground">
                    Loading assigned patients...
                  </CardContent>
                </Card>
              ) : assignedPatientsData.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center text-muted-foreground">
                    No patients currently assigned
                  </CardContent>
                </Card>
              ) : (
                assignedPatientsData.map((patient) => (
                  <Card key={patient.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <Avatar className="h-16 w-16">
                          <AvatarFallback className="text-lg">{patient.initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-semibold text-lg">{patient.name}</h4>
                              <p className="text-sm text-muted-foreground mt-1">{patient.email}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart className="h-5 w-5" />
                  Key Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-6 border rounded-lg bg-gradient-to-br from-yellow-50 to-yellow-100">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                      <p className="text-3xl font-bold">{caregiver.performance.rating}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">Overall Rating</p>
                    <div className="flex items-center justify-center gap-1 mt-2">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                      <span className="text-xs text-green-600 font-medium">+0.2 this month</span>
                    </div>
                  </div>
                  <div className="text-center p-6 border rounded-lg">
                    <p className="text-3xl font-bold">{caregiver.performance.patientSatisfaction}%</p>
                    <p className="text-sm text-muted-foreground">Patient Satisfaction</p>
                    <p className="text-xs text-muted-foreground mt-2">Based on {caregiver.performance.totalReviews} reviews</p>
                  </div>
                  <div className="text-center p-6 border rounded-lg">
                    <p className="text-3xl font-bold">{caregiver.performance.onTimeRate}%</p>
                    <p className="text-sm text-muted-foreground">On-Time Rate</p>
                    <p className="text-xs text-muted-foreground mt-2">1 late arrival this month</p>
                  </div>
                  <div className="text-center p-6 border rounded-lg">
                    <p className="text-3xl font-bold">{caregiver.performance.documentationQuality}%</p>
                    <p className="text-sm text-muted-foreground">Documentation Quality</p>
                    <p className="text-xs text-muted-foreground mt-2">46 of 47 submitted on-time</p>
                  </div>
                  <div className="text-center p-6 border rounded-lg">
                    <p className="text-3xl font-bold">{caregiver.performance.visitCompletion}%</p>
                    <p className="text-sm text-muted-foreground">Visit Completion</p>
                    <p className="text-xs text-muted-foreground mt-2">{caregiver.totalVisitsCompleted} total visits</p>
                  </div>
                  <div className="text-center p-6 border rounded-lg">
                    <p className="text-3xl font-bold">{caregiver.experience}</p>
                    <p className="text-sm text-muted-foreground">Years Experience</p>
                    <p className="text-xs text-muted-foreground mt-2">Since {caregiver.employment.hireDate.getFullYear()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Patient Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reviews.filter(r => r.reviewerType === 'Patient').map((review) => (
                    <div key={review.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium">{review.reviewerName}</p>
                          <p className="text-sm text-muted-foreground">{review.date.toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <Star key={i} className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Coordinator Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reviews.filter(r => r.reviewerType === 'Coordinator').map((review) => (
                    <div key={review.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-medium">{review.reviewerName}</p>
                          <p className="text-sm text-muted-foreground">{review.date.toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <Star key={i} className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm mb-3">{review.comment}</p>
                      {review.strengths && review.strengths.length > 0 && (
                        <div className="mb-2">
                          <p className="text-xs font-medium text-green-700 mb-1">Strengths:</p>
                          <div className="flex flex-wrap gap-1">
                            {review.strengths.map((strength, index) => (
                              <Badge key={index} className="bg-green-100 text-green-700 text-xs">
                                {strength}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {review.improvements && review.improvements.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-blue-700 mb-1">Areas for Growth:</p>
                          <div className="flex flex-wrap gap-1">
                            {review.improvements.map((improvement, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {improvement}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Awards & Recognition
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {awards.map((award) => (
                    <div key={award.id} className="p-4 border rounded-lg bg-gradient-to-br from-primary/5 to-primary/10">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-3xl">{award.icon}</span>
                        <div>
                          <p className="font-semibold">{award.title}</p>
                          <p className="text-sm text-muted-foreground">{award.date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <AssignPatientModal
        open={assignPatientOpen}
        onOpenChange={(open) => {
          setAssignPatientOpen(open);
          if (!open) {
            fetchAssignedPatients(); // Refresh count when modal closes
          }
        }}
        caregiverId={caregiver.id}
        caregiverName={caregiver.fullName}
      />
    </DashboardLayout>
  );
}
