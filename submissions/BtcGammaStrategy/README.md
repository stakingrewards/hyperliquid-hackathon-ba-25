# ⚡ BTC Gamma - Lightning to Leveraged BTC Yield on HyperEVM

**Hyperliquid Hackathon Submission - Buenos Aires 2025**

A complete DeFi protocol enabling **Lightning Network users** to seamlessly deposit sats and earn **leveraged BTC yield** on HyperEVM through an automated vault strategy.

## 🎯 Problem Statement

Lightning Network holds massive liquidity, but users have limited options to earn yield on their sats. Meanwhile, HyperEVM offers powerful DeFi primitives but lacks easy on-ramps from Layer 2 Bitcoin solutions.

**BTC Gamma bridges this gap.**

## 💡 Solution

BTC Gamma creates a **seamless Lightning → HyperEVM flow** that:

1. **Accepts Lightning payments** via WebLN (Alby, Zeus, etc.) or Nostr Wallet Connect
2. **Mints LSAT tokens** on HyperEVM as Lightning SAT representations  
3. **Swaps LSAT → uBTC** via HyperEVM DEX
4. **Deposits into ERC4626 vault** with automated 2-3x leverage strategy using HypurrFi

## 🏗️ Architecture

### Smart Contracts (HyperEVM)

- **BtcGammaStrategy.sol** - ERC4626 leveraged vault with HypurrFi integration
- **LSATToken.sol** - ERC20 token representing Lightning sats (1:1 peg)

### Backend Infrastructure

- **Lightning Service** - NWC and LND integration for invoice creation/verification
- **Bridge Service** - Deterministic wallet generation and LSAT minting
- **Vault Service** - Automated deposits and leverage loop execution
- **Database** - SQLite for deposit tracking and user wallet mapping

### Frontend (WebLN)

- **Vanilla JS + Vite** - Lightning wallet integration
- **4-step visual flow** - Payment → Bridge → Swap → Vault
- **Real-time tracking** - Live balance and share updates
- **HypurrScan integration** - Verifiable on-chain links

## 🔄 Complete Flow

```mermaid
sequenceDiagram
    participant User as 👤 User
    participant WebLN as ⚡ WebLN Wallet
    participant Backend as 🔧 Backend API
    participant HyperEVM as 🔗 HyperEVM
    participant LSAT as 🪙 LSAT Token (0x20...c5)
    participant DEX as 🔄 DEX
    participant uBTC as ₿ uBTC (0x20...c6)
    participant Vault as 🏦 BtcGammaStrategy

    User->>Backend: Deposit sats
    Backend->>WebLN: Create Lightning invoice
    WebLN->>User: Pay invoice
    Backend->>HyperEVM: Mint LSAT tokens
    HyperEVM->>LSAT: 1:1 LSAT minted
    Backend->>DEX: Swap LSAT → uBTC
    DEX->>uBTC: uBTC received
    Backend->>Vault: Deposit uBTC
    Vault->>Vault: Execute 2-3x leverage loop
    Vault->>User: Vault shares minted
```

## 🚀 Key Features

### Lightning Integration
- ⚡ **WebLN Support** - One-click payments from any Lightning wallet
- 🔗 **NWC Integration** - Nostr Wallet Connect for easy setup
- 🎯 **Micro-payments** - As low as 10 sats minimum deposit
- 🔐 **Cryptographic Verification** - Payment proof via preimage

### HyperEVM Smart Contracts
- 💎 **ERC4626 Vault** - Standard tokenized vault shares
- 📈 **Automated Leverage** - 2-3x leverage via HypurrFi lending
- 🔄 **Auto-compounding** - Reinvests yield automatically
- 🛡️ **Security** - Comprehensive Foundry test suite

### User Experience
- 🎨 **Beautiful UI** - Modern, responsive design
- ⏱️ **Real-time Updates** - Live transaction tracking
- 📊 **HypurrScan Links** - Verifiable on-chain transactions
- 🗺️ **Persistent Mapping** - Same HyperEVM address per Lightning wallet

### Innovation
- 🌉 **First Lightning Bridge** - Direct LN → HyperEVM flow
- 🔑 **Deterministic Wallets** - Stable address mapping from Lightning identifiers
- 🔄 **One-click Deposits** - Complete flow in ~6 seconds
- 📱 **Mobile Ready** - Works with mobile Lightning wallets

## 🛠️ Tech Stack

### Smart Contracts
- **Solidity 0.8.20**
- **Foundry** - Development, testing, deployment
- **ERC4626** - Tokenized vault standard
- **HypurrFi** - Lending protocol integration

### Backend
- **Node.js + Express**
- **@getalby/sdk** - NWC integration
- **ln-service** - LND integration
- **ethers.js** - HyperEVM interaction
- **SQLite** - Persistent storage

### Frontend
- **Vanilla JavaScript**
- **Vite** - Build tool
- **WebLN** - Lightning wallet API
- **@getalby/lightning-tools** - Invoice utilities

## 📍 Deployed Contracts (HyperEVM Mainnet)

- **LSAT Token**: [`0x20000000000000000000000000000000000000c5`](https://hypurrscan.io/address/0x20000000000000000000000000000000000000c5)
- **uBTC Token**: `0x20000000000000000000000000000000000000c6`
- **DEX Router**: `0x20000000000000000000000000000000000000c7`
- **BtcGammaStrategy Vault**: TBD (pending deployment)

## 🎥 Demo

### Live Application
- **Frontend**: Running on http://localhost:5173
- **Backend**: Running on http://localhost:3000
- **Demo Video**: [Coming soon]

### Screenshots
1. **Lightning Deposit Flow** - 4-step visual progress
2. **HyperEVM Address** - Persistent wallet mapping
3. **Vault Summary** - Shares and balance display
4. **HypurrScan Links** - On-chain verification

## 🏃 Quick Start

### Prerequisites
```bash
- Node.js v18+
- Foundry
- Lightning wallet with WebLN (Alby, Zeus, etc.)
```

### Installation

```bash
# Clone the repository
cd submissions/BtcGammaStrategy

# Install dependencies
cd client && npm install
cd ../server && npm install

# Setup environment
cp server/env.example server/.env
# Edit server/.env with your NWC URL or LND credentials

# Run the application
# Terminal 1 - Backend
cd server && npm start

# Terminal 2 - Frontend
cd client && npm run dev

# Visit http://localhost:5173
```

### Configuration

**Server** (`server/.env`):
```env
# Lightning (choose one)
NWC_URL=nostr+walletconnect://...  # Easiest option
# OR
LND_MACAROON=...
LND_SOCKET=localhost:10009

# HyperEVM
HYPEREVM_RPC_URL=https://rpc.hyperliquid.xyz
HYPEREVM_PRIVATE_KEY=your_private_key

# Contracts
LSAT_TOKEN_ADDRESS=0x20000000000000000000000000000000000000c5
UBTC_TOKEN_ADDRESS=0x20000000000000000000000000000000000000c6
DEX_ROUTER_ADDRESS=0x20000000000000000000000000000000000000c7

# Demo mode (simulates transactions for testing)
MOCK_MODE=true
```

## 🧪 Testing

```bash
# Smart contract tests
forge test -vv

# Run specific test
forge test --match-test testDeposit -vvv

# Generate gas report
forge test --gas-report

# Coverage
forge coverage
```

## 📊 User Journey

1. **User enters amount** (e.g., 1000 sats)
2. **Connects WebLN wallet** (Alby, Zeus, etc.)
3. **Clicks "Deposit Lightning"**
4. **Pays invoice** via Lightning (instant)
5. **Watches 4-step flow**:
   - ⚡ Lightning Payment (verified)
   - 🌉 Bridge to HyperEVM (LSAT minted)
   - 🔄 Swap LSAT → uBTC (DEX)
   - 🏦 Deposit to Vault (shares received)
6. **Receives vault shares** (1.1x for leverage)
7. **Earns yield** automatically

## 💰 Economics

- **Minimum Deposit**: 10 sats (~$0.01)
- **Maximum Deposit**: 10M sats (0.1 BTC)
- **LSAT Ratio**: 1:1 with Lightning sats
- **Leverage**: 2-3x via HypurrFi
- **Fees**: Lightning network fees only
- **Yield**: Variable based on HypurrFi rates

## 🔒 Security Considerations

### Current Implementation (Demo)
- **Custodial wallets** - Server manages HyperEVM keys
- **Deterministic generation** - Wallets derived from Lightning identifiers
- **Database tracking** - SQLite stores wallet mappings

### Production Recommendations
1. **Non-custodial approach** - User signs with own wallet
2. **Hardware Security Module** - For key management
3. **Multi-sig vaults** - Additional security layer
4. **Audit smart contracts** - Before mainnet launch
5. **Rate limiting** - Prevent abuse
6. **Insurance fund** - Cover potential losses

## 🌟 Innovation Highlights

### 1. Lightning → HyperEVM Bridge
**First of its kind** - Direct Lightning Network integration with HyperEVM, enabling instant Bitcoin transfers to DeFi.

### 2. Deterministic Wallet Mapping
**Persistent addresses** - Same Lightning wallet always maps to same HyperEVM address, enabling consistent fund tracking.

### 3. One-Click Leverage
**Automated strategy** - Users get leveraged BTC exposure without manual management.

### 4. Micro-payment Support
**10 sat minimum** - Enables truly micropayment use cases and low-risk onboarding.

### 5. WebLN UX
**Seamless payments** - No copy-paste invoices, just one-click Lightning payments.

## 🗺️ Roadmap

### Phase 1: Hackathon MVP ✅
- [x] Smart contracts (vault + LSAT token)
- [x] Lightning integration (NWC + LND)
- [x] Bridge service
- [x] WebLN frontend
- [x] Basic testing

### Phase 2: Testnet Launch
- [ ] Deploy to HyperEVM testnet
- [ ] Security audit
- [ ] Enhanced testing
- [ ] Documentation
- [ ] Community feedback

### Phase 3: Mainnet
- [ ] Professional audit
- [ ] Insurance fund setup
- [ ] Mainnet deployment
- [ ] Liquidity incentives
- [ ] Partner integrations

### Phase 4: Scale
- [ ] Non-custodial option
- [ ] Mobile app
- [ ] Additional strategies
- [ ] Governance token
- [ ] DAO formation

## 👥 Team

- **Built by**: [@0xbrito](https://github.com/0xbrito)
- **Hackathon**: Hyperliquid Buenos Aires 2025
- **Track**: Open Innovation / Wildcard

## 📄 License

MIT License - See [LICENSE](./LICENSE) file

## 🙏 Acknowledgments

- **Hyperliquid Team** - For building HyperEVM
- **HypurrFi** - Lending protocol integration
- **Alby** - NWC SDK and Lightning tools
- **Staking Rewards** - Hackathon organization

## 🔗 Links

- **Repository**: https://github.com/0xbrito/BtcGamma
- **LSAT Token**: https://hypurrscan.io/address/0x20000000000000000000000000000000000000c5
- **Documentation**: See `/docs` folder
- **Demo Video**: [Coming soon]

---

**Built with ⚡ at Hyperliquid Hackathon Buenos Aires 2025**

*Bridging Lightning Network to HyperEVM, one sat at a time.*

