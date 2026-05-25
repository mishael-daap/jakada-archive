CREATE TABLE crowd_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id UUID NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer BOOLEAN,
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE crowd_verifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE crowd_verifications REPLICA IDENTITY FULL;

GRANT ALL ON TABLE crowd_verifications TO service_role;