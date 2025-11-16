# Hyperliquid-BA-25-Hackathon

# Wildcard Track - HyperScale

Introducing native spot short selling to Hyperliquid. A decentralized protocol enabling users to short HYPE spot tokens on Hyperliquid, where native spot shorting is not currently supported.

- **Lenders**: Deposit HYPE to earn interest from borrowers
- **Borrowers**: Post USDH collateral to borrow HYPE and profit from price decreases
- **Keeper Bot**: Automatically executes real trades on Hyperliquid spot market

## ✨ Key Innovation

**Real Hyperliquid Integration**: For the first time users can short spot tokens on a defi protocol. This has the potential to increase volume on evm and hypercore as it allows users: 
1) carry out funding arbtriage with both legs in the HL ecosystem (currently users need to trade one leg on HL and another leg on another exchange/venue outside of HL).
2) Offers shorting functionality for spot tokens that do not have a perp listing.

While these tokens are historically illquid introducing a pool of assets where long term holders can capture yield by lending token to speculative short seller can increase volume). Both of these use cases in made possible because our keeper bot executes **actual spot trades on Hyperliquid** when users open positions on EVM, creating a seamless bridge between HyperEVM smart contracts and HyperCore spot market.

## 🏗️ Architecture

### Smart Contracts (HyperEVM Testnet)

- **SimplePositionManager**: Main contract coordinating all operations
- **SimpleLendingVault**: Manages HYPE lending pool
- **SimpleCollateralManager**: Handles USDH collateral deposits
- **SimplePriceOracle**: Fixed price oracle ($70 HYPE, $1 USDH for demo)
- **MockHyperliquidBridge**: Emits events for keeper to watch

### Keeper Bot

- **Watches**: `OrderPlaced` events from bridge contract
- **Executes**: Real spot trades on Hyperliquid (HYPE/USDH pair index 1339)
- **Confirms**: Updates bridge contract with trade results
- **Stack**: Node.js + Hyperliquid Python SDK

### Frontend

- **Lend Page**: Deposit/withdraw HYPE to/from lending vault
- **Short Page**: Open/close short positions with one-click workflow
- **Stack**: Next.js 14, TypeScript, Privy, Vercel, Wagmi, Tailwind CSS

## 📝 Protocol Parameters

- **Loan-to-Value (LTV)**: 70% - Borrow up to 70% of collateral value
- **Oracle Price**: Fixed at $70 HYPE, $1 USDH (for hackathon demo)
- **Collateral**: USDH (6 decimals)
- **Borrow Asset**: HYPE (18 decimals)

## 🚀 Deployed Contracts (Hyperliquid Testnet)

Network: Hyperliquid Testnet Chain ID: 998 RPC: https://rpc.hyperliquid-testnet.xyz/evm

Oracle: 0x8a15Ebc4686927DC98B5E258Eb94045719a9780b PositionManager: 0xC76FA0e60A3649B6252F3BF38adc4c96440a24C6 Vault: 0xD61b28a9cB4f15955b04099a334902130564f783 CollateralManager: 0x4cCa24D89A85c12f85C68154c4975bDba41C569d Bridge: 0xAc7f0f11C3dD6354C28f68Fe1149B6e78938C5e1

Tokens: HYPE (WHYPE): 0x5555555555555555555555555555555555555555 USDH: 0x22222245c52C817f95b74664AE8546B490222222


## 🔧 Tech Stack

**Smart Contracts:**
- Solidity ^0.8.24
- Foundry (development & deployment)
- OpenZeppelin libraries

**Frontend:**
- Next.js 14 (React framework)
- TypeScript
- Privy (wallet authentication)
- Wagmi + Viem (Ethereum interactions)
- Tailwind CSS (styling)

**Keeper Bot:**
- Node.js + ethers.js (EVM event listening)
- Hyperliquid Python SDK (spot trading)
- Real-time event processing

## 📦 Installation & Setup

### Frontend

```bash
cd frontend
npm install

# Create .env.local
cat > .env.local << EOF
NEXT_PUBLIC_POSITION_MANAGER=0xC76FA0e60A3649B6252F3BF38adc4c96440a24C6
NEXT_PUBLIC_LENDING_VAULT=0xD61b28a9cB4f15955b04099a334902130564f783
NEXT_PUBLIC_COLLATERAL_MANAGER=0x4cCa24D89A85c12f85C68154c4975bDba41C569d
NEXT_PUBLIC_HYPERLIQUID_BRIDGE=0xAc7f0f11C3dD6354C28f68Fe1149B6e78938C5e1
NEXT_PUBLIC_ORACLE=0x8a15Ebc4686927DC98B5E258Eb94045719a9780b
NEXT_PUBLIC_WHYPE_TOKEN=0x5555555555555555555555555555555555555555
NEXT_PUBLIC_USDH_TOKEN=0x22222245c52C817f95b74664AE8546B490222222
NEXT_PUBLIC_RPC_URL=https://rpc.hyperliquid-testnet.xyz/evm
NEXT_PUBLIC_CHAIN_ID=998
NEXT_PUBLIC_PRIVY_APP_ID=your_privy_app_id
EOF

# Run dev server
npm run dev
Keeper Bot
cd keeper
npm install
pip install hyperliquid-python-sdk

# Create .env
cat > .env << EOF
EVM_PRIVATE_KEY=0x...your_evm_key
HL_API_PRIVATE_KEY=0x...your_hyperliquid_api_key
RPC_URL=https://rpc.hyperliquid-testnet.xyz/evm
BRIDGE_ADDRESS=0xAc7f0f11C3dD6354C28f68Fe1149B6e78938C5e1
EOF

# Run keeper
node index.js

🎮 Usage
For Lenders
Connect wallet to Hyperliquid testnet
Navigate to /lend page
Approve HYPE token spending
Deposit HYPE to earn interest

For Borrowers (Short Sellers)
Connect wallet to Hyperliquid testnet
Navigate to /short page
Enter collateral (USDH) and borrow amount (HYPE)
Click "1. Approve USDH" and wait for confirmation
Click "2. Open Short Position"

Keeper bot automatically:
Detects the order
Executes real spot trade on Hyperliquid
Confirms trade on-chain

Closing Position
Navigate to /short page
Click "1. Approve HYPE for Repayment"
Click "2. Close Position"
Collateral returned to your wallet

📁 Project Structure
Hyperliquid-BA-25-Hackathon/
├── contracts/
│   ├── src/
│   │   ├── SimplePriceOracle.sol
│   │   ├── SimpleLendingVault.sol
│   │   ├── SimpleCollateralManager.sol
│   │   ├── MockHyperliquidBridge.sol
│   │   └── SimplePositionManager.sol
│   └── script/
│       └── DeployHackathon.s.sol
├── frontend/
│   ├── app/
│   │   ├── lend/page.tsx         # Lending interface
│   │   ├── short/page.tsx        # Shorting interface
│   │   └── page.tsx              # Landing page
│   └── lib/
│       └── contracts.ts          # ABIs & addresses
└── keeper/
    ├── index.js                  # Event listener
    └── hyperliquid_trade.py      # Spot trading

🎯 How It Works
Opening a Short Position
1. User deposits USDH collateral
   └─> SimpleCollateralManager.deposit()

2. User opens position via PositionManager
   ├─> Locks collateral
   ├─> Borrows HYPE from vault
   └─> Emits OrderPlaced event

3. Keeper bot detects event
   ├─> Executes spot trade on Hyperliquid
   │   (Sell HYPE for USDC on HyperCore)
   └─> Calls bridge.confirmOrder()

4. Position is now open and tracked on-chain
Closing a Short Position
1. User approves HYPE spending
2. Calls PositionManager.closePosition()
   ├─> Repays HYPE to vault
   ├─> Unlocks collateral
   └─> Returns USDH to user

🛣️ Production Roadmap
Smart Contracts:
Implement ERC-4626 for lending vault (tokenized shares)

Integrate real Hyperliquid price oracle (precompile or Chainlink)

Add liquidation mechanism for unhealthy positions

Multi-collateral support (ETH, USDC, etc.)

Dynamic interest rates based on utilization

Add builder fee to transactions

HYPE buybacks with revenue

Keeper Bot:

Full WHYPE unwrap → bridge flow

Auto-rebalancing of keeper funds

Multiple keeper redundancy

Slippage protection
Frontend:


Real-time position P&L tracking

Historical trade charts

Advanced risk metrics dashboard

Mobile responsive design
🎬 Demo Video
[Link to 3-minute demo video - to be added]

🔒 Security Considerations

Current Demo Limitations:
Fixed oracle price (production needs dynamic pricing)
No liquidation mechanism (positions can become unhealthy)
Keeper is centralized (production needs decentralized keeper network)
WHYPE→HYPE bridge simplified for demo

Production Requirements:
Multi-sig contract ownership
Comprehensive audit
Oracle redundancy

## License

MIT License - see LICENSE file

🙏 Acknowledgments
Built for HyperEVM Hackathon 2025

📞 Support
Issues? Check:

Wallet connected to Hyperliquid testnet (Chain ID: 998)
Contract addresses match deployed contracts
RPC URL responding
Keeper bot running for trade execution
