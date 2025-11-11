import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Users, Loader2, Search, Clock, Activity, Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Patient {
  id: string;
  user_id: string | null;
  profiles: {
    full_name: string;
    email: string;
  } | null;
  activeVisitsCount?: number;
  upcomingVisitsCount?: number;
}

interface AssignedPatient {
  patient_id: string;
  is_active: boolean;
}

interface AssignPatientsModalProps {
  isOpen: boolean;
  onClose: () => void;
  caregiverId: string;
  caregiverName: string;
}

export function AssignPatientsModal({ isOpen, onClose, caregiverId, caregiverName }: AssignPatientsModalProps) {
  const { toast } = useToast();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [assignedPatients, setAssignedPatients] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'busy'>('all');

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen, caregiverId]);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch all patients
      const { data: patientsData, error: patientsError } = await supabase
        .from('patients')
        .select(`
          id,
          user_id,
          profiles:user_id (
            full_name,
            email
          )
        `)
        .order('created_at', { ascending: false });

      if (patientsError) throw patientsError;

      // Fetch visit counts for each patient
      const now = new Date().toISOString();
      const { data: visitsData } = await supabase
        .from('visits')
        .select('patient_id, status, scheduled_start')
        .in('status', ['scheduled', 'in-progress', 'checked-in']);

      // Count active and upcoming visits per patient
      const visitCounts = (visitsData || []).reduce((acc, visit) => {
        if (!acc[visit.patient_id]) {
          acc[visit.patient_id] = { active: 0, upcoming: 0 };
        }
        if (visit.status === 'in-progress' || visit.status === 'checked-in') {
          acc[visit.patient_id].active++;
        } else if (visit.status === 'scheduled') {
          acc[visit.patient_id].upcoming++;
        }
        return acc;
      }, {} as Record<string, { active: number; upcoming: number }>);

      // Attach visit counts to patients
      const patientsWithStatus = (patientsData || []).map(patient => ({
        ...patient,
        activeVisitsCount: visitCounts[patient.id]?.active || 0,
        upcomingVisitsCount: visitCounts[patient.id]?.upcoming || 0,
      }));

      // Fetch current assignments for this caregiver
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('caregiver_patients')
        .select('patient_id, is_active')
        .eq('caregiver_id', caregiverId)
        .eq('is_active', true);

      if (assignmentsError) throw assignmentsError;

      setPatients(patientsWithStatus);
      setAssignedPatients(new Set((assignmentsData || []).map(a => a.patient_id)));
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = useMemo(() => {
    let filtered = patients;
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((patient) => {
        const name = patient.profiles?.full_name?.toLowerCase() || '';
        const email = patient.profiles?.email?.toLowerCase() || '';
        return name.includes(query) || email.includes(query);
      });
    }
    
    // Filter by availability status
    if (availabilityFilter === 'available') {
      filtered = filtered.filter(p => p.activeVisitsCount === 0 && p.upcomingVisitsCount === 0);
    } else if (availabilityFilter === 'busy') {
      filtered = filtered.filter(p => (p.activeVisitsCount || 0) > 0);
    }
    
    return filtered;
  }, [patients, searchQuery, availabilityFilter]);

  const handleTogglePatient = (patientId: string) => {
    const newAssigned = new Set(assignedPatients);
    if (newAssigned.has(patientId)) {
      newAssigned.delete(patientId);
    } else {
      newAssigned.add(patientId);
    }
    setAssignedPatients(newAssigned);
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Get current user ID
      const { data: { user } } = await supabase.auth.getUser();
      const currentUserId = user?.id;

      // Get current assignments from database
      const { data: currentAssignments, error: fetchError } = await supabase
        .from('caregiver_patients')
        .select('patient_id')
        .eq('caregiver_id', caregiverId)
        .eq('is_active', true);

      if (fetchError) throw fetchError;

      const currentPatientIds = new Set(currentAssignments?.map(a => a.patient_id) || []);
      
      // Determine which patients to add and which to remove
      const toAdd = Array.from(assignedPatients).filter(id => !currentPatientIds.has(id));
      const toRemove = Array.from(currentPatientIds).filter(id => !assignedPatients.has(id));

      // Add new assignments
      if (toAdd.length > 0) {
        const { error: insertError } = await supabase
          .from('caregiver_patients')
          .insert(
            toAdd.map(patient_id => ({
              caregiver_id: caregiverId,
              patient_id,
              assigned_by: currentUserId,
            }))
          );

        if (insertError) throw insertError;
      }

      // Deactivate removed assignments
      if (toRemove.length > 0) {
        const { error: updateError } = await supabase
          .from('caregiver_patients')
          .update({ is_active: false })
          .eq('caregiver_id', caregiverId)
          .in('patient_id', toRemove);

        if (updateError) throw updateError;
      }

      toast({
        title: 'Success',
        description: `Patient assignments updated for ${caregiverName}`,
      });

      onClose();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update assignments',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg md:text-xl">
            <Users className="h-5 w-5 flex-shrink-0" />
            <span className="truncate">Assign Patients to {caregiverName}</span>
          </DialogTitle>
          <DialogDescription>
            Select which patients this caregiver should be assigned to
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search patients by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              
              <Select value={availabilityFilter} onValueChange={(value: any) => setAvailabilityFilter(value)}>
                <SelectTrigger className="w-full sm:w-[180px] bg-background">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent className="bg-background border shadow-lg z-50">
                  <SelectItem value="all">All Patients</SelectItem>
                  <SelectItem value="available">Available Only</SelectItem>
                  <SelectItem value="busy">Busy Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <ScrollArea className="flex-1 -mx-6 px-6 md:pr-4">
              <div className="space-y-3 pb-4">
                {patients.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No patients available
                  </div>
                ) : filteredPatients.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No patients found matching "{searchQuery}"
                  </div>
                ) : (
                  filteredPatients.map((patient) => (
                    <div
                      key={patient.id}
                      className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
                    >
                      <Checkbox
                        id={patient.id}
                        checked={assignedPatients.has(patient.id)}
                        onCheckedChange={() => handleTogglePatient(patient.id)}
                        className="mt-1"
                      />
                      <label
                        htmlFor={patient.id}
                        className="flex-1 cursor-pointer min-w-0"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="font-medium text-foreground truncate">
                            {patient.profiles?.full_name || 'Unknown Patient'}
                          </div>
                          {patient.activeVisitsCount! > 0 && (
                            <Badge variant="destructive" className="text-xs gap-1">
                              <Activity className="h-3 w-3" />
                              Busy
                            </Badge>
                          )}
                          {patient.activeVisitsCount === 0 && patient.upcomingVisitsCount! > 0 && (
                            <Badge variant="secondary" className="text-xs gap-1">
                              <Clock className="h-3 w-3" />
                              {patient.upcomingVisitsCount} upcoming
                            </Badge>
                          )}
                          {patient.activeVisitsCount === 0 && patient.upcomingVisitsCount === 0 && (
                            <Badge variant="outline" className="text-xs">
                              Available
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground truncate">
                          {patient.profiles?.email || 'No email'}
                        </div>
                      </label>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3 pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={onClose} 
                disabled={saving}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSave} 
                disabled={saving}
                className="w-full sm:w-auto"
              >
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Assignments
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
