# Safe Multisig Integration Setup

This document describes how to set up and use the Safe Transaction Service API integration for creating multisig proposals.

## Environment Variables

Add the following environment variables to your `.env` or `.env.local` file:

```bash
# Safe Wallet Address (required)
# The address of your Safe multisig wallet
NEXT_PUBLIC_SAFE_WALLET_ADDRESS=0x...

# Safe Transaction Service URL (optional, for custom networks)
# Only needed if using a network not in the default list
# For HyperEVM (chain ID 999), you may need to set a custom URL
NEXT_PUBLIC_SAFE_SERVICE_URL=https://safe-transaction.safe.global
```

## Supported Networks

The following networks are pre-configured with their Safe Transaction Service URLs:

- Ethereum Mainnet (Chain ID: 1)
- Goerli (Chain ID: 5)
- Optimism (Chain ID: 10)
- BSC (Chain ID: 56)
- Gnosis Chain (Chain ID: 100)
- Polygon (Chain ID: 137)
- Base (Chain ID: 8453)
- Arbitrum (Chain ID: 42161)
- HyperEVM (Chain ID: 999) - May require custom URL

## How It Works

1. **Distribution Creation**: When a user creates a distribution, the system:
   - Creates a distribution record in the database with `PENDING` status
   - Creates a Safe multisig proposal via the Safe Transaction Service API
   - Stores the proposal details (safe_tx_hash, safe_transaction_url) in the database

2. **Proposal Approval**: Signers approve the proposal via the Safe UI (link provided in the success modal)

3. **Status Tracking**: The system can poll the Safe Transaction Service to check proposal status

## Database Schema Changes

The following fields have been added to the `Distribution` table:

- `safe_address`: The Safe wallet address
- `safe_tx_hash`: The Safe transaction hash (proposal ID)
- `proposal_status`: Current status of the proposal (pending, awaiting_confirmations, awaiting_execution, executed, cancelled)
- `safe_transaction_url`: URL to view/approve the proposal in Safe UI

## Running Database Migrations

Since you're using Drizzle with Neon and `DATABASE_URL`, you can apply the migration in one of these ways:

### Option 1: Using Drizzle Kit Push (Recommended)
```bash
# This will sync your schema directly to the database
pnpm drizzle-kit push
```

### Option 2: Run SQL Migration Manually
If you prefer to run the SQL file directly:

```bash
# Using psql (if you have direct database access)
psql $DATABASE_URL -f db/migrations/0006_add_safe_proposal_fields.sql

# Or using your database client/Neon console
# Copy and paste the contents of db/migrations/0006_add_safe_proposal_fields.sql
```

### Option 3: Generate and Apply via Drizzle Kit
```bash
# Generate migration from schema changes
pnpm drizzle-kit generate

# Apply migrations
pnpm drizzle-kit migrate
```

**Note**: The migration file `0006_add_safe_proposal_fields.sql` is already created and ready to use.

## Usage

### Creating a Proposal

The distribution flow now automatically creates Safe proposals instead of executing transactions directly. When a user confirms a distribution:

1. A distribution record is created
2. A Safe proposal is created via the API
3. The user receives a link to approve the proposal in Safe UI

### Checking Proposal Status

You can check the status of a proposal using the `checkProposalStatusAction`:

```typescript
import { checkProposalStatusAction } from "@/app/actions/distributionActions";

const result = await checkProposalStatusAction(
  distributionId,
  safeTxHash,
  chainId
);
```

## API Endpoints

### Safe Transaction Service

The integration uses the Safe Transaction Service REST API:

- **Create Transaction**: `POST /api/v1/safes/{address}/multisig-transactions/`
- **Get Transaction**: `GET /api/v1/multisig-transactions/{safeTxHash}/`
- **Get Pending Transactions**: `GET /api/v1/safes/{address}/multisig-transactions/?executed=false`
- **Get Safe Info**: `GET /api/v1/safes/{address}/`

## Troubleshooting

### "Safe wallet address not configured"

Make sure `NEXT_PUBLIC_SAFE_WALLET_ADDRESS` is set in your environment variables.

### "Safe Transaction Service not configured for chain ID"

The chain you're using may not have a Safe Transaction Service URL configured. You can:
1. Add it to `SAFE_TRANSACTION_SERVICE_URLS` in `src/lib/constant.ts`
2. Set `NEXT_PUBLIC_SAFE_SERVICE_URL` for custom networks

### Proposal creation fails

- Verify the Safe wallet address is correct
- Check that the Safe wallet exists on the target network
- Ensure the Safe Transaction Service is available for your network
- Verify network connectivity

## Next Steps

- [ ] Add proposal status polling UI
- [ ] Add embedded Safe UI for approvals (optional)
- [ ] Implement batch transactions using multisend contract
- [ ] Add proposal cancellation functionality

