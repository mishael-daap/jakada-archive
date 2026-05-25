-- Create operations table for responder dispatch
CREATE TABLE operations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_id UUID NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
    operator_id UUID NOT NULL REFERENCES users(id),
    status TEXT DEFAULT 'pending_dispatch' CHECK (status IN ('pending_dispatch', 'active', 'completed', 'cancelled', 'failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Add operation_id to alerts table for linking
ALTER TABLE alerts ADD COLUMN IF NOT EXISTS operation_id UUID REFERENCES operations(id) ON DELETE SET NULL;

-- Create indexes for performance
CREATE INDEX idx_operations_alert_id ON operations(alert_id);
CREATE INDEX idx_operations_operator_id ON operations(operator_id);
CREATE INDEX idx_operations_status ON operations(status);
CREATE INDEX idx_alerts_operation_id ON alerts(operation_id);

-- Grant permissions
GRANT ALL ON TABLE operations TO service_role;
