-- Create operation_assignments table for tracking individual responder assignments
CREATE TABLE operation_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    operation_id UUID NOT NULL REFERENCES operations(id) ON DELETE CASCADE,
    responder_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'en_route', 'on_scene', 'completed')),
    responded_at TIMESTAMP WITH TIME ZONE,
    eta_minutes INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_operation_assignments_operation_id ON operation_assignments(operation_id);
CREATE INDEX idx_operation_assignments_responder_id ON operation_assignments(responder_id);
CREATE INDEX idx_operation_assignments_status ON operation_assignments(status);

-- Create unique index to prevent duplicate assignments per responder per operation
CREATE UNIQUE INDEX idx_unique_responder_assignment
    ON operation_assignments(operation_id, responder_id);

-- Grant permissions
GRANT ALL ON TABLE operation_assignments TO service_role;
