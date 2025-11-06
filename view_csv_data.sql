-- View your CSV data in Supabase
-- Run this in Supabase SQL Editor

-- 1. See all uploaded files and their row counts
SELECT 
    metadata->>'file_name' as file_name,
    COUNT(*) as rows_stored,
    DATE(created_at) as upload_date
FROM analytics_data
GROUP BY metadata->>'file_name', DATE(created_at)
ORDER BY upload_date DESC;

-- 2. View actual CSV data from a specific file
-- Replace 'your_file.csv' with your actual filename
SELECT 
    metadata->>'row_data' as csv_row_data,
    created_at
FROM analytics_data
WHERE metadata->>'file_name' = 'your_file.csv'
ORDER BY created_at
LIMIT 10;

-- 3. Count total CSV rows stored
SELECT COUNT(*) as total_csv_rows FROM analytics_data;

-- 4. Extract a specific column from your CSV data
-- This example extracts data from column named 'order_id'
SELECT 
    (metadata->'row_data'->>'order_id') as order_id,
    (metadata->'row_data'->>'amount') as amount
FROM analytics_data
WHERE metadata->>'file_name' = 'your_file.csv'
LIMIT 10;

