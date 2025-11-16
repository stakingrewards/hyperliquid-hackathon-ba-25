import { config } from "dotenv";

config({ path: ".env" }); // or .env.local

import { TokenOption } from "@/types";

export const databaseUrl = process.env.DATABASE_URL ?? "";

export const projectId = "4f854415eedab0dd9258793f029e728d";

export const distributionType = ["equal", "weighted"] as const;

export const supportedNetwork = ["mainnet", "testnet"] as const;

export const distributionStatus = ["completed", "failed", "pending"] as const;

export const equalDistributionType = [
  { label: "Equal amount per address", value: "amount_per_address" },
  { label: "Calculate Lump Sum", value: "lump_sum" },
] as const;

export const SUPPORTED_TOKENS: Record<
  string, // network: "mainnet" | "testnet"
  Record<
    string, // chain: "ethereum" | "base" | "arbitrum" | etc.
    Record<string, TokenOption> // token symbol: "USDC", "ETH", etc.
  >
> = {
  mainnet: {
    ethereum: {
      USDC: { symbol: "USDC", address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 },
      ETH: { symbol: "ETH", address: "0x0000000000000000000000000000000000000000", decimals: 18 },
    },
    base: {
      USDC: { symbol: "USDC", address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 },
    },
    arbitrum: {
      USDC: { symbol: "USDC", address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6 }, // Native USDC on Arbitrum
    },
    "bnb smart chain": {
      USDC: { symbol: "USDC", address: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", decimals: 18 },
      LUR: { symbol: "LUR", address: "0xc66B6f38aE5053A109cfd8639E0Ee17EC69cf788", decimals: 18 },
    },
    lisk : {
      USDC: { symbol: "USDC", address: "0xF242275d3a6527d877f2c927a82D9b057609cc71", decimals: 6 },
      LSK: { symbol: "LSK", address: "0xac485391EB2d7D88253a7F1eF18C37f4242D1A24", decimals: 18 },
      USDT: { symbol: "USDT", address: "0x05D032ac25d322df992303dCa074EE7392C117b9", decimals: 6 },
      ETH: { symbol: "ETH", address: "0x0000000000000000000000000000000000000000", decimals: 18 },
    }
    // ...add more chains as needed
  },
  testnet: {
    ethereum: {
      USDC: { symbol: "USDC", address: "0x036CbD53842c5426634e7929541eC2318f3dCF7e", decimals: 6 },
    },
    "base sepolia": {
      USDC: { symbol: "USDC", address: "0x036CbD53842c5426634e7929541eC2318f3dCF7e", decimals: 6 },
    },
    arbitrum: {
      USDC: { symbol: "USDC", address: "0x036CbD53842c5426634e7929541eC2318f3dCF7e", decimals: 6 },
    },
    "lisk sepolia": {
      USDC: { symbol: "USDC", address: "0x0E82fDDAd51cc3ac12b69761C45bBCB9A2Bf3C83", decimals: 6 },
    },
    // ...add more chains as needed
  },
  // ...add more networks as needed
};

export const CONTRACT_ADDRESS =
  "0xaa0939b802060785c541553911caa6781c41f5d5";

export const distributionState = [
  "process-started",
  "initiate-distribution",
  "process-completed",
  "request-confirmed",
  "request-confirmation",
] as const;

export const transactionCardTypes = [
  "amount",
  "distributions",
  "addresses",
] as const;

export const supportedTokenSymbol = ["STRK", "USDT", "USDC", "ETH"] as const;

export const supportedChainName = ["Starknet", "Ethereum"] as const;

export const featureCardImgTypes = ["airdrop"] as const;

export const apiSecretKey = process.env.API_SECRET_KEY || "";

export const validPageLimits = [10, 20, 50] as const;

// Safe Transaction Service configuration
// Note: HyperEVM (chain ID 999) may not be supported by Safe Transaction Service yet
// You may need to:
// 1. Deploy your own Safe Transaction Service instance for HyperEVM
// 2. Use an alternative multisig solution (e.g., Onchainden, custom implementation)
// 3. Use Hyperliquid's native multisig (HyperCore) instead
export const SAFE_TRANSACTION_SERVICE_URLS: Record<number, string> = {
  1: "https://safe-transaction-mainnet.safe.global", // Ethereum Mainnet
  5: "https://safe-transaction-goerli.safe.global", // Goerli
  10: "https://safe-transaction-optimism.safe.global", // Optimism
  56: "https://safe-transaction-bsc.safe.global", // BSC
  100: "https://safe-transaction-gnosis-chain.safe.global", // Gnosis Chain
  137: "https://safe-transaction-polygon.safe.global", // Polygon
  8453: "https://safe-transaction-base.safe.global", // Base
  42161: "https://safe-transaction-arbitrum.safe.global", // Arbitrum
  84532: "https://safe-transaction-base-sepolia.safe.global", // Base Sepolia
  // HyperEVM (chain ID 999) - NOT natively supported by Safe Transaction Service
  // Set NEXT_PUBLIC_SAFE_SERVICE_URL if you have a custom Safe Transaction Service instance
  999: process.env.NEXT_PUBLIC_SAFE_SERVICE_URL || "", // HyperEVM - requires custom setup
};

// Safe wallet address (should be set via environment variable)
export const SAFE_WALLET_ADDRESS = process.env.NEXT_PUBLIC_SAFE_WALLET_ADDRESS || "";

// Proposal status types
export const proposalStatus = [
  "pending",
  "awaiting_confirmations",
  "awaiting_execution",
  "executed",
  "cancelled",
] as const;

// Chains that support EIP-7702 style bundled calls via sendCallsAsync
// Values must match chain.name.toLowerCase()
export const EIP_7702_CHAINS = [
  "ethereum",
  "base",
  "arbitrum",
  "bnb smart chain",
  "base sepolia",
  // add/remove chains as support evolves
  // e.g., "arbitrum", "sepolia", "base sepolia"
] as const;
