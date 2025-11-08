import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, Heart, AlertCircle, MessageSquare } from 'lucide-react';
import { PatientData } from '@/data/mockPatientsData';
import { useNavigate } from 'react-router-dom';
import { ScheduleVisitModal } from './ScheduleVisitModal';

interface PatientCardProps {
  patient: PatientData;
}

export function PatientCard({ patient }: PatientCardProps) {
  const navigate = useNavigate();
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);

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

  const daysAgo = patient.last_vitals_date
    ? Math.floor(
        (new Date().getTime() - new Date(patient.last_vitals_date).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : null;

  return (
    <Card className="p-6 hover:shadow-lg transition-all cursor-pointer border-border hover:border-primary">
      <div className="flex flex-col items-center text-center">
        {/* Status Badge - Top Right */}
        <div className="self-end mb-2">
          <Badge className={statusConfig[patient.status].className}>
            {statusConfig[patient.status].label}
          </Badge>
        </div>

        {/* Patient Photo */}
        <Avatar className="h-20 w-20 mb-4">
          <AvatarImage src={patient.photo} alt={patient.full_name} />
          <AvatarFallback className="text-lg">{patient.initials}</AvatarFallback>
        </Avatar>

        {/* Patient Name */}
        <h3 className="text-lg font-bold mb-1">{patient.full_name}</h3>

        {/* Age & Gender */}
        <p className="text-sm text-muted-foreground mb-1">
          {patient.age} years, {patient.gender}
        </p>

        {/* MRN */}
        <p className="text-xs font-mono text-muted-foreground mb-4">{patient.mrn}</p>

        {/* Quick Stats */}
        <div className="w-full space-y-2 mb-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Total Visits:</span>
            <span className="font-medium">{patient.total_visits}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Last Vitals:</span>
            <span className="font-medium">
              {daysAgo !== null ? `${daysAgo} days ago` : 'N/A'}
            </span>
          </div>
          {patient.alert_count > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Alerts:</span>
              <span className="font-medium text-red-600">{patient.alert_count}</span>
            </div>
          )}
        </div>

        {/* Care Level Badge */}
        <Badge className={`${careLevelConfig[patient.care_level].className} mb-3`}>
          Care Level: {careLevelConfig[patient.care_level].label}
        </Badge>

        {/* Primary Caregiver */}
        {patient.primary_caregiver_name && (
          <div className="flex items-center gap-2 mb-3">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs">
                {patient.primary_caregiver_name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-muted-foreground">
              {patient.primary_caregiver_name}
            </span>
          </div>
        )}

        {/* Primary Diagnosis */}
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {patient.primary_diagnosis}
        </p>

        {/* Action Buttons */}
        <div className="w-full space-y-2">
          <Button
            className="w-full"
            onClick={() => navigate(`/patients/${patient.id}`)}
          >
            View Profile
          </Button>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="icon" 
              title="Schedule Visit"
              onClick={(e) => {
                e.stopPropagation();
                setScheduleModalOpen(true);
              }}
            >
              <Calendar className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="icon" 
              title="Message"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/messages');
              }}
            >
              <MessageSquare className="h-4 w-4" />
            </Button>
            {patient.alert_count > 0 && (
              <Button variant="outline" size="icon" title="View Alerts">
                <AlertCircle className="h-4 w-4 text-red-600" />
              </Button>
            )}
          </div>
        </div>
      </div>

      <ScheduleVisitModal
        open={scheduleModalOpen}
        onOpenChange={setScheduleModalOpen}
        patientId={patient.id}
        patientName={patient.full_name}
      />
    </Card>
  );
}
