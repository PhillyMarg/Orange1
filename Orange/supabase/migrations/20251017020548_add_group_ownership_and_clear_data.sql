/*
  # Add Group Ownership and Clear Existing Data

  1. Changes
    - Add creator_id column to groups table
    - Clear all existing bets, participants, group members, groups, and users
    - Reset all tables to clean state

  2. Security
    - Maintain existing RLS policies
*/

-- Delete all existing data in correct order (respecting foreign keys)
DELETE FROM bet_participants;
DELETE FROM bets;
DELETE FROM group_members;
DELETE FROM groups;
DELETE FROM users;

-- Add creator_id column to groups table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'groups' AND column_name = 'creator_id'
  ) THEN
    ALTER TABLE groups ADD COLUMN creator_id uuid REFERENCES users(id);
  END IF;
END $$;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_groups_creator_id ON groups(creator_id);
