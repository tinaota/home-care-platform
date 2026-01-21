-- Patient Consents Table
-- HIPAA §164.508 - Authorization for Uses and Disclosures
-- Stores patient consent records for treatment, privacy, and data sharing

CREATE TABLE IF NOT EXISTS patient_consents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Consent types
  treatment_consent BOOLEAN NOT NULL DEFAULT false,
  privacy_practices_acknowledgment BOOLEAN NOT NULL DEFAULT false,
  data_sharing BOOLEAN NOT NULL DEFAULT false,
  electronic_communication BOOLEAN NOT NULL DEFAULT false,
  
  -- Signature and date
  patient_signature TEXT NOT NULL,
  consent_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Revocation tracking
  is_revoked BOOLEAN NOT NULL DEFAULT false,
  revoked_date TIMESTAMPTZ,
  revocation_reason TEXT,
  
  -- Audit fields
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id),
  
  -- Constraints
  CONSTRAINT valid_consent_date CHECK (consent_date <= NOW()),
  CONSTRAINT valid_revocation CHECK (
    (is_revoked = false AND revoked_date IS NULL) OR
    (is_revoked = true AND revoked_date IS NOT NULL AND revoked_date >= consent_date)
  )
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_patient_consents_patient_id ON patient_consents(patient_id);
CREATE INDEX IF NOT EXISTS idx_patient_consents_active ON patient_consents(patient_id, is_revoked) WHERE is_revoked = false;
CREATE INDEX IF NOT EXISTS idx_patient_consents_date ON patient_consents(consent_date DESC);

-- Enable Row Level Security
ALTER TABLE patient_consents ENABLE ROW LEVEL SECURITY;

-- Policies
-- Patients can view their own consents
CREATE POLICY "Patients can view own consents"
  ON patient_consents FOR SELECT
  USING (
    patient_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role IN ('coordinator', 'caregiver')
    )
  );

-- Coordinators can insert consents
CREATE POLICY "Coordinators can create consents"
  ON patient_consents FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'coordinator'
    )
  );

-- Only coordinators can revoke consents (update)
CREATE POLICY "Coordinators can revoke consents"
  ON patient_consents FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'coordinator'
    )
  );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_patient_consents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER trigger_update_patient_consents_updated_at
  BEFORE UPDATE ON patient_consents
  FOR EACH ROW
  EXECUTE FUNCTION update_patient_consents_updated_at();

-- Comments
COMMENT ON TABLE patient_consents IS 'HIPAA patient consent records for treatment and data sharing';
COMMENT ON COLUMN patient_consents.treatment_consent IS 'Consent to receive treatment';
COMMENT ON COLUMN patient_consents.privacy_practices_acknowledgment IS 'Acknowledgment of HIPAA privacy notice';
COMMENT ON COLUMN patient_consents.data_sharing IS 'Consent to share information with family/caregivers';
COMMENT ON COLUMN patient_consents.electronic_communication IS 'Consent for electronic communications';
COMMENT ON COLUMN patient_consents.is_revoked IS 'Whether consent has been revoked';
