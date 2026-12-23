-- FleetFlow Phase 1 Baseline Migration
-- Establishes schema tracking and system metadata table.
-- Domain tables (users, vehicles, drivers, customers, shipments, etc.) will be added in subsequent phases.

CREATE TABLE IF NOT EXISTS system_metadata (
    meta_key VARCHAR(100) PRIMARY KEY,
    meta_value VARCHAR(255) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO system_metadata (meta_key, meta_value)
SELECT 'schema.phase', 'PHASE_1_INIT'
WHERE NOT EXISTS (
    SELECT 1 FROM system_metadata WHERE meta_key = 'schema.phase'
);
