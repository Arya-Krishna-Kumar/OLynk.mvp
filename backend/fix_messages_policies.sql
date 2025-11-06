-- Add missing INSERT and UPDATE policies for messages table
-- Run this in your Supabase SQL Editor

-- Check existing policies
SELECT * FROM pg_policies 
WHERE tablename = 'messages';

-- Drop existing policies if needed
DROP POLICY IF EXISTS "Allow public insert" ON messages;
DROP POLICY IF EXISTS "Allow public update" ON messages;

-- Create the policies
CREATE POLICY "Allow public insert" ON messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update" ON messages FOR UPDATE USING (true);

-- Verify
SELECT * FROM pg_policies 
WHERE tablename = 'messages';

SELECT 'Messages policies created/verified!' as status;

