/*
  # Add Multiple Choice Bet Type

  ## Changes
  
  1. Modified Tables
    - `bets`
      - Update `type` CHECK constraint to include 'multiplechoice'
      - Add `options` column (jsonb) to store array of choice options
  
  ## Details
  
  Multiple choice bets allow creators to define 3-6 possible outcomes.
  Participants select one option, and winners are determined when the creator
  selects the correct answer after the deadline.
  
  The `options` field stores an array of strings like:
  ["Option A", "Option B", "Option C", "Option D"]
  
  ## Security
  
  Uses existing RLS policies - no changes needed.
*/

-- Add options column to store multiple choice options
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bets' AND column_name = 'options'
  ) THEN
    ALTER TABLE bets ADD COLUMN options jsonb DEFAULT '[]'::jsonb;
  END IF;
END $$;

-- Update the type constraint to include multiplechoice
ALTER TABLE bets DROP CONSTRAINT IF EXISTS bets_type_check;
ALTER TABLE bets ADD CONSTRAINT bets_type_check 
  CHECK (type IN ('yesno', 'overunder', 'guess', 'multiplechoice'));