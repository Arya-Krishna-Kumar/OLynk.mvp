-- Fix DELETE policies for analytics_data table
-- Run this in your Supabase SQL Editor

-- First, check if policies exist
SELECT * FROM pg_policies 
WHERE tablename = 'analytics_data' AND policyname LIKE '%delete%';

-- Drop existing delete policy if it exists (optional)
DROP POLICY IF EXISTS "Allow public delete" ON analytics_data;

-- Create the delete policy
CREATE POLICY "Allow public delete" ON analytics_data 
FOR DELETE 
USING (true);

-- Verify the policy was created
SELECT * FROM pg_policies 
WHERE tablename = 'analytics_data' AND policyname LIKE '%delete%';

SELECT 'Delete policy created/verified for analytics_data!' as status;

