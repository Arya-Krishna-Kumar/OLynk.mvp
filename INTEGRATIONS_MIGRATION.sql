-- ============================================================================
-- Migration: Add tenant_id to existing integrations table
-- ============================================================================
-- Run this AFTER running INTEGRATIONS_SCHEMA.sql if you have an existing
-- integrations table without tenant_id

-- Add tenant_id column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'integrations' AND column_name = 'tenant_id'
    ) THEN
        -- Add tenant_id column
        ALTER TABLE integrations ADD COLUMN tenant_id UUID;
        
        -- Create index
        CREATE INDEX IF NOT EXISTS idx_integrations_tenant_id ON integrations(tenant_id);
        
        -- Add foreign key constraint (if tenants table exists)
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'tenants') THEN
            ALTER TABLE integrations 
            ADD CONSTRAINT fk_integrations_tenant 
            FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE;
        END IF;
        
        -- Update RLS policy to include tenant_id check
        -- Note: You may need to manually update existing integrations with tenant_id values
        RAISE NOTICE 'tenant_id column added to integrations table. Please update existing rows with tenant_id values.';
    ELSE
        RAISE NOTICE 'tenant_id column already exists in integrations table.';
    END IF;
END $$;

-- ============================================================================
-- Update RLS policies for integrations table
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view integrations in their tenant" ON integrations;
DROP POLICY IF EXISTS "Service role can manage integrations" ON integrations;

-- Create new tenant-aware policies
CREATE POLICY "Users can view integrations in their tenant"
    ON integrations FOR SELECT
    USING (tenant_id = get_user_tenant_id());

CREATE POLICY "Service role can manage integrations"
    ON integrations FOR ALL
    USING (true)
    WITH CHECK (true);

-- ============================================================================
-- Verification
-- ============================================================================
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'integrations'
ORDER BY ordinal_position;

