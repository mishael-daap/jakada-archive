-- Enable UUID support
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

---------------------------------------------------
-- USERS (identity layer)
---------------------------------------------------
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT UNIQUE NOT NULL,
    phone_number TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

---------------------------------------------------
-- CREDENTIALS (FIDO2 / WebAuthn public keys)
---------------------------------------------------
CREATE TABLE credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    credential_id TEXT UNIQUE NOT NULL,
    public_key TEXT NOT NULL,
    sign_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

---------------------------------------------------
-- CHALLENGES (temporary auth state)
---------------------------------------------------
CREATE TABLE challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    challenge TEXT UNIQUE NOT NULL,
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '5 minutes'),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

---------------------------------------------------
-- PERFORMANCE INDEXES (important)
---------------------------------------------------
CREATE INDEX idx_credentials_user_id ON credentials(user_id);
CREATE INDEX idx_challenges_user_id ON challenges(user_id);