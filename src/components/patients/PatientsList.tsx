import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Eye, Calendar, MessageSquare } from 'lucide-react';
import { PatientData } from '@/data/mockPatientsData';
import { useNavigate } from 'react-router-dom';
import { ScheduleVisitModal } from './ScheduleVisitModal';

interface PatientsListProps {
  patients: PatientData[];
  selectedPatients: string[];
  onSelectPatient: (id: string) => void;
  onSelectAll: (checked: boolean) => void;
}

export function PatientsList({
  patients,
  selectedPatients,
  onSelectPatient,
  onSelectAll,
}: PatientsListProps) {
  const navigate = useNavigate();
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedPatientForSchedule, setSelectedPatientForSchedule] = useState<PatientData | null>(null);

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
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox
                checked={selectedPatients.length === patients.length && patients.length > 0}
                onCheckedChange={onSelectAll}
              />
            </TableHead>
            <TableHead>Patient</TableHead>
            <TableHead>MRN</TableHead>
            <TableHead>Age/Gender</TableHead>
            <TableHead>Care Level</TableHead>
            <TableHead>Primary Caregiver</TableHead>
            <TableHead>Last Visit</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.map((patient) => (
            <TableRow
              key={patient.id}
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => navigate(`/patients/${patient.id}`)}
            >
              <TableCell onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={selectedPatients.includes(patient.id)}
                  onCheckedChange={() => onSelectPatient(patient.id)}
                />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={patient.photo} alt={patient.full_name} />
                    <AvatarFallback>{patient.initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{patient.full_name}</div>
                    <div className="text-sm text-muted-foreground line-clamp-1">
                      {patient.primary_diagnosis}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <span className="font-mono text-sm">{patient.mrn}</span>
              </TableCell>
              <TableCell>
                {patient.age} / {patient.gender.charAt(0)}
              </TableCell>
              <TableCell>
                <Badge className={careLevelConfig[patient.care_level].className}>
                  {careLevelConfig[patient.care_level].label}
                </Badge>
              </TableCell>
              <TableCell>
                {patient.primary_caregiver_name ? (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {patient.primary_caregiver_name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{patient.primary_caregiver_name}</span>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">Unassigned</span>
                )}
              </TableCell>
              <TableCell>
                {patient.last_visit_date
                  ? new Date(patient.last_visit_date).toLocaleDateString()
                  : 'N/A'}
              </TableCell>
              <TableCell>
                <Badge className={statusConfig[patient.status].className}>
                  {statusConfig[patient.status].label}
                </Badge>
              </TableCell>
              <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                <div className="flex gap-1 justify-end">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => navigate(`/patients/${patient.id}`)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => {
                      setSelectedPatientForSchedule(patient);
                      setScheduleModalOpen(true);
                    }}
                  >
                    <Calendar className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => navigate('/messages')}
                  >
                    <MessageSquare className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {selectedPatientForSchedule && (
        <ScheduleVisitModal
          open={scheduleModalOpen}
          onOpenChange={setScheduleModalOpen}
          patientId={selectedPatientForSchedule.id}
          patientName={selectedPatientForSchedule.full_name}
        />
      )}
    </div>
  );
}
