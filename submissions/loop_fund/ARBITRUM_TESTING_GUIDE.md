# Arbitrum Testing Guide

## Quick Start

Test the Safe multisig integration on Arbitrum (fully supported) before tackling HyperEVM.

## Prerequisites

### 1. Environment Variables

Add to your `.env` or `.env.local`:

```bash
# Required
DATABASE_URL=postgresql://...  # Your Neon database URL
NEXT_PUBLIC_SAFE_WALLET_ADDRESS=0x...  # Your Safe wallet address on Arbitrum

# Optional
NEXT_PUBLIC_PROJECT_ID=...  # Your Reown/WalletConnect project ID
```

### 2. Create Safe Wallet on Arbitrum

**You need a Safe wallet on Arbitrum mainnet:**

1. Go to https://app.safe.global
2. Click "Create Safe"
3. Select **Arbitrum One** network
4. Add owners (e.g., 2-3 addresses)
5. Set threshold (e.g., 2-of-3)
6. Deploy the Safe wallet
7. Copy the Safe wallet address
8. Add to `NEXT_PUBLIC_SAFE_WALLET_ADDRESS`

### 3. Fund Your Safe Wallet

Your Safe wallet needs:
- **ETH** for gas fees (small amount, ~0.01 ETH)
- **USDC** to distribute (amount you want to test with)

Send tokens to your Safe wallet address from your regular wallet.

## Current Configuration ✅

Arbitrum is fully configured:
- **Chain ID**: 42161
- **Network**: Arbitrum One (mainnet)
- **Safe Transaction Service**: `https://safe-transaction-arbitrum.safe.global`
- **USDC Address**: `0xaf88d065e77c8cC2239327C5EDb3A432268e5831` (Native USDC)
- **Network in config**: ✅ Included in `networks` array

## Testing Steps

### Step 1: Start Application

```bash
pnpm dev
```

Navigate to `http://localhost:3000/distribution`

### Step 2: Connect Wallet & Switch Network

1. Click "Connect Wallet"
2. Connect your **personal wallet** (not the Safe wallet)
3. Switch network to **Arbitrum One** if not already
4. Verify you're on Arbitrum (chain ID should be 42161)

### Step 3: Create Distribution

1. **Select Token**: Choose USDC
2. **Distribution Type**: 
   - Equal: Same amount to all recipients
   - Weighted: Different amounts per recipient
3. **Add Recipients**:
   - Enter recipient addresses
   - Enter amounts
   - Click "Add Row" for more recipients
4. **Review**: Check total amount and fee
5. **Click "Distribute Token"**

### Step 4: Confirm Proposal

1. Review the distribution summary modal
2. Click "Confirm"
3. Wait for proposal creation
4. You should see:
   - ✅ "Safe proposal created successfully!"
   - Success modal with Safe UI link

### Step 5: Approve in Safe UI

1. **Copy the Safe transaction URL** from the success modal
2. **Open in new tab** (or click the link)
3. **Connect Safe wallet**:
   - Use one of your Safe owner accounts
   - Make sure you're on Arbitrum network
4. **Review transaction**:
   - Check recipients
   - Check amounts
   - Check token (USDC)
5. **Approve**:
   - Click "Approve" if threshold not met
   - Click "Execute" if threshold met
6. **Wait for execution**:
   - Transaction will execute on-chain
   - Wait for confirmation

### Step 6: Verify Results

1. **Check transaction on Arbiscan**:
   - Use the transaction hash from Safe UI
   - Verify tokens were sent to recipients

2. **Check in your app**:
   - Go to History page
   - Distribution should show as "completed"
   - Transaction hash should be populated

## Expected Flow

```
User Creates Distribution
    ↓
Distribution Record Created (status: "pending")
    ↓
Safe Proposal Created (safe_tx_hash stored)
    ↓
Proposal Status: "awaiting_confirmations"
    ↓
Signers Approve in Safe UI
    ↓
Proposal Status: "awaiting_execution"
    ↓
Transaction Executed
    ↓
Distribution Status: "completed"
Transaction Hash: [on-chain hash]
```

## Troubleshooting

### ❌ "Safe wallet address not configured"
**Fix**: Set `NEXT_PUBLIC_SAFE_WALLET_ADDRESS` in `.env`

### ❌ "Failed to create Safe proposal"
**Possible causes**:
- Safe wallet doesn't exist on Arbitrum → Create one
- Safe wallet has no balance → Fund it
- Network issue → Check internet connection
- Invalid transaction data → Check recipient addresses

**Debug**:
- Check browser console for errors
- Check server logs
- Verify Safe wallet address is correct
- Verify you're on Arbitrum network

### ❌ "Can't approve proposal"
**Check**:
- You're using a Safe owner account (not just any wallet)
- You're on Arbitrum network in your wallet
- Safe wallet has sufficient ETH for gas
- Proposal exists in Safe UI

### ❌ "Transaction failed"
**Possible causes**:
- Insufficient USDC balance in Safe wallet
- Gas price too low
- Contract error
- Recipient address invalid

## Testing Checklist

Before testing:
- [ ] Safe wallet created on Arbitrum
- [ ] Safe wallet funded with ETH (~0.01 ETH)
- [ ] Safe wallet funded with USDC (test amount)
- [ ] `NEXT_PUBLIC_SAFE_WALLET_ADDRESS` set
- [ ] Database migration applied
- [ ] Dev server running

During testing:
- [ ] Wallet connected to Arbitrum
- [ ] Distribution proposal created
- [ ] Safe proposal visible in Safe UI
- [ ] Proposal approved successfully
- [ ] Transaction executed
- [ ] Tokens received by recipients
- [ ] Status updated in database

## Token Information

### Arbitrum USDC
- **Address**: `0xaf88d065e77c8cC2239327C5EDb3A432268e5831`
- **Decimals**: 6
- **Type**: Native USDC on Arbitrum
- **Explorer**: https://arbiscan.io/token/0xaf88d065e77c8cC2239327C5EDb3A432268e5831

## Useful Links

- **Safe App**: https://app.safe.global
- **Arbitrum Explorer**: https://arbiscan.io
- **Safe Transaction Service API**: https://safe-transaction-arbitrum.safe.global/api
- **Safe Docs**: https://docs.safe.global

## Next Steps

After successful Arbitrum testing:

1. ✅ **Document results** - Note what works, what doesn't
2. 📝 **Prepare demo** - Use Arbitrum for hackathon demo
3. 🚀 **HyperEVM** - Address HyperEVM separately (custom Safe service or Hyperliquid native)

## Notes

- **Gas fees on Arbitrum** are much lower than Ethereum mainnet
- **Transaction speed** is faster than Ethereum
- **Safe Transaction Service** is fully supported on Arbitrum
- This is a **production-ready** setup for Arbitrum
