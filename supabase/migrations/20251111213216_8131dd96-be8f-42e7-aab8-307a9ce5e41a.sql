-- Fix infinite recursion in user_roles RLS policies

-- Drop the problematic "Users can view all roles" policy
DROP POLICY IF EXISTS "Users can view all roles" ON public.user_roles;

-- Create a simple SELECT policy that doesn't cause recursion
-- Users should be able to read ALL roles for the app to function
CREATE POLICY "Anyone can view roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (true);

-- The bootstrap policy for managing roles is fine, it only applies to INSERT/UPDATE/DELETE
-- which won't be called during authentication