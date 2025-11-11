-- Fix infinite recursion between caregiver_patients and patients tables
-- Issue: caregiver_patients policy queries patients, patients policy queries caregiver_patients

-- Drop the problematic policy on caregiver_patients
DROP POLICY IF EXISTS "Patients can view their caregivers" ON public.caregiver_patients;

-- Recreate the policy using the existing security definer function to avoid recursion
CREATE POLICY "Patients can view their caregivers"
ON public.caregiver_patients
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'patient'::app_role)
  AND patient_id IN (SELECT patient_id FROM public.get_user_patient_ids(auth.uid()))
);