-- Drop existing policy
DROP POLICY IF EXISTS "Only coordinators can manage roles" ON public.user_roles;

-- Create updated policy that allows bootstrapping
CREATE POLICY "Coordinators can manage roles with bootstrap"
ON public.user_roles
FOR ALL
USING (
  -- Allow if user is a coordinator
  public.has_role(auth.uid(), 'coordinator'::app_role)
  OR
  -- Allow bootstrapping: if no coordinators exist, anyone can add roles
  NOT EXISTS (
    SELECT 1 FROM public.user_roles WHERE role = 'coordinator'::app_role
  )
)
WITH CHECK (
  -- Same conditions for INSERT/UPDATE
  public.has_role(auth.uid(), 'coordinator'::app_role)
  OR
  NOT EXISTS (
    SELECT 1 FROM public.user_roles WHERE role = 'coordinator'::app_role
  )
);