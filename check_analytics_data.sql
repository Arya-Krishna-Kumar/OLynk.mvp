-- Check if any data exists in analytics_data table
-- Run this in Supabase SQL Editor

-- Check total row count
SELECT COUNT(*) as total_rows FROM analytics_data;

-- See sample data (if any exists)
SELECT * FROM analytics_data LIMIT 5;

-- Check if metadata has the right structure
SELECT 
    category,
    metadata->>'file_name' as file_name,
    metadata->>'upload_type' as upload_type,
    metadata->'row_data' as csv_data
FROM analytics_data 
LIMIT 3;

