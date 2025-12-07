-- ============================================================================
-- OLynk AI - Complete Database Schema for Supabase
-- ============================================================================
-- This script creates the entire database schema for OLynk AI platform
-- Run this in your Supabase SQL Editor (one-time setup)
-- 
-- What this script does:
-- 1. Enables required PostgreSQL extensions
-- 2. Creates all tables in dependency order
-- 3. Creates indexes for performance
-- 4. Sets up Row Level Security (RLS)
-- 5. Creates security policies
-- 6. Sets up triggers for auto-updating timestamps
--
-- Safe to run multiple times (idempotent)
-- ============================================================================

-- ============================================================================
-- STEP 1: Enable Extensions
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- STEP 2: Create Tables (in dependency order)
-- ============================================================================

-- File Uploads Table (parent table - no dependencies)
CREATE TABLE IF NOT EXISTS file_uploads (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    filename TEXT NOT NULL,
    upload_type TEXT,
    data_category TEXT,
    file_size BIGINT,
    row_count INTEGER,
    column_count INTEGER,
    status TEXT DEFAULT 'completed',
    uploaded_by TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Conversations Table (parent table - no dependencies)
CREATE TABLE IF NOT EXISTS conversations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    conversation_id TEXT UNIQUE NOT NULL,
    title TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages Table (depends on conversations)
CREATE TABLE IF NOT EXISTS messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    conversation_id TEXT NOT NULL REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- CSV Data Table (depends on file_uploads)
CREATE TABLE IF NOT EXISTS csv_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    upload_id UUID REFERENCES file_uploads(id) ON DELETE CASCADE,
    row_index INTEGER NOT NULL,
    row_data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_upload_row UNIQUE (upload_id, row_index)
);

-- Analytics Data Table (standalone)
CREATE TABLE IF NOT EXISTS analytics_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    metric_name TEXT NOT NULL,
    metric_value NUMERIC,
    date DATE DEFAULT CURRENT_DATE,
    category TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Dashboard Summary Cache (standalone)
CREATE TABLE IF NOT EXISTS dashboard_cache (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    cache_key TEXT UNIQUE NOT NULL,
    cache_data JSONB NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Schema Registry (depends on file_uploads)
CREATE TABLE IF NOT EXISTS schema_registry (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    upload_id UUID REFERENCES file_uploads(id) ON DELETE CASCADE,
    column_name TEXT NOT NULL,
    detected_type TEXT NOT NULL,
    sample_values JSONB,
    null_count INTEGER,
    unique_count INTEGER,
    quality_score NUMERIC(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_upload_column UNIQUE (upload_id, column_name)
);

-- Integrations (standalone)
CREATE TABLE IF NOT EXISTS integrations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    integration_type TEXT NOT NULL,
    connection_name TEXT,
    credentials JSONB,
    last_sync TIMESTAMP WITH TIME ZONE,
    sync_status TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Forecasts (depends on file_uploads)
CREATE TABLE IF NOT EXISTS forecasts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    upload_id UUID REFERENCES file_uploads(id) ON DELETE CASCADE,
    metric_name TEXT NOT NULL,
    forecast_data JSONB NOT NULL,
    confidence_interval JSONB,
    model_type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Waitlist Table (standalone - with all columns from start)
CREATE TABLE IF NOT EXISTS waitlist (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    first_name TEXT,
    last_name TEXT,
    company_name TEXT,
    phone TEXT,
    role TEXT,  -- Job title/role
    website_url TEXT,  -- Website or LinkedIn URL
    industry TEXT,  -- Industry/sector
    challenge TEXT,  -- Biggest operational challenge
    notes TEXT,  -- Additional notes
    source TEXT,  -- Referral source / Where they heard about us
    status TEXT DEFAULT 'pending',  -- pending, contacted, invited
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- STEP 3: Create Indexes for Performance
-- ============================================================================

-- File uploads indexes
CREATE INDEX IF NOT EXISTS idx_file_uploads_created_at ON file_uploads(created_at DESC);

-- CSV data indexes
CREATE INDEX IF NOT EXISTS idx_csv_data_upload_id ON csv_data(upload_id);
CREATE INDEX IF NOT EXISTS idx_csv_data_row_index ON csv_data(row_index);
CREATE INDEX IF NOT EXISTS idx_csv_data_upload_row ON csv_data(upload_id, row_index);
CREATE INDEX IF NOT EXISTS idx_csv_data_row_data_gin ON csv_data USING GIN (row_data);

-- Conversations indexes
CREATE INDEX IF NOT EXISTS idx_conversations_conversation_id ON conversations(conversation_id);

-- Messages indexes
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);

-- Analytics indexes
CREATE INDEX IF NOT EXISTS idx_analytics_date ON analytics_data(date DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_category ON analytics_data(category);

-- Dashboard cache indexes
CREATE INDEX IF NOT EXISTS idx_dashboard_cache_expires_at ON dashboard_cache(expires_at);

-- Schema registry indexes
CREATE INDEX IF NOT EXISTS idx_schema_registry_upload_id ON schema_registry(upload_id);

-- Integrations indexes
CREATE INDEX IF NOT EXISTS idx_integrations_type ON integrations(integration_type);

-- Forecasts indexes
CREATE INDEX IF NOT EXISTS idx_forecasts_created_at ON forecasts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_forecasts_upload_id ON forecasts(upload_id);

-- Waitlist indexes
CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist(email);
CREATE INDEX IF NOT EXISTS idx_waitlist_status ON waitlist(status);
CREATE INDEX IF NOT EXISTS idx_waitlist_created_at ON waitlist(created_at DESC);

-- ============================================================================
-- STEP 4: Enable Row Level Security (RLS)
-- ============================================================================
DO $$
BEGIN
    -- Enable RLS on all tables
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'file_uploads') THEN
        ALTER TABLE file_uploads ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'csv_data') THEN
        ALTER TABLE csv_data ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'conversations') THEN
        ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'messages') THEN
        ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'analytics_data') THEN
        ALTER TABLE analytics_data ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'dashboard_cache') THEN
        ALTER TABLE dashboard_cache ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'schema_registry') THEN
        ALTER TABLE schema_registry ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'integrations') THEN
        ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'forecasts') THEN
        ALTER TABLE forecasts ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'waitlist') THEN
        ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- ============================================================================
-- STEP 5: Create Security Policies (Public Access for MVP)
-- ============================================================================
-- Note: These policies allow public access for MVP. You should restrict these
-- in production based on your authentication requirements.

DO $$
BEGIN
    -- ========== FILE_UPLOADS POLICIES ==========
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'file_uploads' AND policyname = 'Allow public read') THEN
        CREATE POLICY "Allow public read" ON file_uploads FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'file_uploads' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON file_uploads FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'file_uploads' AND policyname = 'Allow public update') THEN
        CREATE POLICY "Allow public update" ON file_uploads FOR UPDATE USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'file_uploads' AND policyname = 'Allow public delete') THEN
        CREATE POLICY "Allow public delete" ON file_uploads FOR DELETE USING (true);
    END IF;

    -- ========== CSV_DATA POLICIES ==========
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'csv_data' AND policyname = 'Allow public read') THEN
        CREATE POLICY "Allow public read" ON csv_data FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'csv_data' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON csv_data FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'csv_data' AND policyname = 'Allow public update') THEN
        CREATE POLICY "Allow public update" ON csv_data FOR UPDATE USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'csv_data' AND policyname = 'Allow public delete') THEN
        CREATE POLICY "Allow public delete" ON csv_data FOR DELETE USING (true);
    END IF;

    -- ========== CONVERSATIONS POLICIES ==========
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'conversations' AND policyname = 'Allow public read') THEN
        CREATE POLICY "Allow public read" ON conversations FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'conversations' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON conversations FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'conversations' AND policyname = 'Allow public update') THEN
        CREATE POLICY "Allow public update" ON conversations FOR UPDATE USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'conversations' AND policyname = 'Allow public delete') THEN
        CREATE POLICY "Allow public delete" ON conversations FOR DELETE USING (true);
    END IF;

    -- ========== MESSAGES POLICIES ==========
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'messages' AND policyname = 'Allow public read') THEN
        CREATE POLICY "Allow public read" ON messages FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'messages' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON messages FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'messages' AND policyname = 'Allow public update') THEN
        CREATE POLICY "Allow public update" ON messages FOR UPDATE USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'messages' AND policyname = 'Allow public delete') THEN
        CREATE POLICY "Allow public delete" ON messages FOR DELETE USING (true);
    END IF;

    -- ========== ANALYTICS_DATA POLICIES ==========
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'analytics_data' AND policyname = 'Allow public read') THEN
        CREATE POLICY "Allow public read" ON analytics_data FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'analytics_data' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON analytics_data FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'analytics_data' AND policyname = 'Allow public delete') THEN
        CREATE POLICY "Allow public delete" ON analytics_data FOR DELETE USING (true);
    END IF;

    -- ========== DASHBOARD_CACHE POLICIES ==========
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'dashboard_cache' AND policyname = 'Allow public read') THEN
        CREATE POLICY "Allow public read" ON dashboard_cache FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'dashboard_cache' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON dashboard_cache FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'dashboard_cache' AND policyname = 'Allow public update') THEN
        CREATE POLICY "Allow public update" ON dashboard_cache FOR UPDATE USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'dashboard_cache' AND policyname = 'Allow public delete') THEN
        CREATE POLICY "Allow public delete" ON dashboard_cache FOR DELETE USING (true);
    END IF;

    -- ========== SCHEMA_REGISTRY POLICIES ==========
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'schema_registry' AND policyname = 'Allow public read') THEN
        CREATE POLICY "Allow public read" ON schema_registry FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'schema_registry' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON schema_registry FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'schema_registry' AND policyname = 'Allow public update') THEN
        CREATE POLICY "Allow public update" ON schema_registry FOR UPDATE USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'schema_registry' AND policyname = 'Allow public delete') THEN
        CREATE POLICY "Allow public delete" ON schema_registry FOR DELETE USING (true);
    END IF;

    -- ========== INTEGRATIONS POLICIES ==========
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'integrations' AND policyname = 'Allow public read') THEN
        CREATE POLICY "Allow public read" ON integrations FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'integrations' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON integrations FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'integrations' AND policyname = 'Allow public update') THEN
        CREATE POLICY "Allow public update" ON integrations FOR UPDATE USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'integrations' AND policyname = 'Allow public delete') THEN
        CREATE POLICY "Allow public delete" ON integrations FOR DELETE USING (true);
    END IF;

    -- ========== FORECASTS POLICIES ==========
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'forecasts' AND policyname = 'Allow public read') THEN
        CREATE POLICY "Allow public read" ON forecasts FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'forecasts' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON forecasts FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'forecasts' AND policyname = 'Allow public update') THEN
        CREATE POLICY "Allow public update" ON forecasts FOR UPDATE USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'forecasts' AND policyname = 'Allow public delete') THEN
        CREATE POLICY "Allow public delete" ON forecasts FOR DELETE USING (true);
    END IF;

    -- ========== WAITLIST POLICIES ==========
    -- Public can insert (sign up), but only service role can read
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'waitlist' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON waitlist FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'waitlist' AND policyname = 'Allow service role read') THEN
        CREATE POLICY "Allow service role read" ON waitlist FOR SELECT USING (auth.role() = 'service_role');
    END IF;
END $$;

-- ============================================================================
-- STEP 6: Create Triggers for Auto-Updating Timestamps
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for file_uploads
DROP TRIGGER IF EXISTS update_file_uploads_updated_at ON file_uploads;
CREATE TRIGGER update_file_uploads_updated_at 
    BEFORE UPDATE ON file_uploads
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Triggers for conversations
DROP TRIGGER IF EXISTS update_conversations_updated_at ON conversations;
CREATE TRIGGER update_conversations_updated_at 
    BEFORE UPDATE ON conversations
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Triggers for integrations
DROP TRIGGER IF EXISTS update_integrations_updated_at ON integrations;
CREATE TRIGGER update_integrations_updated_at 
    BEFORE UPDATE ON integrations
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Triggers for waitlist
DROP TRIGGER IF EXISTS update_waitlist_updated_at ON waitlist;
CREATE TRIGGER update_waitlist_updated_at 
    BEFORE UPDATE ON waitlist
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- VERIFICATION: Check that all tables were created
-- ============================================================================
SELECT 
    table_name,
    (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public' 
    AND table_name IN (
        'file_uploads', 'csv_data', 'conversations', 'messages',
        'analytics_data', 'dashboard_cache', 'schema_registry',
        'integrations', 'forecasts', 'waitlist'
    )
ORDER BY table_name;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
SELECT '✅ Database schema created successfully! All tables, indexes, policies, and triggers are in place.' as status;

