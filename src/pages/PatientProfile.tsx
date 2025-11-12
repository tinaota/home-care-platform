import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowLeft,
  Calendar,
  MessageSquare,
  Edit,
  AlertCircle,
  Phone,
  Mail,
  MapPin,
  User,
  Heart,
  Pill,
  FileText,
  Clock,
  Users,
} from 'lucide-react';
import { ScheduleVisitModal } from '@/components/patients/ScheduleVisitModal';
import { EditPatientModal } from '@/components/patients/EditPatientModal';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export default function PatientProfile() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (patientId) {
      fetchPatient();
    }
  }, [patientId]);

  const fetchPatient = async () => {
    try {
      setLoading(true);
      
      // Fetch patient data
      const { data: patientData, error: patientError } = await supabase
        .from('patients')
        .select(`
          *,
          profiles:user_id (
            full_name,
            email,
            avatar_url
          )
        `)
        .eq('id', patientId)
        .single();

      if (patientError) throw patientError;

      // Fetch caregiver assignments
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('caregiver_patients')
        .select('caregiver_id, is_active')
        .eq('patient_id', patientId)
        .eq('is_active', true);

      if (assignmentsError) throw assignmentsError;

      // Fetch caregiver names
      let caregiverNames = 'Unassigned';
      if (assignmentsData && assignmentsData.length > 0) {
        const caregiverIds = assignmentsData.map(a => a.caregiver_id);
        const { data: caregiversData, error: caregiversError } = await supabase
          .from('profiles')
          .select('full_name')
          .in('id', caregiverIds);
        
        if (!caregiversError && caregiversData) {
          caregiverNames = caregiversData.map(c => c.full_name).join(', ');
        }
      }

      // Transform data
      const age = patientData.date_of_birth
        ? new Date().getFullYear() - new Date(patientData.date_of_birth).getFullYear()
        : 0;

      const initials = patientData.profiles?.full_name
        ? patientData.profiles.full_name
            .split(' ')
            .map((n: string) => n[0])
            .join('')
            .toUpperCase()
        : '??';

      const transformedPatient = {
        id: patientData.id,
        user_id: patientData.user_id,
        full_name: patientData.profiles?.full_name || 'Unknown Patient',
        date_of_birth: patientData.date_of_birth || '',
        age: age,
        gender: 'Other',
        mrn: `MR-${patientData.id.slice(0, 8)}`,
        initials: initials,
        address: patientData.address || '',
        phone: patientData.phone || '',
        email: patientData.profiles?.email || '',
        status: 'active',
        care_level: 'medium',
        primary_caregiver_name: caregiverNames,
        primary_diagnosis: Array.isArray(patientData.medical_conditions) && patientData.medical_conditions.length > 0
          ? patientData.medical_conditions[0]
          : '',
        medical_conditions: Array.isArray(patientData.medical_conditions) ? patientData.medical_conditions : [],
        allergies: Array.isArray(patientData.allergies) ? patientData.allergies : [],
        medications: Array.isArray(patientData.medications) ? patientData.medications : [],
        emergency_contact_name: patientData.emergency_contact_name || '',
        emergency_contact_phone: patientData.emergency_contact_phone || '',
        emergency_contact_relationship: '',
        admission_date: patientData.created_at,
        total_visits: 0,
        alert_count: 0,
        care_plan: patientData.care_plan || '',
        fall_risk: false,
        dnr_status: false,
        notes: [],
        photo: patientData.profiles?.avatar_url,
      };

      setPatient(transformedPatient);
    } catch (error) {
      console.error('Error fetching patient:', error);
      toast.error('Failed to load patient profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <p>Loading patient profile...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!patient) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <p>Patient not found</p>
        </div>
      </DashboardLayout>
    );
  }

  const statusConfig = {
    active: { label: 'Active', className: 'bg-green-100 text-green-800' },
    pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800' },
    discharged: { label: 'Discharged', className: 'bg-gray-100 text-gray-800' },
  };

  const careLevelConfig = {
    high: { label: 'High', className: 'bg-red-100 text-red-800' },
    medium: { label: 'Medium', className: 'bg-yellow-100 text-yellow-800' },
    low: { label: 'Low', className: 'bg-green-100 text-green-800' },
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <Button variant="ghost" onClick={() => navigate('/patients')} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Patients
          </Button>
        </div>

        {/* Patient Header Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Photo and Basic Info */}
              <div className="flex flex-col items-center md:items-start">
                <Avatar className="h-32 w-32 mb-4">
                  <AvatarImage src={patient.photo} alt={patient.full_name} />
                  <AvatarFallback className="text-3xl">{patient.initials}</AvatarFallback>
                </Avatar>
                <Badge className={statusConfig[patient.status].className}>
                  {statusConfig[patient.status].label}
                </Badge>
              </div>

              {/* Patient Details */}
              <div className="flex-1 space-y-4">
                <div>
                  <h1 className="text-3xl font-bold mb-1">{patient.full_name}</h1>
                  <p className="text-muted-foreground">
                    {patient.age} years old, {patient.gender} • MRN: {patient.mrn}
                  </p>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Visits</p>
                    <p className="text-2xl font-bold">{patient.total_visits}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Care Level</p>
                    <Badge className={careLevelConfig[patient.care_level].className}>
                      {careLevelConfig[patient.care_level].label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Active Alerts</p>
                    <p className={`text-2xl font-bold ${patient.alert_count > 0 ? 'text-red-600' : ''}`}>
                      {patient.alert_count}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Admission Date</p>
                    <p className="text-lg font-medium">
                      {new Date(patient.admission_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2">
                  <Button className="gap-2" onClick={() => setScheduleModalOpen(true)}>
                    <Calendar className="h-4 w-4" />
                    Schedule Visit
                  </Button>
                  <Button variant="outline" className="gap-2" onClick={() => navigate('/messages')}>
                    <MessageSquare className="h-4 w-4" />
                    Send Message
                  </Button>
                  <Button variant="outline" className="gap-2" onClick={() => setEditModalOpen(true)}>
                    <Edit className="h-4 w-4" />
                    Edit Profile
                  </Button>
                  {patient.alert_count > 0 && (
                    <Button variant="outline" className="gap-2 text-red-600 hover:text-red-700">
                      <AlertCircle className="h-4 w-4" />
                      View Alerts ({patient.alert_count})
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-7">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="care-plan">Care Plan</TabsTrigger>
            <TabsTrigger value="visit-history">Visit History</TabsTrigger>
            <TabsTrigger value="vitals">Vitals</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{patient.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{patient.email}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                    <span>{patient.address}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Emergency Contact */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    Emergency Contact
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="font-medium">{patient.emergency_contact_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {patient.emergency_contact_relationship}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{patient.emergency_contact_phone}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Medical Conditions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5" />
                    Medical Conditions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium mb-2">Primary Diagnosis:</p>
                  <p className="mb-4">{patient.primary_diagnosis}</p>
                  {patient.medical_conditions.length > 0 && (
                    <>
                      <p className="font-medium mb-2">All Conditions:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {patient.medical_conditions.map((condition, idx) => (
                          <li key={idx}>{condition}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Allergies */}
              <Card className={patient.allergies.length > 0 ? 'border-red-200 bg-red-50' : ''}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-700">
                    <AlertCircle className="h-5 w-5" />
                    CRITICAL: Allergies
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {patient.allergies.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1 text-red-700 font-medium">
                      {patient.allergies.map((allergy, idx) => (
                        <li key={idx}>{allergy}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">No known allergies</p>
                  )}
                </CardContent>
              </Card>

              {/* Current Medications */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Pill className="h-5 w-5" />
                    Current Medications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {patient.medications.length > 0 ? (
                    <ul className="space-y-2">
                      {patient.medications.map((med, idx) => (
                        <li key={idx} className="text-sm">
                          {med}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">No current medications</p>
                  )}
                </CardContent>
              </Card>

              {/* Care Team */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Care Team
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {patient.primary_caregiver_name && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Primary Caregiver</p>
                      <p className="font-medium">{patient.primary_caregiver_name}</p>
                    </div>
                  )}
                  {patient.physician_name && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Primary Physician</p>
                      <p className="font-medium">{patient.physician_name}</p>
                      {patient.physician_phone && (
                        <p className="text-sm text-muted-foreground">{patient.physician_phone}</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Insurance */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Insurance Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {patient.insurance_primary && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Primary Insurance</p>
                      <p className="font-medium">{patient.insurance_primary}</p>
                    </div>
                  )}
                  {patient.insurance_secondary && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Secondary Insurance</p>
                      <p className="font-medium">{patient.insurance_secondary}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Special Notes */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Special Notes & Precautions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium mb-1">Fall Risk:</p>
                      <Badge variant={patient.fall_risk ? 'destructive' : 'outline'}>
                        {patient.fall_risk ? 'YES - Take Precautions' : 'No'}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-1">DNR Status:</p>
                      <Badge variant={patient.dnr_status ? 'secondary' : 'outline'}>
                        {patient.dnr_status ? 'YES - DNR on File' : 'No DNR'}
                      </Badge>
                    </div>
                  </div>
                  {patient.notes.length > 0 && (
                    <div>
                      <p className="font-medium mb-2">Care Notes:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {patient.notes.map((note, idx) => (
                          <li key={idx} className="text-sm">
                            {note}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Care Plan Tab */}
          <TabsContent value="care-plan">
            <Card>
              <CardHeader>
                <CardTitle>Care Plan</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{patient.care_plan}</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Visit History Tab */}
          <TabsContent value="visit-history">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Visit History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Total visits: {patient.total_visits}
                </p>
                {patient.last_visit_date && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Last visit: {new Date(patient.last_visit_date).toLocaleDateString()}
                  </p>
                )}
                <p className="text-sm text-muted-foreground mt-4">
                  Visit history details would be loaded from the database...
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Vitals Tab */}
          <TabsContent value="vitals">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  Vital Signs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Vitals monitoring and history for this patient...
                </p>
                <Button className="mt-4" onClick={() => navigate('/vitals')}>
                  View Full Vitals Dashboard
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Insurance cards, medical records, assessments, consents, and photos...
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notes Tab */}
          <TabsContent value="notes">
            <Card>
              <CardHeader>
                <CardTitle>Internal Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  These notes are only visible to coordinators and are not shared with caregivers or patients.
                </p>
                {patient.notes.length > 0 ? (
                  <ul className="space-y-2">
                    {patient.notes.map((note, idx) => (
                      <li key={idx} className="border-l-2 border-primary pl-3">
                        {note}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground">No internal notes yet</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Patient Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Portal access, notifications, care preferences, privacy settings, discharge planning...
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Modals */}
        <ScheduleVisitModal
          open={scheduleModalOpen}
          onOpenChange={setScheduleModalOpen}
          patientId={patient.id}
          patientName={patient.full_name}
          onVisitCreated={() => {
            // Optionally refresh data or show additional confirmation
            console.log('Visit created successfully');
          }}
        />
        <EditPatientModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          patient={patient}
        />
      </div>
    </DashboardLayout>
  );
}
