import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Users, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Patient {
  id: string;
  user_id: string | null;
  profiles: {
    full_name: string;
    email: string;
  } | null;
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

      // Fetch current assignments for this caregiver
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('caregiver_patients')
        .select('patient_id, is_active')
        .eq('caregiver_id', caregiverId)
        .eq('is_active', true);

      if (assignmentsError) throw assignmentsError;

      setPatients(patientsData || []);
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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Assign Patients to {caregiverName}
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
            <ScrollArea className="max-h-[400px] pr-4">
              <div className="space-y-3">
                {patients.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No patients available
                  </div>
                ) : (
                  patients.map((patient) => (
                    <div
                      key={patient.id}
                      className="flex items-center space-x-3 p-3 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
                    >
                      <Checkbox
                        id={patient.id}
                        checked={assignedPatients.has(patient.id)}
                        onCheckedChange={() => handleTogglePatient(patient.id)}
                      />
                      <label
                        htmlFor={patient.id}
                        className="flex-1 cursor-pointer"
                      >
                        <div className="font-medium text-foreground">
                          {patient.profiles?.full_name || 'Unknown Patient'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {patient.profiles?.email || 'No email'}
                        </div>
                      </label>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving}>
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
