-- ========================================
-- FIX DELETE ISSUES - Run this in Supabase SQL Editor
-- ========================================

-- Step 1: Drop existing policies (in case of conflicts)
DROP POLICY IF EXISTS "Allow public delete" ON file_uploads;
DROP POLICY IF EXISTS "Allow public delete" ON analytics_data;
DROP POLICY IF EXISTS "Allow public delete" ON schema_registry;
DROP POLICY IF EXISTS "Allow public delete" ON conversations;
DROP POLICY IF EXISTS "Allow public delete" ON messages;
DROP POLICY IF EXISTS "Allow public delete" ON dashboard_cache;
DROP POLICY IF EXISTS "Allow public delete" ON integrations;
DROP POLICY IF EXISTS "Allow public delete" ON forecasts;

-- Step 2: Recreate DELETE policies for ALL tables
CREATE POLICY "Allow public delete" ON file_uploads 
FOR DELETE USING (true);

CREATE POLICY "Allow public delete" ON analytics_data 
FOR DELETE USING (true);

CREATE POLICY "Allow public delete" ON schema_registry 
FOR DELETE USING (true);

CREATE POLICY "Allow public delete" ON conversations 
FOR DELETE USING (true);

CREATE POLICY "Allow public delete" ON messages 
FOR DELETE USING (true);

CREATE POLICY "Allow public delete" ON dashboard_cache 
FOR DELETE USING (true);

-- Enable RLS on tables that might not have it
ALTER TABLE schema_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE forecasts ENABLE ROW LEVEL SECURITY;

-- Add missing policies for other operations
CREATE POLICY "Allow public read" ON schema_registry FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON schema_registry FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read" ON integrations FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON integrations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update" ON integrations FOR UPDATE USING (true);
CREATE POLICY "Allow public delete" ON integrations FOR DELETE USING (true);

CREATE POLICY "Allow public read" ON forecasts FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON forecasts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete" ON forecasts FOR DELETE USING (true);

-- Step 3: Verify policies were created
SELECT 
    schemaname,
    tablename,
    policyname,
    cmd
FROM pg_policies 
WHERE tablename IN ('file_uploads', 'analytics_data', 'schema_registry')
ORDER BY tablename, cmd;

