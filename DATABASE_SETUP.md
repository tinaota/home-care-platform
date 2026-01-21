# Database Setup for HIPAA Compliance

This document provides instructions for setting up the required database tables for HIPAA compliance.

## Prerequisites

- Supabase project created
- Database access (via Supabase Dashboard or SQL Editor)
- Admin/owner permissions

## Required Tables

### 1. Audit Logs Table

**Purpose:** Track all system events and PHI access for HIPAA §164.312(b) compliance

**Migration File:** `supabase/migrations/create_audit_logs.sql`

**To Apply:**

#### Option A: Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy and paste the contents of `create_audit_logs.sql`
5. Click **Run**

#### Option B: Supabase CLI
```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Run migration
supabase db push
```

**Verification:**
```sql
-- Check table exists
SELECT * FROM audit_logs LIMIT 1;

-- Verify indexes
SELECT indexname FROM pg_indexes WHERE tablename = 'audit_logs';

-- Check RLS policies
SELECT policyname, cmd FROM pg_policies WHERE tablename = 'audit_logs';
```

### 2. Patient Consents Table

**Purpose:** Store patient consent records for HIPAA §164.508 compliance

**Migration File:** `supabase/migrations/create_patient_consents.sql`

**To Apply:** Same process as audit_logs table above

**Verification:**
```sql
-- Check table exists
SELECT * FROM patient_consents LIMIT 1;

-- Verify constraints
SELECT conname FROM pg_constraint WHERE conrelid = 'patient_consents'::regclass;
```

## Update TypeScript Types

After creating the tables, regenerate Supabase types:

```bash
# Using Supabase CLI
supabase gen types typescript --project-id your-project-id > src/integrations/supabase/types.ts
```

Or manually in Supabase Dashboard:
1. Go to **Settings** → **API**
2. Scroll to **Project API keys**
3. Copy the TypeScript types
4. Replace contents of `src/integrations/supabase/types.ts`

## Row Level Security (RLS)

Both tables have RLS enabled with the following policies:

### Audit Logs
- **SELECT:** Only coordinators can view
- **INSERT:** System can insert (all authenticated users)
- **UPDATE/DELETE:** Disabled (immutable audit trail)

### Patient Consents
- **SELECT:** Patients can view own, coordinators/caregivers can view all
- **INSERT:** Only coordinators
- **UPDATE:** Only coordinators (for revocation)
- **DELETE:** Disabled

## Data Retention

### Audit Logs
- **HIPAA Requirement:** 6 years minimum
- **Implementation:** 7 years (for safety margin)
- **Cleanup:** Optional automated cleanup function included
- **Manual Cleanup:**
  ```sql
  SELECT cleanup_old_audit_logs();
  ```

### Patient Consents
- **Retention:** Indefinite (legal requirement)
- **Revocation:** Soft delete (sets is_revoked flag)

## Testing

### Test Audit Logging
```sql
-- Insert test audit log
INSERT INTO audit_logs (user_id, user_email, action, success)
VALUES ('test-user-id', 'test@example.com', 'LOGIN', true);

-- Query recent logs
SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 10;
```

### Test Patient Consents
```sql
-- Insert test consent
INSERT INTO patient_consents (
  patient_id,
  treatment_consent,
  privacy_practices_acknowledgment,
  patient_signature
) VALUES (
  'patient-uuid',
  true,
  true,
  'John Doe'
);

-- Query active consents
SELECT * FROM patient_consents WHERE is_revoked = false;
```

## Backup Configuration

**IMPORTANT:** Configure automated backups in Supabase:

1. Go to **Database** → **Backups**
2. Enable **Point-in-Time Recovery (PITR)** if available
3. Configure backup schedule (daily recommended)
4. Test restore procedure

## Security Checklist

- [ ] Audit logs table created with RLS
- [ ] Patient consents table created with RLS
- [ ] TypeScript types regenerated
- [ ] Policies verified and working
- [ ] Indexes created for performance
- [ ] Backup schedule configured
- [ ] Data retention policy documented
- [ ] Test data inserted and verified
- [ ] Application code updated to use new tables

## Troubleshooting

### Issue: "relation audit_logs does not exist"
**Solution:** Run the migration SQL in Supabase SQL Editor

### Issue: "permission denied for table audit_logs"
**Solution:** Check RLS policies are correctly configured

### Issue: TypeScript errors in auditLog.ts
**Solution:** Regenerate Supabase types after creating tables

### Issue: Cannot insert audit logs
**Solution:** Verify the INSERT policy allows your user role

## Next Steps

After database setup:

1. Remove `@ts-ignore` comments from `src/services/auditLog.ts`
2. Test audit logging in development
3. Verify consents are being stored correctly
4. Monitor audit log growth and performance
5. Set up log rotation if needed

## Support

For issues:
- Check Supabase logs in Dashboard → Logs
- Review RLS policies
- Verify user roles are correctly assigned
- Check application logs for errors
