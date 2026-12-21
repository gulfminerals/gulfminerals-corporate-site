-- Gulf Minerals Enquiries Table (run on Neon)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  business_email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  country TEXT NOT NULL,
  message TEXT NOT NULL,
  admin_email_status TEXT DEFAULT 'pending',
  customer_email_status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_business_email ON enquiries (business_email);
