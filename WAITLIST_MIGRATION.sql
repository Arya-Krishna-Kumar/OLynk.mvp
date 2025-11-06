-- Migration script to add new fields to existing waitlist table
-- Run this on your Supabase database if the waitlist table already exists

-- Add new columns to waitlist table (idempotent - won't fail if columns exist)
DO $$ 
BEGIN
    -- Add role column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'waitlist' AND column_name = 'role') THEN
        ALTER TABLE waitlist ADD COLUMN role TEXT;
        RAISE NOTICE 'Added role column';
    END IF;

    -- Add website_url column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'waitlist' AND column_name = 'website_url') THEN
        ALTER TABLE waitlist ADD COLUMN website_url TEXT;
        RAISE NOTICE 'Added website_url column';
    END IF;

    -- Add industry column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'waitlist' AND column_name = 'industry') THEN
        ALTER TABLE waitlist ADD COLUMN industry TEXT;
        RAISE NOTICE 'Added industry column';
    END IF;

    -- Add challenge column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'waitlist' AND column_name = 'challenge') THEN
        ALTER TABLE waitlist ADD COLUMN challenge TEXT;
        RAISE NOTICE 'Added challenge column';
    END IF;
END $$;

-- Verify the changes
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'waitlist' 
ORDER BY ordinal_position;

