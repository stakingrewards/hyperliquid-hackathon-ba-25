# Hyper402: the first x402 payment facilitator for HyperEVM

## summary

**Hyper402** is a complete x402 payment facilitator implementation enabling API monetization on HyperEVM testnet, using the rapidly-growing x402 protocol

**repo:** https://github.com/jnix2007/hyper402

### core contributions

1. **x402 facilitator for HyperEVM** - handles payment verification and settlement on HyperEVM
   - sponsors gas fees in HYPE (gasless UX for users and API providers)
   - full EIP-3009 `transferWithAuthorization` implementation

2. **demo API** - working x402-enabled endpoints on HyperEVM
   - custom x402 server middleware
   - demonstrates variable price points for API monetization (one at 0.01 and one at 0.05 USDC per call)

3. **web client** - complete demo of the payment flow
   - custom x402 client implementation
   - realtime balance checking and txn links

## so what?

### why this matters for HyperEVM
- **first x402 facilitator** beyond Base & Solana
- enables programmatic API payments on HyperEVM
- showcases EVM compatibility and ecosystem growth

### why this matters for the x402 ecosystem
- showcases the protocol's core principle of being chain-agnostic
- identified hardcoded network limitations in x402 libraries, which v2 of the x402 spec should address
- serves as a reference implementation for adding any EVM chain

### why this matters for Builders
- offers a production-ready facilitator architecture
- complete documentation of integration patterns
- clear roadmap for ecosystem expansion

## end-to-end demo flow

1. sign in (web2-friendly, uses CDP Embedded Wallet under the hood)
2. get testnet USDC from Circle faucet
3. call x402-enabled APIs
4. gasless payment on HyperEVM testnet
5. txn settlement via facilitator
6. view onchain proof on PurrSec explorer

**live demo:** run locally following the [README](https://github.com/jnix2007/hyper402#quickstart)

## demo vid placeholder

[X post with demo video - coming soon if time permits]

## built with

- HyperEVM Testnet
- x402 Protocol
- CDP Embedded Wallet (for users in the demo web client)
- CDP Server Wallets (for the facilitator implementation)
- TypeScript, Next.js, Express

---

**submission by:** @jnix2007  
**project:** Hyper402  
