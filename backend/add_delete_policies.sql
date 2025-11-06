-- Add DELETE policies for Supabase tables
-- Run this in your Supabase SQL Editor

-- Allow DELETE on file_uploads
CREATE POLICY "Allow public delete" ON file_uploads FOR DELETE USING (true);

-- Allow DELETE on analytics_data
CREATE POLICY "Allow public delete" ON analytics_data FOR DELETE USING (true);

-- Allow DELETE on conversations  
CREATE POLICY "Allow public delete" ON conversations FOR DELETE USING (true);

-- Allow DELETE on messages
CREATE POLICY "Allow public delete" ON messages FOR DELETE USING (true);

