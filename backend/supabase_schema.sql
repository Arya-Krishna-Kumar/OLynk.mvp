-- OLynk AI Database Schema for Supabase
-- Run this in your Supabase SQL Editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- File Uploads Table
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

-- Conversations Table  
CREATE TABLE IF NOT EXISTS conversations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    conversation_id TEXT UNIQUE NOT NULL,
    title TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages Table
CREATE TABLE IF NOT EXISTS messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    conversation_id TEXT NOT NULL REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- CSV Data Table - Stores actual CSV row data
CREATE TABLE IF NOT EXISTS csv_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    upload_id UUID REFERENCES file_uploads(id) ON DELETE CASCADE,
    row_index INTEGER NOT NULL,
    row_data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_upload_row UNIQUE (upload_id, row_index)
);

-- Analytics Data Table
CREATE TABLE IF NOT EXISTS analytics_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    metric_name TEXT NOT NULL,
    metric_value NUMERIC,
    date DATE DEFAULT CURRENT_DATE,
    category TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Dashboard Summary Cache
CREATE TABLE IF NOT EXISTS dashboard_cache (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    cache_key TEXT UNIQUE NOT NULL,
    cache_data JSONB NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Schema Registry - Stores auto-detected schema for uploaded data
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

-- Integrations - Stores third-party integrations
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

-- Forecasts - Stores generated forecasts
CREATE TABLE IF NOT EXISTS forecasts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    upload_id UUID REFERENCES file_uploads(id) ON DELETE CASCADE,
    metric_name TEXT NOT NULL,
    forecast_data JSONB NOT NULL,
    confidence_interval JSONB,
    model_type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_file_uploads_created_at ON file_uploads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_csv_data_upload_id ON csv_data(upload_id);
CREATE INDEX IF NOT EXISTS idx_csv_data_row_index ON csv_data(row_index);
-- Composite index for efficient querying with ordering
CREATE INDEX IF NOT EXISTS idx_csv_data_upload_row ON csv_data(upload_id, row_index);
-- GIN index for JSONB queries on row_data
CREATE INDEX IF NOT EXISTS idx_csv_data_row_data_gin ON csv_data USING GIN (row_data);
CREATE INDEX IF NOT EXISTS idx_conversations_conversation_id ON conversations(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_date ON analytics_data(date DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_category ON analytics_data(category);
CREATE INDEX IF NOT EXISTS idx_dashboard_cache_expires_at ON dashboard_cache(expires_at);
CREATE INDEX IF NOT EXISTS idx_schema_registry_upload_id ON schema_registry(upload_id);
CREATE INDEX IF NOT EXISTS idx_integrations_type ON integrations(integration_type);
CREATE INDEX IF NOT EXISTS idx_forecasts_created_at ON forecasts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_forecasts_upload_id ON forecasts(upload_id);

-- Enable Row Level Security (RLS) - idempotent (safe to run multiple times)
DO $$
BEGIN
    -- Enable RLS on tables (these are idempotent, but we check for safety)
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
END $$;

-- Create policies for public access (for MVP) - only if they don't exist
DO $$
BEGIN
    -- File uploads policies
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

    -- CSV data policies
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

    -- Conversations policies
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

    -- Messages policies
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

    -- Analytics data policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'analytics_data' AND policyname = 'Allow public read') THEN
        CREATE POLICY "Allow public read" ON analytics_data FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'analytics_data' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON analytics_data FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'analytics_data' AND policyname = 'Allow public delete') THEN
        CREATE POLICY "Allow public delete" ON analytics_data FOR DELETE USING (true);
    END IF;

    -- Dashboard cache policies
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
END $$;

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at (idempotent - drop if exists then create)
DROP TRIGGER IF EXISTS update_file_uploads_updated_at ON file_uploads;
CREATE TRIGGER update_file_uploads_updated_at BEFORE UPDATE ON file_uploads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_conversations_updated_at ON conversations;
CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON conversations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Waitlist Table - Stores signup attempts from non-approved users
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

-- Create index on waitlist email for quick lookups
CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist(email);
CREATE INDEX IF NOT EXISTS idx_waitlist_status ON waitlist(status);
CREATE INDEX IF NOT EXISTS idx_waitlist_created_at ON waitlist(created_at DESC);

-- Enable RLS on waitlist
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'waitlist') THEN
        ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Create policies for waitlist (public can insert, but only with service key can read)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'waitlist' AND policyname = 'Allow public insert') THEN
        CREATE POLICY "Allow public insert" ON waitlist FOR INSERT WITH CHECK (true);
    END IF;
    -- Allow service role to read (backend uses service key)
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'waitlist' AND policyname = 'Allow service role read') THEN
        CREATE POLICY "Allow service role read" ON waitlist FOR SELECT USING (auth.role() = 'service_role');
    END IF;
END $$;
