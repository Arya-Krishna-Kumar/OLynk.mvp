-- ============================================================================
-- Create Test Integration - Run this AFTER fixing the table structure
-- ============================================================================

-- Step 1: Get your tenant_id (run this first)
SELECT 
    p.id as user_id,
    p.email,
    p.tenant_id,
    t.name as tenant_name
FROM profiles p
JOIN tenants t ON p.tenant_id = t.id
WHERE p.email = 'your-email@example.com';  -- Replace with your email

-- Step 2: Create test integration (replace 'YOUR_TENANT_ID' with the tenant_id from Step 1)
INSERT INTO integrations (
    tenant_id,
    integration_type,
    connection_name,
    credentials,
    is_active,
    sync_status
)
VALUES (
    'YOUR_TENANT_ID',  -- Replace with tenant_id from Step 1
    'test',
    'Test Integration (Mock Data)',
    '{
        "test_mode": true,
        "source_type": "test",
        "num_orders": 20,
        "num_payments": 15,
        "start_date": "2024-01-01T00:00:00"
    }'::jsonb,
    true,
    'ready'
)
RETURNING 
    id as integration_id,
    tenant_id,
    integration_type,
    connection_name,
    is_active,
    sync_status;

-- Step 3: Verify it was created
SELECT * FROM integrations WHERE integration_type = 'test';



