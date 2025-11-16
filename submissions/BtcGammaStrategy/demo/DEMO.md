# BTC Gamma Demo Guide

## Quick Demo (5 minutes)

### Step 1: Start Services

```bash
# Terminal 1 - Backend
cd server && npm start

# Terminal 2 - Frontend  
cd client && npm run dev
```

### Step 2: Open Application

Visit: http://localhost:5173

### Step 3: Test Deposit Flow

1. **Enter Amount**: 1000 sats (or as low as 10 sats)
2. **Connect WebLN**: Click "Connect WebLN Wallet"
3. **Deposit**: Click "Deposit Lightning ⚡"
4. **Watch Flow**:
   - ⚡ Lightning Payment
   - 🌉 Bridge to HyperEVM  
   - 🔄 Swap LSAT → uBTC
   - 🏦 Deposit to Vault

### Step 4: Verify

- See your HyperEVM address
- View vault shares received
- Click HypurrScan links to verify on-chain

## Demo Endpoint (No WebLN needed)

For quick testing without a Lightning wallet:

```bash
curl -X POST http://localhost:3000/api/demo-deposit \
  -H "Content-Type: application/json" \
  -d '{"amount": 1000}'
```

Returns:
```json
{
  "success": true,
  "payment_hash": "...",
  "hyperevm_address": "0x007f7D91B2E8db31D180a7d8CdF015d2A6cB47f1",
  "amount": 1000,
  "lsat_amount": 1000,
  "ubtc_amount": 1000,
  "shares": 1100,
  "txHashes": {
    "bridge": "0x...",
    "swap": "0x...",
    "vault": "0x..."
  }
}
```

## Key Features to Showcase

### 1. Lightning Integration
- WebLN one-click payments
- NWC (Nostr Wallet Connect) support
- 10 sat minimum (micro-payments!)

### 2. HyperEVM Bridge
- Instant LSAT token minting
- 1:1 peg with Lightning sats
- Verifiable on HypurrScan

### 3. Automated Flow
- 2-second delays between steps
- Visual progress tracking
- Real-time updates

### 4. Persistent Mapping
- Same Lightning wallet → Same HyperEVM address
- All deposits accumulate in one place
- Easy fund tracking

### 5. Beautiful UX
- Clickable HypurrScan links
- Emoji indicators
- Hover animations
- Vault summary with shares

## Configuration

### Demo Mode (Simulated Transactions)
```env
MOCK_MODE=true
```
Perfect for showcasing without real blockchain transactions.

### Production Mode
```env
MOCK_MODE=false
HYPEREVM_RPC_URL=https://rpc.hyperliquid.xyz
```
For real on-chain transactions.

## Troubleshooting

**Issue**: "Please connect WebLN first"
- **Solution**: Install Alby browser extension or use demo endpoint

**Issue**: Server not starting
- **Solution**: Check `.env` file configuration

**Issue**: "Payment not confirmed"
- **Solution**: In demo mode, this shouldn't happen. Check logs.

## Demo Script

For presentations:

> "BTC Gamma enables Lightning Network users to earn leveraged yield on HyperEVM. 
> Watch as I deposit 1000 sats from my Lightning wallet..."
> 
> [Click Deposit]
> 
> "The system instantly creates an invoice, I pay with one click..."
> 
> [WebLN payment]
> 
> "Now watch the magic: Lightning sats → LSAT tokens → uBTC → Vault shares.
> All in under 10 seconds with 2-3x leverage automatically applied."
> 
> [Show HyperEVM address and shares]
> 
> "And here's the best part - every deposit from my Lightning wallet goes to the 
> same HyperEVM address. My funds accumulate, and I can verify everything on 
> HypurrScan."

## Video Demo Checklist

- [ ] Show Lightning wallet connection
- [ ] Demonstrate deposit flow
- [ ] Highlight HyperEVM address mapping
- [ ] Click HypurrScan verification links
- [ ] Show vault summary with shares
- [ ] Demo micro-payment (10 sats)
- [ ] Show demo endpoint (no WebLN needed)
- [ ] Explain leverage mechanism

## Screenshots to Capture

1. Landing page with WebLN connection
2. Deposit form with amount
3. Step-by-step progress (all 4 steps)
4. HyperEVM address card
5. Vault summary with shares
6. HypurrScan link clicked (LSAT token page)
7. HypurrScan link clicked (uBTC token page)

