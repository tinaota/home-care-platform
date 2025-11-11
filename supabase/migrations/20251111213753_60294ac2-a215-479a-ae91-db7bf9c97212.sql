-- Fix the infinite recursion by splitting the policies

-- Drop the problematic ALL policy
DROP POLICY IF EXISTS "Coordinators can manage roles with bootstrap" ON public.user_roles;

-- Create separate policies for INSERT, UPDATE, DELETE (not SELECT)
CREATE POLICY "Coordinators can insert roles with bootstrap"
ON public.user_roles
FOR INSERT
TO public
WITH CHECK (
  public.has_role(auth.uid(), 'coordinator'::app_role)
  OR
  NOT EXISTS (
    SELECT 1 FROM public.user_roles WHERE role = 'coordinator'::app_role
  )
);

CREATE POLICY "Coordinators can update roles"
ON public.user_roles
FOR UPDATE
TO public
USING (
  public.has_role(auth.uid(), 'coordinator'::app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'coordinator'::app_role)
);

CREATE POLICY "Coordinators can delete roles"
ON public.user_roles
FOR DELETE
TO public
USING (
  public.has_role(auth.uid(), 'coordinator'::app_role)
);