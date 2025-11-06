-- Add csv_data table for proper CSV storage
-- Run this in your Supabase SQL Editor to add the new CSV data table

-- CSV Data Table - Stores actual CSV row data
CREATE TABLE IF NOT EXISTS csv_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    upload_id UUID REFERENCES file_uploads(id) ON DELETE CASCADE,
    row_index INTEGER NOT NULL,
    row_data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_csv_data_upload_id ON csv_data(upload_id);
CREATE INDEX IF NOT EXISTS idx_csv_data_row_index ON csv_data(row_index);

-- Enable Row Level Security (RLS)
ALTER TABLE csv_data ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (for MVP)
CREATE POLICY "Allow public read" ON csv_data FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON csv_data FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update" ON csv_data FOR UPDATE USING (true);
CREATE POLICY "Allow public delete" ON csv_data FOR DELETE USING (true);

-- Success message
SELECT 'csv_data table created successfully!' as status;

