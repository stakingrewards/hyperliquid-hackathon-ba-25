-- Custom SQL migration file, put your code below! --

BEGIN;

-- Add Safe multisig proposal tracking fields to Distribution table
ALTER TABLE "Distribution" 
ADD COLUMN IF NOT EXISTS "safe_address" text,
ADD COLUMN IF NOT EXISTS "safe_tx_hash" text,
ADD COLUMN IF NOT EXISTS "proposal_status" text DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS "safe_transaction_url" text;

-- Create indexes for Safe proposal fields
CREATE INDEX IF NOT EXISTS "Distribution_safe_tx_hash_idx" ON "Distribution" USING btree ("safe_tx_hash" ASC NULLS LAST);
CREATE INDEX IF NOT EXISTS "Distribution_proposal_status_idx" ON "Distribution" USING btree ("proposal_status" ASC NULLS LAST);

COMMIT;

