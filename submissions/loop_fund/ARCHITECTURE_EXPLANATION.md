# Architecture: User Wallet vs Safe Wallet

## The Key Distinction

### User's Wallet (What They Connect)
- **Purpose**: Authentication & Authorization
- **Role**: Identifies WHO is creating the distribution proposal
- **Stored as**: `user_address` in the database
- **Does NOT**: Hold funds or execute transactions
- **Used for**: 
  - Tracking who created each distribution
  - Access control (who can create proposals)
  - Audit trail

### Safe Wallet (Organization's Multisig Treasury)
- **Purpose**: Holds and distributes the actual tokens
- **Role**: The "treasury" wallet that executes distributions
- **Stored as**: `safe_address` in the database
- **Holds**: LOOP, LEND, and other tokens to be distributed
- **Requires**: Multiple signers to approve before executing
- **Executes**: The actual on-chain distribution transaction

## Why This Architecture?

### The Hackathon Context
The task is for **Looping Collective** - an organization that needs to:
- Distribute LoopDrops to community members
- Run ongoing Loyalty Rewards programs
- Manage token distributions securely

### Security & Governance
1. **Separation of Concerns**:
   - Users create proposals (they know the recipients/amounts)
   - Organization controls the funds (Safe wallet)
   - Multiple signers must approve (prevents single point of failure)

2. **Transparency**:
   - All proposals are visible in Safe UI
   - Multiple team members can review before approval
   - Clear audit trail of who proposed what

3. **Fund Security**:
   - Organization's funds stay in Safe wallet
   - Users never have direct access to treasury
   - Requires consensus (e.g., 2-of-3 or 3-of-5 signatures)

## The Flow

```
┌─────────────────┐
│  User Connects  │
│  Their Wallet  │
└────────┬────────┘
         │
         │ Creates distribution proposal
         │ (recipients, amounts, token)
         ▼
┌─────────────────┐
│  System Creates │
│  Distribution   │
│  Record (DB)    │
└────────┬────────┘
         │
         │ Creates Safe proposal
         ▼
┌─────────────────┐
│  Safe Wallet    │
│  (Multisig)     │
│  - Holds funds  │
│  - Needs approval│
└────────┬────────┘
         │
         │ Signers approve via Safe UI
         ▼
┌─────────────────┐
│  Transaction    │
│  Executes       │
│  (from Safe)    │
└─────────────────┘
```

## Example Scenario

**Looping Collective** wants to distribute 10,000 LOOP tokens to 100 community members:

1. **Team Member** (user) connects wallet → Creates proposal with 100 recipients
2. **System** creates Safe proposal → Stored in Safe Transaction Service
3. **Safe Wallet** (0xABC...) holds the 10,000 LOOP tokens
4. **Signers** (e.g., 3 team members) review and approve in Safe UI
5. **Transaction executes** from Safe wallet → Distributes to 100 recipients

## Why Not Use User's Wallet?

If users used their own wallets:
- ❌ Each user would need to hold tokens (inefficient)
- ❌ No centralized control or oversight
- ❌ No multisig security
- ❌ Hard to audit who distributed what
- ❌ Users could make mistakes or malicious distributions

With Safe wallet:
- ✅ Centralized treasury management
- ✅ Multisig security (requires multiple approvals)
- ✅ Clear audit trail
- ✅ Organization maintains control
- ✅ Prevents unauthorized distributions

## Configuration

The Safe wallet address is set via environment variable:
```bash
NEXT_PUBLIC_SAFE_WALLET_ADDRESS=0x...  # Organization's Safe wallet
```

This is the wallet that:
- Holds the tokens to be distributed
- Executes the distribution transactions
- Requires multisig approval

## User Wallet Usage

The user's connected wallet (`user_address`) is used for:
- Identifying the proposal creator
- Tracking distribution history per user
- Access control (if you add role-based permissions)
- Audit trail (who requested what)

But it does NOT:
- Hold distribution funds
- Execute transactions
- Need to be funded for distributions

## Summary

- **User Wallet** = Identity/Authentication (who created the proposal)
- **Safe Wallet** = Treasury/Execution (where funds are and what executes)

This separation ensures security, transparency, and proper governance for organizational token distributions.

