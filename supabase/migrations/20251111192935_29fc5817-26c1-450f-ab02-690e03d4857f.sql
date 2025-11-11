-- Fix infinite recursion in patients and visits RLS policies
-- The issue: visits policy queries patients, patients policy queries visits = infinite loop

-- Drop the problematic recursive policies
DROP POLICY IF EXISTS "Caregivers can view assigned patients" ON public.patients;
DROP POLICY IF EXISTS "Patients can view own visits" ON public.visits;

-- Recreate patients policy without recursion - only use caregiver_patients table
-- This policy already exists and is safe, no recursion
-- The "Caregivers can view patients via assignment" policy is sufficient

-- Recreate visits policy for patients without querying patients table
-- Use a security definer function to break the recursion
CREATE OR REPLACE FUNCTION public.get_user_patient_ids(user_id uuid)
RETURNS TABLE(patient_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.patients WHERE user_id = user_id
$$;

-- Now create the visits policy using the function
CREATE POLICY "Patients can view own visits"
ON public.visits
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'patient'::app_role) 
  AND patient_id IN (SELECT patient_id FROM public.get_user_patient_ids(auth.uid()))
);