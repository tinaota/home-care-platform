-- Fix test account roles
-- Run this in Supabase SQL Editor

-- Update coordinator@test.com to coordinator role
UPDATE user_roles 
SET role = 'coordinator'::app_role 
WHERE user_id = (
  SELECT id FROM auth.users WHERE email = 'coordinator@test.com'
);

-- Update caregiver@test.com to caregiver role
UPDATE user_roles 
SET role = 'caregiver'::app_role 
WHERE user_id = (
  SELECT id FROM auth.users WHERE email = 'caregiver@test.com'
);

-- Verify the changes
SELECT 
  u.email,
  ur.role,
  p.name
FROM auth.users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN profiles p ON u.id = p.id
WHERE u.email IN ('coordinator@test.com', 'caregiver@test.com')
ORDER BY u.email;
