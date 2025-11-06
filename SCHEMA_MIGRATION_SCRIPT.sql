-- Migration script to add new constraints and indexes
-- Run this in Supabase SQL Editor after updating the schema

-- 1. Create csv_data table if it doesn't exist
CREATE TABLE IF NOT EXISTS csv_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    upload_id UUID REFERENCES file_uploads(id) ON DELETE CASCADE,
    row_index INTEGER NOT NULL,
    row_data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add unique constraint to csv_data (prevents duplicate rows) - only if constraint doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'unique_upload_row'
    ) THEN
        ALTER TABLE csv_data 
        ADD CONSTRAINT unique_upload_row UNIQUE (upload_id, row_index);
    END IF;
END $$;

-- 2. Create forecasts table if it doesn't exist, then add upload_id column
CREATE TABLE IF NOT EXISTS forecasts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    metric_name TEXT NOT NULL,
    forecast_data JSONB NOT NULL,
    confidence_interval JSONB,
    model_type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add upload_id column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'forecasts' AND column_name = 'upload_id'
    ) THEN
        ALTER TABLE forecasts ADD COLUMN upload_id UUID;
    END IF;
END $$;

-- 3. Add foreign key constraint to forecasts table (only if constraint doesn't exist)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'fk_forecasts_upload_id'
    ) THEN
        ALTER TABLE forecasts 
        ADD CONSTRAINT fk_forecasts_upload_id 
        FOREIGN KEY (upload_id) REFERENCES file_uploads(id) ON DELETE CASCADE;
    END IF;
END $$;

-- 4. Add composite index for csv_data (upload_id, row_index)
CREATE INDEX IF NOT EXISTS idx_csv_data_upload_row ON csv_data(upload_id, row_index);

-- 5. Add GIN index for JSONB queries on csv_data.row_data
CREATE INDEX IF NOT EXISTS idx_csv_data_row_data_gin ON csv_data USING GIN (row_data);

-- 6. Add index on analytics_data.category for faster deletes
CREATE INDEX IF NOT EXISTS idx_analytics_category ON analytics_data(category);

-- 7. Add index on forecasts.upload_id
CREATE INDEX IF NOT EXISTS idx_forecasts_upload_id ON forecasts(upload_id);

-- Success message
SELECT 'Migration completed successfully!' as status;

