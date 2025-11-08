-- Create caregiver_patients junction table for many-to-many relationship
CREATE TABLE public.caregiver_patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  caregiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  assigned_by UUID REFERENCES auth.users(id),
  is_active BOOLEAN DEFAULT true,
  notes TEXT,
  UNIQUE(caregiver_id, patient_id)
);

-- Enable RLS
ALTER TABLE public.caregiver_patients ENABLE ROW LEVEL SECURITY;

-- Coordinators can manage all assignments
CREATE POLICY "Coordinators can manage caregiver assignments"
ON public.caregiver_patients
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'coordinator'::app_role));

-- Caregivers can view their own assignments
CREATE POLICY "Caregivers can view their assignments"
ON public.caregiver_patients
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'caregiver'::app_role) 
  AND caregiver_id = auth.uid()
);

-- Patients can view their caregiver assignments
CREATE POLICY "Patients can view their caregivers"
ON public.caregiver_patients
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'patient'::app_role)
  AND patient_id IN (
    SELECT id FROM public.patients WHERE user_id = auth.uid()
  )
);

-- Create index for performance
CREATE INDEX idx_caregiver_patients_caregiver ON public.caregiver_patients(caregiver_id);
CREATE INDEX idx_caregiver_patients_patient ON public.caregiver_patients(patient_id);

-- Update patients RLS policy to include caregiver_patients relationship
CREATE POLICY "Caregivers can view patients via assignment"
ON public.patients
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'caregiver'::app_role) 
  AND id IN (
    SELECT patient_id 
    FROM public.caregiver_patients 
    WHERE caregiver_id = auth.uid() AND is_active = true
  )
);