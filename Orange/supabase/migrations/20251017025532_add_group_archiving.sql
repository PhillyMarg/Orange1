/*
  # Add Group Archiving

  1. Changes
    - Add `archived_at` column to groups table to support soft delete
    - Archived groups will have a timestamp instead of being permanently deleted
    - Groups with NULL archived_at are active, non-NULL are archived

  2. Security
    - Maintain existing RLS policies
    - No changes to access control
*/

-- Add archived_at column to groups table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'groups' AND column_name = 'archived_at'
  ) THEN
    ALTER TABLE groups ADD COLUMN archived_at timestamptz DEFAULT NULL;
  END IF;
END $$;

-- Add index for filtering active/archived groups
CREATE INDEX IF NOT EXISTS idx_groups_archived_at ON groups(archived_at);
