-- ========================================
-- MANUAL DELETE TEST - Run in Supabase SQL Editor
-- ========================================

-- Step 1: Check what data exists
SELECT 'file_uploads' as table_name, COUNT(*) as row_count FROM file_uploads
UNION ALL
SELECT 'analytics_data', COUNT(*) FROM analytics_data
UNION ALL
SELECT 'schema_registry', COUNT(*) FROM schema_registry;

-- Step 2: View your uploads
SELECT id, filename, upload_type, row_count, created_at 
FROM file_uploads 
ORDER BY created_at DESC;

-- Step 3: View analytics data
SELECT id, category, metric_name, created_at,
       (metadata->>'upload_id') as upload_id,
       (metadata->>'file_name') as file_name
FROM analytics_data 
LIMIT 10;

-- ========================================
-- OPTION A: Delete by Filename
-- ========================================
-- Replace 'your-filename.csv' with actual filename from Step 2

-- Delete analytics data
DELETE FROM analytics_data 
WHERE category = 'your-filename.csv';

-- Delete schema registry
DELETE FROM schema_registry 
WHERE upload_id = (SELECT id FROM file_uploads WHERE filename = 'your-filename.csv');

-- Delete file record
DELETE FROM file_uploads 
WHERE filename = 'your-filename.csv';

-- ========================================
-- OPTION B: Delete by Upload Type
-- ========================================
-- Replace 'auto' with your actual upload_type

-- Delete analytics data by filename
DELETE FROM analytics_data 
WHERE category IN (
    SELECT filename FROM file_uploads WHERE upload_type = 'auto'
);

-- Delete analytics data by upload_id in metadata
DELETE FROM analytics_data 
WHERE (metadata->>'upload_id') IN (
    SELECT id::text FROM file_uploads WHERE upload_type = 'auto'
);

-- Delete schema registry
DELETE FROM schema_registry 
WHERE upload_id IN (
    SELECT id FROM file_uploads WHERE upload_type = 'auto'
);

-- Delete file records
DELETE FROM file_uploads 
WHERE upload_type = 'auto';

-- ========================================
-- OPTION C: Delete EVERYTHING (Nuclear Option)
-- ========================================
-- ⚠️ WARNING: This deletes ALL data!

-- Uncomment these lines to delete everything:
-- TRUNCATE analytics_data CASCADE;
-- TRUNCATE schema_registry CASCADE;
-- TRUNCATE file_uploads CASCADE;

-- ========================================
-- Step 4: Verify deletion
-- ========================================
SELECT 'file_uploads' as table_name, COUNT(*) as row_count FROM file_uploads
UNION ALL
SELECT 'analytics_data', COUNT(*) FROM analytics_data
UNION ALL
SELECT 'schema_registry', COUNT(*) FROM schema_registry;

