-- HIPAA Compliance: Audit Logs Table
-- §164.312(b) - Audit Controls
-- 
-- This table stores all audit events for HIPAA compliance
-- Records authentication, PHI access, and system events

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  user_email TEXT,
  user_role TEXT,
  action TEXT NOT NULL CHECK (action IN (
    'LOGIN', 'LOGOUT', 'LOGIN_FAILED',
    'VIEW', 'CREATE', 'UPDATE', 'DELETE', 'EXPORT', 'PRINT',
    'ACCESS_DENIED'
  )),
  resource_type TEXT CHECK (resource_type IN (
    'PATIENT', 'VISIT', 'VITALS', 'DOCUMENT', 'MESSAGE',
    'CAREGIVER', 'USER', 'SETTINGS', 'REPORT'
  )),
  resource_id TEXT,
  ip_address TEXT,
  user_agent TEXT,
  metadata JSONB,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  success BOOLEAN NOT NULL DEFAULT true,
  error_message TEXT,
  
  -- Indexes for performance
  CONSTRAINT audit_logs_user_id_idx CHECK (user_id IS NOT NULL),
  CONSTRAINT audit_logs_action_idx CHECK (action IS NOT NULL)
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON audit_logs(resource_type, resource_id) WHERE resource_type IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_audit_logs_success ON audit_logs(success) WHERE success = false;

-- Enable Row Level Security
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Only coordinators (administrators) can view audit logs
CREATE POLICY "Coordinators can view audit logs"
  ON audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'coordinator'
    )
  );

-- Policy: System can insert audit logs (service role)
-- This allows the application to log events
CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (true);

-- Policy: No updates or deletes allowed (audit logs are immutable)
-- This ensures audit trail integrity
CREATE POLICY "Audit logs are immutable"
  ON audit_logs FOR UPDATE
  USING (false);

CREATE POLICY "Audit logs cannot be deleted"
  ON audit_logs FOR DELETE
  USING (false);

-- Add comment for documentation
COMMENT ON TABLE audit_logs IS 'HIPAA audit trail for all system events and PHI access';
COMMENT ON COLUMN audit_logs.user_id IS 'ID of user who performed the action';
COMMENT ON COLUMN audit_logs.action IS 'Type of action performed';
COMMENT ON COLUMN audit_logs.resource_type IS 'Type of resource accessed';
COMMENT ON COLUMN audit_logs.resource_id IS 'ID of specific resource accessed';
COMMENT ON COLUMN audit_logs.ip_address IS 'IP address of user';
COMMENT ON COLUMN audit_logs.metadata IS 'Additional context about the action';
COMMENT ON COLUMN audit_logs.timestamp IS 'When the action occurred';
COMMENT ON COLUMN audit_logs.success IS 'Whether the action succeeded';

-- Optional: Create a function to automatically clean up old audit logs
-- (Retention policy - keep logs for 7 years per HIPAA requirements)
CREATE OR REPLACE FUNCTION cleanup_old_audit_logs()
RETURNS void AS $$
BEGIN
  -- HIPAA requires 6 years retention, we use 7 for safety
  DELETE FROM audit_logs
  WHERE timestamp < NOW() - INTERVAL '7 years';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Optional: Create a scheduled job to run cleanup (requires pg_cron extension)
-- SELECT cron.schedule('cleanup-audit-logs', '0 0 1 * *', 'SELECT cleanup_old_audit_logs()');
