# LoopDrops and Loyalty Rewards Distribution Bot Using Multisig

> **Hyperliquid Hackathon BA 25 Submission**  
> Automated token distribution system with Safe multisig integration for secure, transparent, and auditable LoopDrops and Loyalty Rewards.

## 🎯 Problem Statement

Looping Collective runs recurring LoopDrops and ongoing Loyalty Rewards across multiple tokens (LOOP, LEND, etc.). The current process involves:
- ❌ Ad-hoc scripts and spreadsheets
- ❌ Manual multisig transactions
- ❌ Slow and error-prone operations
- ❌ Hard to audit, creating operational risk
- ❌ Community mistrust when discrepancies occur

## ✨ Solution

An automated distribution system that:
- ✅ Programmatically accepts/uploads distribution lists (CSV, JSON, API)
- ✅ Generates multisig transaction proposals automatically
- ✅ Provides transparent audit trail
- ✅ Integrates with Safe multisig wallets for secure execution
- ✅ Supports multiple token types (LOOP, LEND, and others)
- ✅ Handles both LoopDrops (scheduled) and Loyalty Rewards (recurring)

## 🏗️ Architecture

### Key Components

```
┌─────────────────────────────────────────────────────────────┐
│                    User Interface (Next.js)                 │
│  - Distribution creation form                               │
│  - CSV/JSON file upload                                     │
│  - Proposal status tracking                                 │
│  - History and audit trail                                  │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              Next.js Server Actions (API)                   │
│  - createDistributionAction()                               │
│  - createSafeProposalAction()                               │
│  - checkProposalStatusAction()                              │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        ▼                             ▼
┌──────────────────┐        ┌──────────────────┐
│   PostgreSQL     │        │  Safe Transaction│
│   Database       │        │  Service API     │
│                  │        │                  │
│ - Distributions  │        │ - Proposals      │
│ - Audit Trail    │        │ - Signatures     │
│ - Status Tracking│        │ - Execution      │
└──────────────────┘        └────────┬─────────┘
                                     │
                                     ▼
                            ┌──────────────────┐
                            │   Safe Wallet    │
                            │   (Multisig)     │
                            │                  │
                            │ - Holds tokens   │
                            │ - Requires       │
                            │   approvals      │
                            │ - Executes       │
                            │   transactions   │
                            └──────────────────┘
```

### How It Works

1. **User Creates Distribution**
   - Connects wallet (for authentication)
   - Uploads CSV/JSON or manually enters recipients
   - Selects token (LOOP, LEND, USDC, etc.)
   - Chooses distribution type (Equal or Weighted)
   - Reviews and confirms

2. **System Creates Proposal**
   - Creates distribution record in database (`status: pending`)
   - Encodes transaction data (recipients, amounts, token)
   - Calls Safe Transaction Service API to create proposal
   - Stores proposal details (`safe_tx_hash`, `safe_transaction_url`)

3. **Multisig Approval**
   - Signers receive notification (via Safe UI link)
   - Multiple team members review proposal
   - Signers approve via Safe UI
   - Transaction executes when threshold is met

4. **Execution & Tracking**
   - Transaction executes from Safe wallet
   - System tracks status via Safe Transaction Service API
   - Distribution status updates to `completed`
   - Full audit trail stored in database

## 🔑 Key Features

### 1. **Multiple Input Methods**
- **CSV Upload**: Bulk import recipients and amounts
- **JSON Upload**: Programmatic distribution lists
- **Manual Entry**: Add recipients one by one
- **API Support**: Server actions for programmatic access

### 2. **Distribution Types**
- **Equal Distribution**: Same amount to all recipients
- **Weighted Distribution**: Different amounts per recipient
- **Lump Sum Calculation**: Calculate total needed for equal distributions

### 3. **Multisig Security**
- **Safe Integration**: Uses Safe Transaction Service API
- **Multiple Signers**: Requires consensus (e.g., 2-of-3, 3-of-5)
- **Transparent Review**: All proposals visible in Safe UI
- **Audit Trail**: Complete history of proposals and approvals

### 4. **Multi-Chain Support**
- **Arbitrum**: Fully supported (tested)
- **Base**: Supported
- **Ethereum**: Supported
- **Other EVM Chains**: Configurable
- **HyperEVM**: Requires custom Safe Transaction Service (documented)

### 5. **Comprehensive Audit Trail**
- Distribution records with full metadata
- Proposal status tracking
- Transaction hashes and block data
- User attribution (who created each distribution)
- Historical view with filtering

### 6. **User Experience**
- Intuitive UI for creating distributions
- Real-time validation
- Clear error messages
- Success modals with Safe UI links
- History page for tracking all distributions

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **UI**: Tailwind CSS, Radix UI, Shadcn/ui
- **Blockchain**: Wagmi, Viem, Ethers.js
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Multisig**: Safe Transaction Service API
- **Wallet**: Reown AppKit (WalletConnect)
- **Validation**: Zod schemas
- **State Management**: TanStack Query, Simpler State

## 📦 Installation

### Prerequisites

- Node.js (v18 or higher)
- PNPM (v8 or higher)
- PostgreSQL database (Neon recommended)
- Safe wallet on your target network

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd loop_fund
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file:
   ```bash
   # Database
   DATABASE_URL=postgresql://...  # Your Neon/PostgreSQL connection string
   
   # Safe Multisig (Required)
   NEXT_PUBLIC_SAFE_WALLET_ADDRESS=0x...  # Your Safe wallet address
   
   # Wallet Connect
   NEXT_PUBLIC_PROJECT_ID=...  # Your Reown/WalletConnect project ID
   
   # Optional: Custom Safe Service URL (for unsupported chains)
   NEXT_PUBLIC_SAFE_SERVICE_URL=https://...  # Only if using custom Safe service
   ```

4. **Run database migrations**
   ```bash
   # Option 1: Push schema directly
   pnpm drizzle-kit push
   
   # Option 2: Run SQL migration manually
   # Copy contents of db/migrations/0006_add_safe_proposal_fields.sql
   # and execute in your database
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

6. **Access the application**
   ```
   http://localhost:3000
   ```

## 🚀 Usage

### Creating a Distribution

1. **Navigate to Distribution Page**
   - Click "Create Distribution" in the sidebar
   - Or go to `/distribution`

2. **Connect Wallet**
   - Click "Connect Wallet"
   - Select your wallet provider
   - Switch to supported network (Arbitrum, Base, etc.)

3. **Select Token**
   - Choose from supported tokens (USDC, LOOP, LEND, etc.)
   - Token must be available on the selected network

4. **Choose Distribution Type**
   - **Equal**: Same amount to all recipients
   - **Weighted**: Different amounts per recipient

5. **Add Recipients**
   - **Option A**: Upload CSV file
     ```csv
     address,amount
     0x123...,100
     0x456...,100
     ```
   - **Option B**: Upload JSON file
     ```json
     [
       {"address": "0x123...", "amount": "100"},
       {"address": "0x456...", "amount": "100"}
     ]
     ```
   - **Option C**: Manual entry
     - Click "Add Row"
     - Enter address and amount
     - Repeat for each recipient

6. **Review and Confirm**
   - Review total amount and fee
   - Check recipient count
   - Click "Distribute Token"
   - Confirm in the modal

7. **Approve Proposal**
   - Copy the Safe UI link from success modal
   - Open in new tab
   - Connect Safe wallet signer account
   - Review and approve proposal
   - Wait for other signers (if threshold > 1)
   - Execute transaction

### Viewing History

1. Navigate to "History" page
2. Filter by:
   - Status (pending, completed, failed)
   - Distribution type (equal, weighted)
   - Date range
3. View details:
   - Recipients and amounts
   - Transaction hash
   - Proposal status
   - Safe transaction URL

## 🔒 Security Features

### Multisig Protection
- **Multiple Signers Required**: No single point of failure
- **Safe Wallet**: Industry-standard multisig solution
- **Transparent Review**: All proposals visible before execution
- **Audit Trail**: Complete history of all actions

### Input Validation
- Address format validation
- Amount validation (positive numbers, sufficient precision)
- Duplicate address detection
- Total amount verification

### Access Control
- User wallet connection for authentication
- Distribution attribution (who created what)
- Proposal tracking per user

## 📊 Database Schema

### Distribution Table

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Unique distribution ID |
| `user_address` | text | Address of user who created distribution |
| `token_address` | text | Token contract address |
| `token_symbol` | text | Token symbol (USDC, LOOP, etc.) |
| `total_amount` | numeric | Total amount to distribute |
| `total_recipients` | integer | Number of recipients |
| `distribution_type` | enum | equal or weighted |
| `status` | enum | pending, completed, failed |
| `safe_address` | text | Safe wallet address |
| `safe_tx_hash` | text | Safe transaction hash (proposal ID) |
| `proposal_status` | text | Current proposal status |
| `safe_transaction_url` | text | URL to view/approve in Safe UI |
| `transaction_hash` | text | On-chain transaction hash (after execution) |
| `metadata` | jsonb | Recipients and amounts |
| `created_at` | timestamp | Creation timestamp |

## 🌐 Supported Networks

### Fully Supported (Safe Transaction Service)
- ✅ **Arbitrum** (Chain ID: 42161) - Tested and verified
- ✅ **Base** (Chain ID: 8453)
- ✅ **Ethereum** (Chain ID: 1)
- ✅ **Polygon** (Chain ID: 137)
- ✅ **Optimism** (Chain ID: 10)
- ✅ **BSC** (Chain ID: 56)

### Requires Custom Setup
- ⚠️ **HyperEVM** (Chain ID: 999)
  - Safe Transaction Service not natively supported
  - Requires custom Safe Transaction Service instance
  - Or use Hyperliquid native multisig (HyperCore)
  - See `HYPEREVM_MULTISIG_NOTES.md` for details

## 📝 API Reference

### Server Actions

All API calls use Next.js Server Actions:

#### `createDistributionAction(data)`
Creates a distribution record in the database.

**Parameters:**
```typescript
{
  user_address: string;
  token_address: string;
  token_symbol: string;
  total_amount: string;
  total_recipients: number;
  distribution_type: "equal" | "weighted";
  status: "pending";
  // ... other fields
}
```

#### `createSafeProposalAction(distributionId, chainId, options)`
Creates a Safe multisig proposal for a distribution.

**Parameters:**
```typescript
{
  distributionId: string;
  chainId: number;
  options: {
    tokenAddress: string;
    contractAddress: string;
    distributionType: "equal" | "weighted";
    amounts: bigint[];
    recipients: string[];
    totalAmountWithFee: bigint;
    senderAddress?: string;
  }
}
```

#### `checkProposalStatusAction(distributionId, safeTxHash, chainId)`
Checks the status of a Safe proposal and updates the distribution.

## 🧪 Testing

### Test on Arbitrum

1. **Set up Safe wallet on Arbitrum**
   - Go to https://app.safe.global
   - Create Safe on Arbitrum One
   - Fund with ETH and USDC

2. **Configure environment**
   ```bash
   NEXT_PUBLIC_SAFE_WALLET_ADDRESS=0x...  # Your Arbitrum Safe address
   ```

3. **Test flow**
   - Create distribution with test recipients
   - Verify proposal created in Safe UI
   - Approve and execute
   - Verify tokens distributed

See `ARBITRUM_TESTING_GUIDE.md` for detailed testing instructions.

## 📚 Documentation

- **Architecture**: `ARCHITECTURE_EXPLANATION.md` - User wallet vs Safe wallet
- **Safe Setup**: `SAFE_SETUP.md` - Safe integration details
- **HyperEVM Notes**: `HYPEREVM_MULTISIG_NOTES.md` - HyperEVM limitations and alternatives
- **Arbitrum Testing**: `ARBITRUM_TESTING_GUIDE.md` - Step-by-step testing guide
- **Implementation**: `IMPLEMENTATION_SUMMARY.md` - Technical implementation details

## 🎯 Hackathon Requirements Coverage

### ✅ Core Requirements

- [x] Programmatic acceptance/upload of distribution lists (CSV, JSON, API)
- [x] Integration with multisig wallet (Safe Transaction Service API)
- [x] Support for multiple token types (LOOP, LEND, and extensible)
- [x] Audit trail/logging system (database with full history)
- [x] Handle LoopDrops and Loyalty Rewards (both distribution types supported)
- [x] User interface to view entitlements, pending distributions, and historical payouts

### 🎁 Stretch Goals

- [ ] Onchainden alternative (documented in notes)
- [ ] Gas optimization for batch token transfers (can be added via multisend contract)

## 🐛 Known Limitations

1. **HyperEVM Support**
   - Safe Transaction Service doesn't natively support HyperEVM
   - Requires custom Safe Transaction Service instance
   - Alternative: Use Hyperliquid native multisig (HyperCore)

2. **Batch Transactions**
   - Currently creates separate proposals for approve + distribute
   - Can be optimized with multisend contract (future enhancement)

## 🔮 Future Enhancements

- [ ] Embedded Safe UI for in-app approvals
- [ ] Proposal status polling UI component
- [ ] Email/notification system for proposal ready to execute
- [ ] Batch transactions using multisend contract
- [ ] Hyperliquid native multisig integration for HyperEVM
- [ ] API rate limiting and authentication
- [ ] Role-based access control

## 📄 License

[Your License Here]

## 👥 Team

[Your Team Information]

## 🙏 Acknowledgments

- Safe (Gnosis Safe) for the multisig infrastructure
- Hyperliquid for the hackathon opportunity
- Looping Collective for the use case

---

**Built for Hyperliquid Hackathon BA 25** 🚀

